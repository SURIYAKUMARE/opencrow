type TechnologyGuide = {
  useCase: string;
  prerequisite: string;
  tradeoff: string;
  exercise: string;
  docs: { label: string; href: string }[];
  related: string[];
  practice?: { label: string; to: string };
  keywords?: string[];
};

export const TECHNOLOGY_GUIDES: Record<string, TechnologyGuide> = {
  'ai-agents-mcp': {
    useCase: 'Connect an assistant to a documented catalog of tools and resources.',
    prerequisite: 'HTTP, JSON schemas, and tool calling',
    tradeoff: 'Tool integration adds flexibility, but every action needs a clear permission boundary.',
    exercise: 'Build a read-only tool that answers questions from a sample campus events calendar.',
    docs: [{ label: 'Model Context Protocol introduction', href: 'https://modelcontextprotocol.io/docs/getting-started/intro' }],
    related: ['langgraph-crewai', 'ai-security-red-teaming'], keywords: ['tool integration', 'automation'],
  },
  'llms-foundation-models': {
    useCase: 'Extract structured information, summarize documents, and answer questions.',
    prerequisite: 'Basic Python and familiarity with JSON',
    tradeoff: 'Model choice affects latency and output quality. Validate generated data before using it downstream.',
    exercise: 'Extract fields from five sample event descriptions and compare the output with a hand-labeled reference.',
    docs: [{ label: 'Hugging Face LLM course', href: 'https://huggingface.co/learn/llm-course/chapter1/1' }],
    related: ['openai-anthropic-apis', 'prompt-eval-engineering'], keywords: ['transformers', 'large language models'],
  },
  'rag-vector-search': {
    useCase: 'Answer questions about a collection of documents and cite the source passages.',
    prerequisite: 'Basic information retrieval and text embeddings',
    tradeoff: 'Combining keyword and vector search can improve retrieval, but ranking quality needs labeled examples.',
    exercise: 'Index a small set of campus FAQs, then compare keyword, vector, and hybrid retrieval on ten questions.',
    docs: [{ label: 'Elastic hybrid search guide', href: 'https://www.elastic.co/what-is/hybrid-search' }],
    related: ['sql-vector-dbs', 'prompt-eval-engineering'], keywords: ['retrieval augmented generation', 'semantic search', 'embeddings'],
  },
  'langgraph-crewai': {
    useCase: 'Coordinate multi-step AI workflows with shared state and approval points.',
    prerequisite: 'Python, state machines, and model API basics',
    tradeoff: 'Explicit workflow state helps with recovery and debugging, but adds design work for simple tasks.',
    exercise: 'Build a content-review workflow with separate draft, review, and human approval steps.',
    docs: [{ label: 'LangGraph overview', href: 'https://docs.langchain.com/oss/python/langgraph/overview' }, { label: 'CrewAI documentation', href: 'https://docs.crewai.com/en/introduction' }],
    related: ['ai-agents-mcp', 'prompt-eval-engineering'],
  },
  'pytorch-deep-learning': {
    useCase: 'Train, evaluate, or adapt models for a specific dataset.',
    prerequisite: 'Python, tensors, and train/validation splits',
    tradeoff: 'Fine-tuning needs curated data and evaluation. Start with a baseline so you can measure the gain.',
    exercise: 'Train a small image classifier and compare validation accuracy against a baseline.',
    docs: [{ label: 'PyTorch Learn the Basics', href: 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html' }],
    related: ['computer-vision', 'mlops-model-serving'],
  },
  'azure-ai-foundry': {
    useCase: 'Develop and evaluate managed AI applications within Azure.',
    prerequisite: 'Azure subscription access and cloud IAM basics',
    tradeoff: 'Managed infrastructure reduces operations work. Verify region availability, permissions, and costs for your project.',
    exercise: 'Create a small evaluation dataset for a campus FAQ assistant and record the results of a baseline run.',
    docs: [{ label: 'Microsoft Foundry overview', href: 'https://learn.microsoft.com/en-us/azure/ai-foundry/what-is-ai-foundry' }],
    related: ['prompt-eval-engineering', 'rag-vector-search'],
  },
  'openai-anthropic-apis': {
    useCase: 'Integrate hosted models into an application through an API.',
    prerequisite: 'HTTP or SDK basics, JSON, and server-side secrets',
    tradeoff: 'Hosted APIs simplify inference. Account quotas, model availability, and network latency still affect the application.',
    exercise: 'Create a server-side adapter that summarizes a short text and handles timeout and rate-limit responses.',
    docs: [{ label: 'OpenAI API quickstart', href: 'https://developers.openai.com/api/docs/quickstart' }, { label: 'Claude API documentation', href: 'https://platform.claude.com/docs/en/home' }],
    related: ['llms-foundation-models', 'typescript-ai-ui'], keywords: ['openai', 'anthropic', 'claude'],
  },
  'prompt-eval-engineering': {
    useCase: 'Detect regressions and inspect why an AI workflow failed.',
    prerequisite: 'Test cases, metrics, and request tracing',
    tradeoff: 'Automated scoring speeds up feedback. Calibrate it against reviewed examples and avoid logging sensitive inputs.',
    exercise: 'Create a regression set with good, incomplete, and unsupported answers, then trace where each failure occurred.',
    docs: [{ label: 'OpenTelemetry traces', href: 'https://opentelemetry.io/docs/concepts/signals/traces/' }],
    related: ['rag-vector-search', 'ai-security-red-teaming'], keywords: ['evaluation', 'regression testing', 'monitoring'],
  },
  'mlops-model-serving': {
    useCase: 'Serve models under a defined latency and throughput target.',
    prerequisite: 'Model inference, containers, and performance measurement',
    tradeoff: 'Batching can increase throughput, but latency and memory demand must be measured under realistic load.',
    exercise: 'Compare time to first token and throughput at two concurrency levels on a development machine.',
    docs: [{ label: 'vLLM documentation', href: 'https://docs.vllm.ai/en/latest/' }],
    related: ['pytorch-deep-learning', 'local-edge-llms'], keywords: ['inference', 'deployment', 'benchmarks'],
  },
  'computer-vision': {
    useCase: 'Classify images, detect objects, or process document images.',
    prerequisite: 'Python, image basics, and labeled examples',
    tradeoff: 'Performance can drop with changes in lighting, camera angle, or image quality. Use representative test data.',
    exercise: 'Evaluate an object detector on a small public image set and review its false positives and misses.',
    docs: [{ label: 'TorchVision object detection tutorial', href: 'https://docs.pytorch.org/tutorials/intermediate/torchvision_tutorial.html' }],
    related: ['pytorch-deep-learning', 'local-edge-llms'], keywords: ['vision language models', 'image recognition', 'ocr'],
  },
  'local-edge-llms': {
    useCase: 'Run inference on a device with local data or limited connectivity.',
    prerequisite: 'Model formats, device memory, and basic benchmarking',
    tradeoff: 'Local inference avoids a remote model call. Device memory and compute may limit model size and speed.',
    exercise: 'Run a small model on one device and record startup time, memory use, and response quality.',
    docs: [{ label: 'ONNX Runtime documentation', href: 'https://onnxruntime.ai/docs/' }],
    related: ['mlops-model-serving', 'computer-vision'], keywords: ['offline', 'on device', 'local models'],
  },
  'voice-multimodal-ai': {
    useCase: 'Build interfaces that accept audio and return transcripts or spoken responses.',
    prerequisite: 'Browser media permissions, audio streams, and accessibility basics',
    tradeoff: 'Latency affects conversation quality. Offer a text option and test in noisy environments.',
    exercise: 'Record short samples with permission and compare transcription quality in quiet and noisy conditions.',
    docs: [{ label: 'MDN WebRTC API guide', href: 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API' }],
    related: ['typescript-ai-ui', 'computer-vision'], keywords: ['speech recognition', 'audio', 'transcription'],
  },
  'ai-security-red-teaming': {
    useCase: 'Design safeguards for sensitive data and high-impact assistant actions.',
    prerequisite: 'Access control, data classification, and threat modeling',
    tradeoff: 'Model safeguards need application-level controls such as authorization and approval for sensitive operations.',
    exercise: 'Make a permissions table for a document assistant and verify that unapproved actions require human review.',
    docs: [{ label: 'OWASP Top 10 for GenAI applications', href: 'https://genai.owasp.org/llm-top-10/' }],
    related: ['ai-agents-mcp', 'prompt-eval-engineering'],
  },
  'python-ai': {
    useCase: 'Expose AI workflows as typed APIs and background jobs.',
    prerequisite: 'Python functions, type hints, and HTTP',
    tradeoff: 'Async I/O helps with network calls. CPU-heavy inference needs its own execution strategy.',
    exercise: 'Create a FastAPI endpoint that validates a request and returns a typed response from a stub model.',
    docs: [{ label: 'FastAPI tutorial', href: 'https://fastapi.tiangolo.com/tutorial/' }],
    related: ['llms-foundation-models', 'typescript-ai-ui'],
    practice: { label: 'Open coding practice', to: '/practice/coding' },
  },
  'typescript-ai-ui': {
    useCase: 'Build chat and AI-assisted interfaces with streamed responses.',
    prerequisite: 'TypeScript, React, and browser networking',
    tradeoff: 'Streaming improves perceived responsiveness. The UI must still support errors, cancellation, and accessible updates.',
    exercise: 'Build a mock chat that streams a response and lets the user stop, retry, and read it with assistive technology.',
    docs: [{ label: 'Vercel AI SDK documentation', href: 'https://ai-sdk.dev/docs/introduction' }],
    related: ['openai-anthropic-apis', 'voice-multimodal-ai'],
    practice: { label: 'Open coding practice', to: '/practice/coding' },
  },
  'sql-vector-dbs': {
    useCase: 'Store embeddings and retrieve nearest matches with metadata filters.',
    prerequisite: 'SQL queries, database indexes, and basic embeddings',
    tradeoff: 'Approximate indexes can improve latency at the cost of recall. Measure against exact search on representative queries.',
    exercise: 'Use a small sample dataset to compare exact and approximate top-k matches with the same metadata filter.',
    docs: [{ label: 'pgvector documentation', href: 'https://github.com/pgvector/pgvector' }],
    related: ['rag-vector-search', 'local-edge-llms'], keywords: ['postgres', 'postgresql', 'similarity search'],
    practice: { label: 'Open SQL practice', to: '/practice/sql' },
  },
};
