export const site = {
    name: "AGDF",
    fullName: "AI Governance & Delivery Framework",
    tagline: "Agent speed needs a control system.",
    description: "For engineering teams using coding agents on real repositories: AGDF keeps scope approved, evidence visible and delivery decisions under human control.",
    domain: "agdf.iself.eu",
    url: "https://agdf.iself.eu/",
    repo: "https://github.com/arndtgold/ai-native-governance-delivery-framework",
    contactEmail: "agdf@iself.eu",
    license: "Apache-2.0",
    version: "0.33.0",
    author: {
        name: "Arndt Gold",
        role: "Software engineer · 20+ years enterprise experience",
    },
} as const

const repoDocument = (path: string, revision = "main") => `${site.repo}/blob/${revision}/${path}`

// A preview can precede main. Outside CI use the published revision containing both editions.
const buildCommit = import.meta.env.CF_PAGES_COMMIT_SHA || import.meta.env.WORKERS_CI_COMMIT_SHA
const chapterRevision = /^[a-f0-9]{40}$/.test(buildCommit) ? buildCommit : "05136ff598f980e9e84bb5e301cadc6905422427"

export const landingPage = {
    navigation: [
        { label: "Meet PIT", href: "#meet-pit" },
        { label: "Capabilities", href: "#outcomes" },
        { label: "How it works", href: "#how-it-works" },
        { label: "Install", href: "#setup" },
        { label: "Evidence", href: "#proof" },
        { label: "Handbook", href: `${site.repo}/tree/main/docs/handbook` },
    ],
    hero: {
        audience: "For engineering teams using coding agents on real repositories",
        title: "Agent speed needs a control system.",
        lead: "AGDF is an open-source framework for coding agents. It records what your team approved, what the tests showed and what the agent may do next, right in your repository.",
        formulaOne: "In Formula 1, a fast pit stop still needs a signal to release the car. When your agent finishes a change, who gives that signal?",
        roles: [
            { label: "Agent", value: "speed" },
            { label: "AGDF", value: "delivery control" },
            { label: "People", value: "decisions" },
        ],
        primaryAction: { label: "Install AGDF", href: "#setup" },
        secondaryAction: { label: "View on GitHub", href: site.repo },
    },
    problem: {
        eyebrow: "The decision",
        title: "All tests passed. Green light?",
        description: "Yesterday your team changed the design. Today your coding agent reports that every test passed. Before you ship, you need to know which version the tests covered and who approved it.",
        transition: {
            title: "What the team knows",
            checks: [
                { label: "Tests passed", detail: "The agent ran the tests for the original design. Those results still describe that version." },
                { label: "Review pending", detail: "The team needs to check which results still apply. The revised design also needs human approval." },
                { label: "Next step", detail: "AGDF pauses the work at this decision and shows what’s missing. An authorized reviewer can approve the revision or ask for changes." },
            ],
        },
    },
    controlLoop: {
        eyebrow: "How it works",
        title: "How does the next agent pick up the work?",
        description: "A new chat can start from the decisions your team already made. AGDF keeps the scope, approvals, evidence references and current step in .agdf/control/ in your repository.",
        steps: [
            { step: "01", title: "Approved scope", description: "Agree on the outcome, who it serves and what stays out of scope. The team approves a specific version of that agreement." },
            { step: "02", title: "Evidence", description: "Connect each claim to its source. A test can show that a file stayed unchanged. To see the button a user saw, check the running app." },
            { step: "03", title: "Gate", description: "A gate is a decision point. AGDF shows the proposal and any missing evidence. The authorized person can approve it, request changes or stop." },
            { step: "04", title: "Transition", description: "AGDF records the decision and shows which step may follow. The next agent can see where work stopped and why." },
        ],
        practice: [
            { title: "A small edit", description: "For a change to a help page, the approved request, a focused review and the relevant checks may be enough." },
            { title: "A change to permissions", description: "A change to who can approve a release needs a closer look at the design, the test plan and the behavior people see." },
            { title: "A missing check", description: "If a required check is missing, AGDF names the blocker. The next person can find the gap without reconstructing the conversation." },
        ],
        detailLink: { label: "Read the workflow handbook", href: `${site.repo}/tree/main/docs/handbook` },
    },
    pit: {
        title: "Meet PIT.",
        role: "Your AI Race Engineer.",
        lead: "A race engineer turns a stream of data into a call the driver can act on.",
        description: "PIT does that for your team. It follows the current run, flags blockers and shows what’s next.",
        call: "What’s holding us up?",
        reply: "The tests covered the original design. The revised version still needs your review.",
        message: "PIT informs. You decide.",
    },
    pitSetup: {
        title: "Open PIT (optional)",
        codex: "With AGDF installed and Cockpit support enabled, ask in your project chat.",
        prompt: "Open PIT for this project.",
        claude: "The optional panel is off by default. Once Claude Code loads the AGDF module, type the full command even if it’s missing from the menu.",
        command: "/agdf-companion",
    },
    outcomes: {
        eyebrow: "AGDF capabilities",
        title: "What still holds when the design changes?",
        scenario: "Take PIT’s own “Show decision in chat” button. Your team changes how it opens the proposal. One rule stays the same. Opening a decision must never grant approval.",
        rule: {
            label: "Governance",
            question: "Who can approve the work?",
            answer: "Only an authorized person can approve the version shown in chat.",
        },
        paths: [
            [
                {
                    label: "Project knowledge",
                    question: "Where is the rule recorded?",
                    answer: "The Context Graph explains why the rule exists. The source register points to its definition.",
                },
                {
                    label: "Traceability",
                    question: "What must we test?",
                    answer: "The test plan links the rule to a scenario where opening the decision leaves the saved run unchanged.",
                },
            ],
            [
                {
                    label: "Code analysis",
                    question: "Which files are involved?",
                    answer: "In AGDF’s own repository, an import check links the request handler to the session module. This check is specific to the framework’s code.",
                },
                {
                    label: "Evidence validity",
                    question: "Does the review still count?",
                    answer: "When the report on implementation and tests changes, AGDF flags the linked code review as outdated.",
                },
            ],
        ],
        review: "The test compares the saved files before and after the click. Reviewers match the scenario to the test by hand. They also open PIT in a live session to check that the proposal appears and the decision stays open.",
        impact: {
            label: "Change impact",
            question: "Which decisions carry over?",
            results: [
                { label: "Keep", detail: "The requirements and product specification stay approved once reviewers confirm they are unaffected." },
                { label: "Renew", detail: "Get fresh approval for the design and task plan, then repeat QA and user acceptance." },
                { label: "Recheck", detail: "Keep the code and tests. Assess the evidence against the revised plan and record any gaps." },
            ],
        },
        linkTitle: "Explore the architecture",
        chapters: [
            { lang: "en", label: "English", href: repoDocument("docs/architecture/10-agdf-capabilities.md", chapterRevision) },
            { lang: "de", label: "Deutsch", href: repoDocument("docs/architecture/10-agdf-faehigkeiten.md", chapterRevision) },
        ],
    },
    proof: {
        eyebrow: "Evidence and compatibility",
        title: "What can you verify?",
        description: "AGDF uses its own workflow to develop the framework. You can follow a change from its approved scope to the checks in the repository. To see what works in your setup, check your coding agent too.",
        evidenceMeaning: [
            { title: "In the repository", description: "Versioned source files, test cases and build results show what the team checked and which rules passed for that revision." },
            { title: "In your coding agent", description: "An observed interaction shows what worked for one version, account and set of permissions. Repeat the check when those conditions change." },
            { title: "On the platform", description: "Only the platform owner can confirm a public listing and whether it is available to your account." },
        ],
        surfaces: [
            { name: "OpenAI Codex", state: "Plugin and repository controls", detail: "Check the installed version, enabled features and permissions in your project." },
            { name: "Anthropic Claude Code", state: "Plugin and repository controls", detail: "Verify plugin discovery and permissions in a fresh session. The optional PIT panel requires the AGDF module." },
            { name: "OpenCode", state: "Available globally, activated per repository", detail: "Check that the repository you’re working in has valid AGDF control files." },
            { name: "GitHub Copilot", state: "Installable AGDF plugin", detail: "The plugin includes prefixed skills and a session hook that requires consent. Restart Copilot and check what loaded." },
        ],
        publicPlugin: {
            title: "AGDF for ChatGPT and Codex",
            summary: "The Skills-only public candidate bundles workflow skills with core-format and plugin-scoped resource checks, without adding an AGDF-operated MCP server, account, telemetry or hosted service. Individual standalone skills and identical cross-host behavior are outside its scope.",
            advisory: "Advisory until verified. Check ChatGPT behavior for the exact release and host setup.",
            enforcement: "Installation alone does not prove enforcement. Checks and hooks depend on host features, permissions, trust settings and active repository controls.",
            authority: "OpenAI owns verified publisher identity, review, listing and availability. AGDF is an independent project and not an OpenAI product.",
        },
        screenshot: {
            src: "/assets/codex-agdf-plugin-ui.png",
            alt: "Codex plugin detail page showing the AGDF plugin, its skills, hooks and metadata as an interface example.",
            caption: "Example from Codex. Compare the version and features shown in your own plugin details.",
            width: 3284,
            height: 2354,
        },
        links: [
            { label: "Inspect the source", href: site.repo },
            { label: "Read the technical contracts", href: `${site.repo}/tree/main/plugins/agdf/meta/contracts` },
            { label: "See current releases", href: `${site.repo}/releases` },
            { label: "Compare host compatibility evidence", href: repoDocument("docs/compatibility/HOST_COMPATIBILITY.md") },
        ],
    },
    installation: {
        eyebrow: "Install for your coding agent",
        title: "Try AGDF in your repository",
        description: "Use the first command for Codex and the second for Claude Code. Run only the one you need in a terminal with Node.js and npm installed.",
        beforeYouStart: [
            "Install the plugin. This command leaves your project files untouched.",
            "Restart your coding agent. Open the plugin list and check that AGDF and its version appear.",
            "Open your project and ask AGDF to inspect the repository controls. If they’re missing, ask it to set them up.",
        ],
        command: "npx --yes @agdf/cli@latest codex\nnpx --yes @agdf/cli@latest claude",
        nextStep: "Try a request from your backlog. Ask AGDF to check the current gate for that request. Which decision is open, and what can the agent do next? Installing the plugin grants no approval.",
        alternatives: { label: "See every installation path", href: repoDocument("INSTALL.md") },
    },
    responsibility: {
        eyebrow: "Responsibility stays human",
        title: "Who gives the green light?",
        description: "Your team does. A passing test tells you what worked. The people responsible for the change decide whether the evidence is enough to release it.",
        decisionOwners: [
            { title: "Product owners", description: "Decide whose problem to solve, agree on the scope and confirm that the result meets the need." },
            { title: "Engineers and reviewers", description: "Check the design, security, privacy and test coverage. Your team remains responsible for compliance. AGDF provides no certification or legal assessment." },
            { title: "Release owners", description: "Review the remaining risks and decide whether to ship. AGDF records that decision. The agent cannot grant itself permission to release." },
        ],
        project: `AGDF is an independent open-source project created by ${site.author.name} and licensed under Apache 2.0.`,
        links: [
            { label: "GitHub", href: site.repo },
            { label: "Handbook", href: `${site.repo}/tree/main/docs/handbook` },
            { label: "Support", href: "/support" },
            { label: "Contact", href: `mailto:${site.contactEmail}` },
        ],
    },
} as const
