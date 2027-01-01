import { createPreparedCallTransport, preparedTransportSchema } from './prepared-call-transport.js';
import { appendSafeReadContinuation, nextActionOutputSchema } from './safe-read-continuation.js';
import { createNextActionProjection } from './next-action.js';
import { boundStdioOutput } from './stdio-output.js';
import { McpServer, ProtocolError, ProtocolErrorCode, fromJsonSchema } from "@modelcontextprotocol/server";
import { serveStdio, StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { AjvJsonSchemaValidator } from '@modelcontextprotocol/server/validators/ajv';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { executeRead, resolvedReadTarget, retryStartCheck } from './read-recovery.js';
import { DispatchExecutionError } from "./worker.js";
import { loadCockpitResource } from './cockpit-resource.js';
import { requestDeclaresMcpAppUi, requestMcpClientInfo, requestMcpClientCapabilities, requiresMcpAppUi,
  missingMcpAppUi, capabilityTransport, modernToolUiDenial } from "./ui-capability.js";

export const SERVER_NAME = "agdf-mcp";

// A folded follow-up read is a convenience. Hosts move large tool output into
// files (Claude Code from roughly 80 KB of text), which costs the model more
// round trips than a separate read, so a read is inlined only below this size.
const INLINE_READ_TEXT_BYTES = 48 * 1024;
const byteLength = value => Buffer.byteLength(typeof value === 'string' ? value : JSON.stringify(value), 'utf8');

function omittedFollowup(nextRead) {
  return { ...nextRead, result: null, failure: {
    code: 'read_followup_output_limit', phase: 'wire_budget', original_effect_unchanged: true,
    instruction: 'The original result and receipt are unchanged. Its follow-up read was not inlined to keep this response small; run only that supplied read call separately.',
  } };
}

function toolResult(runtime, name, input, result, { serialize = runtime.serialize, consume = runtime.consumeToolResult,
  provider, peer, facts, preparedCalls, actions, nextRead } = {}) {
  // A generation must supply its own descriptor. Never reinterpret old results
  // with the facade's current runtime. Local owners project after postprocessing.
  const emit = (value, { followup, decorate = true } = {}) => {
    const projected = Object.hasOwn(value._meta ?? {}, 'agdf/tool-result') || runtime.requiresProjectedResult ? value
      : runtime.projectToolResult(name, input, value, facts);
    const { domain, metadata, descriptor } = consume(name, projected);
    // Validate and bound the canonical domain with its existing owner first.
    // Additive MCP navigation has its own explicit wire projection; it is not
    // passed back into a closed Core result serializer as canonical state.
    const canonical = JSON.parse(serialize(domain));
    const navigable = { ...canonical, ...(followup && { next_read: followup }),
      ...(decorate && metadata['agdf/activity'] && { activity_status: metadata['agdf/activity'] }) };
    const decorated = decorate && preparedCalls ? preparedCalls.decorate(navigable) : navigable;
    if (decorated.next_read?.result?.report?.material_transport?.instructions) {
      const transport = decorated.next_read.result.report.material_transport;
      transport.instructions = transport.instructions.replaceAll('response.structuredContent.report',
        'response.structuredContent.next_read.result.report').replaceAll('JSON.parse(response.content[0].text).report',
        'JSON.parse(response.content[0].text).next_read.result.report');
    }
    const output = actions ? actions.project(decorated) : decorated;
    const next = output.next_action;
    if (next?.call) {
      const title = runtime.documentSaveTitle?.(next.recovery_only?.original_call);
      if (title) next.activity_title = title;
    }
    const text = JSON.stringify(output);
    const response = {
      content: [{ type: 'text', text: domain.presentation_delivery?.text ?? text },
        ...(descriptor.failed ? [{ type: 'text', text: descriptor.message }] : [])],
      structuredContent: JSON.parse(text),
      ...(descriptor.failed ? { isError: true } : {}),
      ...(Object.keys(metadata).length || provider ? { _meta: { ...metadata,
        ...(provider ? { 'agdf/provider': provider, 'agdf/peer': peer } : {}) } } : {}),
    };
    return response;
  };
  const withinLimit = response => !runtime.responseLimit || byteLength(response) <= runtime.responseLimit;
  // Optional additions are dropped before the result itself is touched: first the
  // inlined read, then the transport decoration (whose recovery copies can double
  // large forms). Only a canonical result that alone exceeds the limit becomes
  // resource_limit, so navigation can never turn a committed write into unknown.
  const variants = [
    ...(nextRead?.result ? [{ followup: nextRead, inlineRead: true }] : []),
    ...(nextRead ? [{ followup: nextRead.result ? omittedFollowup(nextRead) : nextRead }] : []),
    {}, { decorate: false },
  ];
  for (const { inlineRead, ...variant } of variants) {
    const response = emit(result, variant);
    if (withinLimit(response) && (!inlineRead || byteLength(response.content[0].text) <= INLINE_READ_TEXT_BYTES)) return response;
  }
  // The fallback itself is projected, checked and measured; no recursive call.
  const limitFacts = { code: 'resource_limit', dispatch: 'unknown' };
  const failure = runtime.projectToolResult(name, input, runtime.failure('resource_limit', name, input, limitFacts), limitFacts);
  const response = emit(failure);
  if (!withinLimit(response)) throw Error('tool_result_invalid');
  return response;
}

export function buildAgdfServer({ runtime, executor, era, preparedCallStore } = {}) {
  if (!runtime?.definition || typeof runtime.serialize !== "function") {
    throw new TypeError("AGDF MCP runtime is required");
  }
  if (runtime.trustedContext?.provenanceStatus !== "matched") {
    throw new TypeError("AGDF MCP owned runtime is required");
  }
  const tools = runtime.tools ?? [{ name: runtime.definition.name, definition: runtime.definition, parse: runtime.parse, execute: runtime.execute }];
  // Discovery and retained reads share the original SDK validators. Compile
  // lazily; constructing the transport never validates or executes a request.
  const schemaProvider = new AjvJsonSchemaValidator();
  const deferredSchemas = { getValidator(schema) {
    let validate;
    return value => (validate ??= schemaProvider.getValidator(schema))(value);
  } };
  const inspectTool = tools.find(tool => tool.name === 'agdf_inspect');
  const validateInspect = inspectTool && deferredSchemas.getValidator(inspectTool.definition.inputSchema);
  const dispatchExecutor = executor ?? {
    execute: async (argumentsValue, { toolName, signal } = {}) => {
      const tool = tools.find((entry) => entry.name === (toolName ?? runtime.definition.name));
      if (!tool) throw new DispatchExecutionError("dispatch_worker_failed");
      let parsed;
      try { parsed = tool.parse(argumentsValue); }
      catch (error) { const facts = runtime.normalizeFailure(error, { phase: 'parse' }); throw new DispatchExecutionError(facts.code, facts.dispatch, facts.field); }
      return tool.execute(parsed, signal);
    },
    close: async () => runtime.close?.(),
  };
  const registrations = new Map(), preparedCalls = createPreparedCallTransport({
    store: preparedCallStore,
    // A read reference retains a supplied canonical request, never an inferred
    // target. Validate the unwrapped arguments with the original SDK schema.
    validateRead: call => inspectTool?.definition.annotations?.readOnlyHint === true
      && validateInspect(call.arguments).valid,
  }),
    actions = createNextActionProjection({ isAvailable: call => preparedCalls.isAvailable(call) });
  class AgdfServer extends McpServer {
    async connect(transport) {
      return super.connect(capabilityTransport(transport, message => modernToolUiDenial(message,
        { era: era ?? (this.server.getNegotiatedProtocolVersion() === '2026-07-28' ? 'modern' : 'legacy'), runtime, registrations })));
    }
  }
  const server = new AgdfServer(
    { name: SERVER_NAME, version: runtime.trustedContext.expectedVersion },
    { capabilities: { tools: {}, ...(runtime.ui ? { resources: {} } : {}) },
      instructions: 'Use the returned next_action.call as the normal path for reads and writes. Fill only its named inputs from actual authored content, review or a new deliberate reply; ready calls retain inputs:{} and are forwarded unchanged. The adapter retains the exact target, Run, revision, selectors and original operation identity. Do not reconstruct raw reads or status requests, retype references or use cloning helpers. Owned plugin references retain their original lifetime across reconnects at the same runtime; other connections use explicit recovery_only instructions and the saved original request. A safe inspect may already be included as next_read.result; consume it without repeating it. next_read.tool/arguments describe that executed read; next_read.call is its supplied retry only. On Codex, give each new activity its own current heading. Use next_action.activity_title as the heading when starting its call. When activity_status is present, use its localized text as the actual outcome for that operation through update_running_summary if available, or as the chat progress text. A new task gets its own heading even within the same Run. Preserve exact presentation deliveries and terminal text. A terminal action stops work. No reference or continuation grants authority or approval.' },
  );
  // Capability checks guard execution and resource access. Codex must first
  // discover the plugin tool metadata before selecting its UI-capable route.
  const gated = runtime.mode === 'cockpit' && runtime.uiCapabilityRequired === true;
  const discoverBeforeUi = gated && runtime.trustedContext.surface === 'codex';
  // serveStdio pins one SDK server instance for the connection's lifetime.
  // This is a server-issued observation, never a guessed host namespace or approval.
  const provider = gated && runtime.trustedContext.surface === 'codex' ? Object.freeze({
    schema_version: 1, authorizes: false, identity_scope: 'sdk_server_instance',
    connection_id: randomUUID(), server_module: fileURLToPath(import.meta.url),
    version: runtime.trustedContext.expectedVersion,
  }) : undefined;
  // The handler validates a result before choosing its follow-up read; the
  // response variants then reuse that validation instead of repeating it.
  const consumed = new WeakMap();
  const consume = (name, value) => {
    if (!consumed.has(value)) consumed.set(value, runtime.consumeToolResult(name, value));
    return consumed.get(value);
  };
  const respond = (name, input, result, serialize, context, facts, nextRead) => toolResult(runtime, name, input, result, {
    serialize, consume, provider, facts, preparedCalls, actions, nextRead, peer: provider ? {
      client_info: requestMcpClientInfo(server.server, context), capabilities: requestMcpClientCapabilities(server.server, context),
    } : undefined });
  // Companion events (SD SDD-006): only the process that executed a call journals its final result.
  // Behind the generation facade (projected results) the generation has journaled every result it
  // produced; a failure thrown here (lost connection, unknown response, unavailable generation,
  // expired session) never reached a generation result, so the facade journals it itself.
  const journaling = () => !runtime.requiresProjectedResult && typeof runtime.observeOutcome === 'function';
  const journalingFailures = () => typeof runtime.observeOutcome === 'function';
  const journal = (name, input, projected) => {
    try { return runtime.observeOutcome(name, input, projected) === true; } catch { return false; /* notification only */ }
  };
  // Whether a result the generation returned left an event there (it journals what it produces).
  const generationJournaled = (name, input, result) => {
    if (!runtime.requiresProjectedResult || !result) return false;
    try { return runtime.observesOutcome?.(name, input, result) === true; } catch { return false; }
  };
  const uiAllowed = (context) => !gated || requestDeclaresMcpAppUi(server.server, context, runtime.ui.mimeType);
  const supportsUi = context => !!runtime.ui && requestDeclaresMcpAppUi(server.server, context, runtime.ui.mimeType);
  const requestSignal = context => context.mcpReq?.signal ?? context.signal;
  const invokeTool = async (tool, input, parentOwned, context, original, executing = () => {}) => {
    const { name, definition } = tool;
    const generation = parentOwned && runtime.readOwner && runtime.requiresProjectedResult && runtime.mode !== 'cockpit';
    const eligible = (generation || !parentOwned && executor) && runtime.recoverableInspect?.(name, input)
      && definition.annotations?.readOnlyHint === true && definition.annotations?.idempotentHint === true
      && validateInspect(input).valid;
    const signal = eligible ? requestSignal(context) : context.signal;
    const expiresAt = eligible ? preparedCalls.expiresAt(original) : undefined;
    const invoke = async read => {
      if (read && expiresAt !== undefined) read.expiresAt = expiresAt;
      if (parentOwned) {
        const parsed = tool.parse(input);
        executing();
        return tool.execute(parsed, signal, { client: requestMcpClientInfo(server.server, context),
          uiSupported: supportsUi(context), ...(read && { read }) });
      }
      if (read) read.retryAllowed = resolvedReadTarget(runtime, input);
      const result = await dispatchExecutor.execute(input, { signal, toolName: name,
        trusted: runtime.prepareDispatch?.(name, input), ...(read && { read, beforeStart: retryStartCheck(runtime, input, read) }) });
      if (read) read.failureCode = runtime.inspectFailureCode(input, result);
      return result;
    };
    if (!eligible) return invoke();
    const reference = structuredClone(original);
    return executeRead({ input, signal, invoke,
      owner: generation ? runtime.readOwner : () => dispatchExecutor,
      resolve: () => {
        const raw = preparedCalls.resolve(name, structuredClone(reference));
        const next = runtime.prepareInput?.(name, raw) ?? raw;
        if (!generation && !resolvedReadTarget(runtime, next))
          throw new DispatchExecutionError('target_unresolved', 'not_dispatched');
        return next;
      } });
  };
  const nextRead = async (result, context) => appendSafeReadContinuation(result, {
    allowed: !requestSignal(context)?.aborted && !!inspectTool && inspectTool.definition.annotations?.readOnlyHint === true
      && uiAllowed(context) && (!inspectTool.requiresUi || supportsUi(context)),
    validate: call => ['working_directory', 'presentation_language', 'primary_target', 'target_source']
      .every(key => typeof call.arguments[key] === 'string' && call.arguments[key].length)
      && validateInspect(call.arguments).valid,
    execute: async call => {
      const name = call.tool;
      const input = runtime.prepareInput?.(name, call.arguments) ?? call.arguments;
      const parentOwned = typeof inspectTool.parentOwned === 'function' ? inspectTool.parentOwned(input) : inspectTool.parentOwned;
      const started = performance.now();
      let observed;
      try { observed = await invokeTool(inspectTool, input, parentOwned, context, call.arguments); }
      catch (error) {
        const facts = runtime.normalizeFailure(error, { phase: 'execute' });
        if (facts.code === 'dispatch_worker_failed' && !error?.readAttempt) throw error;
        observed = runtime.failure(facts.code, name, input, { ...facts, readAttempt: error.readAttempt,
          elapsed_ms: performance.now() - started });
      }
      if (runtime.postprocessToolResult) observed = await runtime.postprocessToolResult(name, input, observed,
        { uiSupported: supportsUi(context), client: requestMcpClientInfo(server.server, context) });
      const projected = runtime.projectToolResult(name, input, observed);
      const { domain } = runtime.consumeToolResult(name, projected);
      return JSON.parse((inspectTool.serialize ?? runtime.serialize)(domain));
    },
  });
  for (const tool of tools) {
    const { name, definition, serialize } = tool;
    const schema = fromJsonSchema(preparedTransportSchema(name, definition.inputSchema), { getValidator(inputSchema) {
      const validate = deferredSchemas.getValidator(inputSchema);
      return input => {
        const checked = validate(input);
        if (checked.valid) return checked;
        const preparedHint = preparedCalls.validationHint(name, input);
        // Validation has already failed. The exact transport correction is more
        // useful here than every unrelated alternative in the raw-command union.
        if (preparedHint) return { ...checked, errorMessage: preparedHint };
        const hint = runtime.inputValidationHint?.(name, input);
        return hint ? { ...checked, errorMessage: `${hint} Schema: ${checked.errorMessage}` } : checked;
      };
    } });
    const registered = server.registerTool(
      name,
      {
        description: definition.description,
        annotations: definition.annotations,
        inputSchema: schema,
        ...(definition.outputSchema ? { outputSchema: fromJsonSchema(nextActionOutputSchema(name, definition.outputSchema), deferredSchemas) } : {}),
        ...(definition._meta ? { _meta: definition._meta } : {}),
      },
      async (argumentsValue, context) => {
        const started = performance.now();
        const denied = !uiAllowed(context) ? runtime.unsupportedUiCode ?? 'resource_denied'
          : tool.requiresUi && !supportsUi(context) ? 'host_ui_unsupported' : null;
        if (denied) {
          const facts = { code: denied, dispatch: 'not_dispatched' };
          const failure = runtime.projectToolResult(name, argumentsValue, runtime.failure(denied, name, argumentsValue, facts), facts);
          return respond(name, argumentsValue, failure, serialize ?? runtime.serialize, context, facts);
        }
        let parentOwned;
        let phase = 'parse';
        // Whether this call's result already left a companion event (written here or by its generation).
        let journaled = false;
        try {
          phase = 'parse';
          const original = argumentsValue;
          argumentsValue = preparedCalls.resolve(name, argumentsValue);
          parentOwned = typeof tool.parentOwned === 'function' ? tool.parentOwned(argumentsValue) : tool.parentOwned;
          argumentsValue = runtime.prepareInput?.(name, argumentsValue) ?? argumentsValue;
          phase = parentOwned ? 'parse' : 'execute';
          let result = await invokeTool(tool, argumentsValue, parentOwned, context, original, () => { phase = 'execute'; });
          // Behind the facade the generation journaled the result it returned.
          journaled = generationJournaled(name, argumentsValue, result);
          if (runtime.postprocessToolResult) result = await runtime.postprocessToolResult(name, argumentsValue, result,
            { uiSupported: supportsUi(context), client: requestMcpClientInfo(server.server, context) });
          // Validate the producer and its canonical domain before consuming any
          // supplied continuation. Malformed output must not start another read.
          const checked = Object.hasOwn(result._meta ?? {}, 'agdf/tool-result') || runtime.requiresProjectedResult ? result
            : runtime.projectToolResult(name, argumentsValue, result);
          const { domain } = consume(name, checked);
          if (journaling()) journaled = journal(name, argumentsValue, checked);
          const continued = await nextRead(domain, context);
          return respond(name, argumentsValue, checked, serialize ?? runtime.serialize, context, undefined, continued.next_read);
        } catch (error) {
          // A facade failure raised after its generation had replied carries that reply.
          journaled ||= generationJournaled(name, argumentsValue, error?.generationResult);
          const facts = runtime.normalizeFailure(error, { phase });
          const help = phase === 'parse' ? preparedCalls.validationHint(name, argumentsValue) : '';
          const failure = { ...runtime.failure(facts.code, name, argumentsValue, { ...facts, readAttempt: error?.readAttempt, elapsed_ms: performance.now() - started }),
            ...(help ? { prepared_call_help: help } : {}) };
          // A local execution/delivery failure is owned here, including malformed
          // producer output. It never causes re-execution or a second write.
          const projected = runtime.projectToolResult(name, argumentsValue, failure, facts);
          // One call leaves at most one event: a failure after its result left an event adds none.
          if (journalingFailures() && !journaled) journal(name, argumentsValue, projected);
          return respond(name, argumentsValue, projected, serialize ?? runtime.serialize, context, facts);
        }
      },
    );
    registrations.set(name, { tool, schema, registered });
  }
  // The SDK's default listing ignores request metadata. Resolve display copy per
  // listing, keeping the registered validators and the capability gates intact.
  const listedTools = tools.map(({ name, definition }) => ({
    name, description: definition.description, inputSchema: server.toolInputSchemaJson(name),
    annotations: definition.annotations, ...(definition._meta ? { _meta: definition._meta } : {}),
    ...(definition.outputSchema ? { outputSchema: nextActionOutputSchema(name, definition.outputSchema) } : {}),
  }));
  server.server.removeRequestHandler("tools/list");
  server.server.setRequestHandler("tools/list", (request, context) => {
    if (!discoverBeforeUi && !uiAllowed(context)) return { tools: [] };
    const titles = runtime.toolTitles?.(request.params?._meta?.['openai/locale'] ?? context.mcpReq?.envelope?.['openai/locale']);
    return { tools: listedTools.filter(({ name }) => {
      const { tool, registered } = registrations.get(name);
      return registered.enabled && (runtime.mode !== 'decision' || !tool.requiresUi || supportsUi(context));
    }).map(tool => ({ ...tool, title: titles?.[tool.name] })) };
  });
  if (runtime.ui) {
    const resource = loadCockpitResource(runtime.ui);
    server.registerResource(runtime.mode === 'decision' ? 'AGDF Gate Decision' : runtime.ui.label ?? 'AGDF Cockpit', resource.uri, { mimeType: resource.mimeType, _meta: resource._meta },
      async (_uri, context) => {
        if (requiresMcpAppUi(runtime, { requiresUi: runtime.mode === 'decision' }) && !supportsUi(context)) {
          if ((era ?? (server.server.getNegotiatedProtocolVersion() === '2026-07-28' ? 'modern' : 'legacy')) === 'modern') throw missingMcpAppUi(runtime.ui.mimeType);
          throw new ProtocolError(ProtocolErrorCode.InvalidParams, "resource_denied");
        }
        return { contents: [resource] };
      });
    if (gated || runtime.mode === 'decision') {
      const listedResource = { uri: resource.uri, name: runtime.ui.label ?? 'AGDF Cockpit', mimeType: resource.mimeType, _meta: resource._meta };
      server.server.removeRequestHandler("resources/list");
      server.server.setRequestHandler("resources/list", (_request, context) => ({ resources: uiAllowed(context) && (runtime.mode !== 'decision' || supportsUi(context)) ? [listedResource] : [] }));
    }
  }
  return Object.assign(server, {
    closeAgdfRuntime: async () => { preparedCalls.close(); actions.close(); await dispatchExecutor.close(); return runtime.close?.(); },
  });
}

export function serveAgdfStdio({ runtime, executor, onerror, preparedCallStore } = {}) {
  const instances = new Set();
  const handle = serveStdio(({ era }) => {
    const server = buildAgdfServer({ runtime, executor, era, preparedCallStore });
    instances.add(server);
    return server;
  }, {
    legacy: "serve",
    transport: boundStdioOutput(new StdioServerTransport()),
    onerror: () => onerror?.("AGDF_MCP_TRANSPORT_ERROR"),
  });
  return Object.freeze({
    async close() {
      // The generation facade is prepared before a client initializes. A host
      // may cancel that connection without creating any SDK server instance;
      // its already-owned executor/runtime must still close and prove exit.
      const owners = instances.size ? [...instances].map(server => () => server.closeAgdfRuntime())
        : [async () => { await executor?.close(); return runtime.close?.(); }];
      const results = await Promise.allSettled(owners.map(close => close()));
      await handle.close();
      return { confirmed: results.length > 0 && results.every(result => result.status === 'fulfilled' && result.value?.occupancy === 0) };
    },
  });
}

export { createAgdfWorkerExecutor } from './worker.js';
