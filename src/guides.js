import examples from './samples.json';

export const crateUrl = 'https://crates.io/crates/emissary-workflow/0.2.0';
export const apiUrl = 'https://docs.rs/emissary-workflow/0.2.0/emissary/';
export const repoUrl = 'https://github.com/sriramkalyan/envoy';
export const install = 'cargo add emissary-workflow@0.2.0 --rename emissary';
export const manifest = '[dependencies]\nemissary = { package = "emissary-workflow", version = "0.2" }\nserde_json = "1"\ntokio = { version = "1", features = ["macros", "rt-multi-thread"] }';

const p = text => ({ text });
const code = (language, value) => ({ language, value });
const link = (label, href) => ({ label, href });
const section = (title, ...blocks) => ({ title, blocks });
const guide = (id, title, icon, group, description, ...sections) => ({ id, title, icon, group, description, sections });
const start = 'Getting started', concepts = 'Core concepts', guides = 'Guides', reference = 'Reference';

export const pages = [
  guide('overview', 'Overview', 'book', start, 'An introduction to durable agent workflows in Rust.'),
  guide('installation', 'Installation', 'terminal', start, 'Add Emissary to a Rust binary and check that your toolchain can build it.',
    section('Prerequisites', p('Use Rust 1.85 or newer and a C compiler for bundled SQLite. On Windows with the MSVC target, install the MSVC C++ build tools and the Windows SDK.'), code('Terminal', 'rustc --version\ncargo new review-app\ncd review-app')),
    section('Add the dependencies', p('The package on crates.io is named emissary-workflow. The library import is emissary. Run these commands from the directory containing your Cargo.toml.'), code('Terminal', install+'\ncargo add serde_json@1\ncargo add tokio@1 --features macros,rt-multi-thread'), p('You can also put the same dependencies in your manifest.'), code('Cargo.toml', manifest)),
    section('Check the build', code('Terminal','cargo check'), p('The quickstart supplies a complete src/main.rs that you can run without a model account.'), link('Build your first workflow', '#/quickstart'))),
  guide('quickstart', 'Quickstart', 'bolt', start, 'Build a workflow that pauses for human approval, accepts an answer, and prints its final state.',
    section('Create the application', p('Start with the binary and dependencies from Installation. This example keeps its checkpoint in memory and resumes inside the same process.'), link('Installation instructions', '#/installation')),
    section('Define and run the graph', p('Replace src/main.rs with the following program. The review node returns a partial update. The runtime stores the pending interrupt until you supply an answer for its ID.'), code('src/main.rs', examples.quickstart)),
    section('Inspect the result', code('Terminal','cargo run'), code('Output','{"approved":true,"draft":"Release notes"}'), p('The answer comes from resume on thread-42. Replacing the memory checkpointer with SQLite lets another process resume the same thread.'), link('Persist a checkpoint', '#/checkpoints'))),
  guide('graphs', 'State graphs', 'graph', concepts, 'Describe your workflow as nodes that read state, return partial updates, and schedule the next step.',
    section('Connect nodes', p('StateGraph::with_channels declares the state keys. START and END mark the graph boundaries. Compile the graph before constructing a StateRuntime.'), code('Rust', examples.graph)),
    section('Parallel supersteps', p('Nodes scheduled together read the same snapshot. Their writes become visible together at the next barrier. A last-value channel rejects multiple writes in the same step. Register a reducer with add_reducer to combine those writes.')),
    section('Route work', p('Use conditional edges to choose destinations from state. Destination::send supplies a separate input for each dispatched task. A waiting join can synchronize branches before scheduling their successor.'), link('StateGraph API', apiUrl+'stategraph/struct.StateGraph.html'))),
  guide('checkpoints', 'Checkpoints', 'layers', concepts, 'Save a thread at each durable boundary and continue its work after an interruption or restart.',
    section('Choose a store', p('MemoryCheckpointer is useful for a single process. SqliteCheckpointer stores checkpoint history in a file. The optional postgres feature exposes PostgresCheckpointer for an application-managed database connection.'), code('Rust','use emissary::checkpoint::SqliteCheckpointer;\nuse std::sync::Arc;\n\nlet db = SqliteCheckpointer::open("review.sqlite").await?;\nlet app = StateRuntime::new(graph.compile()?, Arc::new(db), "review-v1");')),
    section('Recover the same thread', p('Rebuild the graph with the same workflow name and reopen the same database. Use get_state to inspect the thread. Use recover for a failed or cancelled run, and resume with answers for dynamic interrupts.'), code('Rust','let snapshot = app.get_state("thread-42").await?;\nlet history = app.history("thread-42", None, 10).await?;')),
    section('External side effects', p('A service call can succeed before its checkpoint is committed. Give the service the operation ID from ctx.task as an idempotency key. Across processes, assign a single active worker per thread.'))),
  guide('interrupts', 'Human interrupts', 'pause', concepts, 'Pause a node for a decision and resume the original thread using the saved interrupt ID.',
    section('Request a decision', p('Call ctx.interrupt inside the node. When the caller answers, the node runs again from the beginning and this call returns the saved answer. Keep the order of prompts stable across executions.'), code('Rust', examples.interrupt)),
    section('Resume by ID', p('Check the snapshot status, read its pending interrupt ID, and map that ID to a JSON answer. When you use runtime context, supply it again on the resume invocation.'), code('Rust', examples.resume)),
    section('Try a process restart', p('From a checkout of the SDK, run each command separately. Replace INTERRUPT_ID with the ID printed by the first command.'), code('Terminal',examples.approval), link('Read the complete review program', '#/quickstart'))),
  guide('streaming', 'Streaming events', 'wave', concepts, 'Follow a workflow as it runs, from individual task events to the final state snapshot.',
    section('Subscribe to task events', p('Pass a thread, input, configuration, modes, and a nonzero capacity to StateRuntime::stream. Add futures = "0.3" to your dependencies to import StreamExt.'), code('Rust', examples.stream)),
    section('Choose a stream mode', p('Tasks reports task lifecycle events. Updates emits node updates, while Values emits committed state. Checkpoints emits checkpoint events. Custom and Messages carry data that nodes explicitly publish.')),
    section('Handle child events', p('Use the workflow, namespace, thread_id, and task_id fields to correlate events from a supervisor and its children. Dropping the bounded stream cancels in-flight futures. A persistent checkpointer lets the caller recover the run.'), link('Monitor a subagent', '#/subgraphs'))),
  guide('subgraphs', 'Subagents', 'branch', guides, 'Delegate a unit of work to a child graph and watch its events through the parent workflow.',
    section('Call the child runtime', p('Build the child graph and compile it into a StateRuntime. Inside a parent node, call ctx.subgraph and convert the child result into the parent’s partial update.'), code('Rust', examples.child)),
    section('Observe a run', p('Run the monitored_subagent example from the SDK checkout. The supervisor calls a worker, prints task events with their namespaces, and returns the worker’s answer.'), code('Terminal','cargo run --example monitored_subagent'), code('Final output','answer=42')),
    section('Resume nested work', p('Child runs use the parent checkpointer with distinct namespaces. The parent exposes a child’s pending interrupt IDs to its caller. Supply those answers to the parent runtime.'), link('Streaming events', '#/streaming'))),
  guide('tools', 'Agents & tools', 'tool', guides, 'Connect a model callback to typed Rust tools and keep tool results associated with the correct call.',
    section('Register a typed tool', p('Declare a JSON schema with ToolSpec and deserialize arguments into a Rust struct. This excerpt comes from the word-count example.'), code('Rust',examples.tool)),
    section('Complete the model loop', p('Return AssistantReply::calling when the model requests a tool. Give each call an ID. After the tool barrier, the model receives its correlated results and can return AssistantReply::text.')),
    section('Run the local example', p('In the SDK checkout, the tool_agent example uses a local model callback and requires no provider credentials.'), code('Terminal','cargo run --example tool_agent'), code('Output','The passage has 4 words.'), link('AgentBuilder API',apiUrl+'agent/struct.AgentBuilder.html'))),
  guide('memory', 'Cross-thread memory', 'database', guides, 'Share application data across threads using namespaced records and filtered queries.',
    section('Store a record', p('Use InMemoryStore for process-local data or SqliteMemoryStore for persistence. A record has a namespace, a key, and a JSON object value.'), code('Rust','use emissary::memory::{InMemoryStore, MemoryStore};\nuse serde_json::json;\n\nlet store = InMemoryStore::default();\nlet ns = vec!["users".to_owned(), "alex".to_owned()];\nstore.put(&ns, "profile", json!({"theme": "dark"})).await?;\nlet profile = store.get(&ns, "profile").await?;')),
    section('Use memory in a node', p('Supply a store in RunConfig.memory and access it with ctx.store(). The application controls namespace ownership and tenant access.')),
    section('Search and paginate', p('MemoryQuery supports a namespace prefix, filter, limit, and cursor. Use the returned next cursor to keep scanning, including when a filtered page has no items.'), link('Memory module',apiUrl+'memory/'))),
  guide('api', 'API reference', 'code', reference, 'Choose the Rust entry point that fits how you want to express the work.',
    section('Graph execution', link('StateGraph and StateRuntime',apiUrl+'stategraph/'), link('Model callbacks and typed tools',apiUrl+'agent/'), link('Checkpointers',apiUrl+'checkpoint/'), link('Memory stores',apiUrl+'memory/')),
    section('Other execution models', p('Entrypoint expresses a durable workflow as an async function. It receives input, the previously saved value, and a NodeContext. Pregel exposes actors and channels directly. The crate root also exports GraphBuilder for typed sequential workflows.'), link('Functional API',apiUrl+'functional/'),link('Pregel actors and channels',apiUrl+'pregel/'),link('Typed GraphBuilder',apiUrl+'struct.GraphBuilder.html')),
    section('Release',link('emissary-workflow 0.2.0 on crates.io',crateUrl),link('Full Rust API documentation',apiUrl))),
  guide('compatibility', 'Compatibility', 'compare', reference, 'Understand which contracts the native SDK supports and when to use the optional Python bridge.',
    section('Native runtime', p('The native Tokio runtime supports graph execution, parallel supersteps, persistent checkpoints, dynamic interrupts, streaming, namespaced memory, and model/tool workflows. Rust checkpointers use their own table format.')),
    section('Python reference backend', p('The optional upstream-python feature uses PyO3 to call Python LangGraph 1.2.24. Install that exact version in the Python environment used by PyO3. Use the bridge for Python channel implementations, compatible Python checkpoints, or provider-specific Python integrations.'), code('Terminal','python -m pip install langgraph==1.2.24')),
    section('Comparison coverage', p('The SDK’s differential suite compares specific routing, reducer, streaming, channel, and interrupt cases against the pinned Python release. Hosted services and provider integrations have separate lifecycles.'), link('Read the compatibility matrix',repoUrl+'/blob/main/docs/parity.md')))
];