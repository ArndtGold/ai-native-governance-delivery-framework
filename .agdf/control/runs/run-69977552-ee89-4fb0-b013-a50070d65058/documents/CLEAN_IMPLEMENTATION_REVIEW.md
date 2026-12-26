# Clean Implementation Review: PR #105 MCP dependency corrections

## Decision
- decision: pass

## Clean Implementation Review
- primary_solution: Both dependency trees use corrected versions. Core owns the permitted SDK inventory, version selection, layout validation and measured paths in packages/core/lib/runtime/plugin-provenance.js. CLI staging and reinspection call the same checks. Generation derives its package set from the lock and checks agreement with Core. The launcher additionally binds the shipped digest and verification mode.
- evidence: [Brownfield analysis](BROWNFIELD_ANALYSIS.md), [task coverage](TP_REVIEW.md), [package and runtime exercises](CD_TESTS.md#effective-behavior) and [independent admission checks](CODE_REVIEW.md#admission). A change to API bytes alone affected both the digest and the launch decision. Removal, substitution and clean recovery were tested on disposable installations.
- fallbacks_retained: Eight explicitly named earlier releases retain their original inventory to allow safe historical inspection. The expected release selects it. No current failure selects it. Retire this compatibility branch when the retained releases no longer require inspection. The existing operator override is separately cached and marked unverified. It ends when the operator unsets it. Normal use must then satisfy the full current checks.
- workaround_or_shim_risk: No new bypass, advisory suppression or relaxed timeout. Separating the CLI fixture from the private server root preserves the actual managed layout. The clean three-archive consumer independently exercises ordinary npm resolution.
- parallel_structure_risk: Test expectations and the independent reviewer deliberately check the inventory separately. Neither can authorize a runtime. The generated digest, capability metadata and size baseline follow the reviewed package inputs. A future package change must update the inventory and regenerate matching evidence.
- brownfield_fit: The existing Core, CLI, package and build owners retain their responsibilities. No approval, transport, permission or user data migration was introduced. The corrected diagram, metrics and compatibility snapshot document the affected distribution.
- missing_evidence: No missing local design or implementation proof. The actual PR revision and CI are future observations under SCN-012.
- required_next_step: Decide technical QA on the reviewed local candidate. No cleanup is required before that decision.
