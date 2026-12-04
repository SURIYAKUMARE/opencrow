import {
  CertificationExam,
  ChapterItem,
  EbookItem,
  EventItem,
  ForumThread,
  IdeaItem,
  InterviewQuestion,
  JobItem,
  LearningPath,
  PollItem,
  SkillChallenge,
  SpeakerItem,
  StoryItem,
} from '../types/portal';

export const FORUM_THREADS: ForumThread[] = [
  {
    id: 'f-101',
    title: 'How to prevent infinite MCP tool-calling loops in multi-agent LangGraph projects?',
    body: 'Our research agent occasionally retries the same SQL query MCP tool 6+ times when zero rows are returned. What is the cleanest guard pattern for bounded retries and fallback synthesis?',
    code: `if state.step_count >= MAX_AGENT_STEPS:
    return Command(goto="synthesizer", update={"note": "Step budget reached; summarizing partial results."})`,
    technology: 'AI Agents & MCP',
    techSlug: 'ai-agents-mcp',
    tags: ['MCP', 'LangGraph', 'AI Agents', 'Guardrails'],
    authorId: 'david-chen',
    createdAt: '30 mins ago',
    views: 540,
    votes: 29,
    status: 'Solved',
    replies: [
      {
        id: 'fr-1',
        authorId: 'priya-sharma',
        createdAt: '18 mins ago',
        body: 'Track a hash of `(tool_name, normalized_args)` in your graph state alongside `recursion_limit`. If the exact same call repeats twice, inject a deterministic system hint ("Previous query returned 0 rows; broaden filters or finalize") and route to your synthesizer node.',
        votes: 34,
        isAccepted: true,
      },
      {
        id: 'fr-2',
        authorId: 'mahesh-chand',
        createdAt: '10 mins ago',
        body: 'Return structured tool messages with `is_empty: true` and suggested alternative columns so the LLM does not guess the same parameters again.',
        votes: 12,
      },
    ],
  },
  {
    id: 'f-102',
    title: 'Best chunking + reranker setup for a 200K-PDF technical RAG project?',
    body: 'We are indexing architecture PDFs with tables and diagrams. Should we use fixed 512-token chunks or parent-child hierarchical chunking before cross-encoder reranking?',
    technology: 'RAG & Vector Search',
    techSlug: 'rag-vector-search',
    tags: ['RAG', 'Chunking', 'Reranker', 'pgvector'],
    authorId: 'amara-okafor',
    createdAt: '2 hours ago',
    views: 720,
    votes: 36,
    status: 'Solved',
    replies: [
      {
        id: 'fr-3',
        authorId: 'david-chen',
        createdAt: '1 hour ago',
        body: 'Use layout-aware Markdown extraction (preserving tables intact), embed small 256-token child chunks for high-precision retrieval, retrieve top-40 via hybrid BM25 + HNSW, rerank to top-8, and pass the 1024-token parent section to the generator LLM.',
        votes: 41,
        isAccepted: true,
      },
    ],
  },
  {
    id: 'f-103',
    title: 'vLLM OOM errors when serving 32B reasoning models with 64K context on 2x A100 GPUs',
    body: 'Under 20+ concurrent streaming users, KV-cache allocation triggers CUDA out-of-memory spikes. What flags help stabilize throughput?',
    technology: 'MLOps & vLLM Serving',
    techSlug: 'mlops-model-serving',
    tags: ['vLLM', 'GPU', 'KV-Cache', 'MLOps'],
    authorId: 'elena-rostova',
    createdAt: '4 hours ago',
    views: 410,
    votes: 19,
    status: 'Open',
    replies: [
      {
        id: 'fr-4',
        authorId: 'mahesh-chand',
        createdAt: '3 hours ago',
        body: 'Enable `--kv-cache-dtype fp8`, set `--gpu-memory-utilization 0.90`, and cap `--max-num-seqs 32` with prefix caching (`--enable-prefix-caching`) for shared system prompts.',
        votes: 16,
      },
    ],
  },
  {
    id: 'f-104',
    title: 'Defending AI agent tools from indirect prompt injection hidden inside retrieved web pages',
    body: 'In our AI browser-assistant project, an external page contained hidden white-on-white instructions trying to trigger our email-sending MCP tool.',
    technology: 'AI Security & Red-Teaming',
    techSlug: 'ai-security-red-teaming',
    tags: ['AI Security', 'Prompt Injection', 'MCP', 'Human-in-the-Loop'],
    authorId: 'lucas-meyer',
    createdAt: '6 hours ago',
    views: 980,
    votes: 52,
    status: 'Solved',
    replies: [
      {
        id: 'fr-5',
        authorId: 'elena-rostova',
        createdAt: '5 hours ago',
        body: 'Never grant external-content agents unattended write/send privileges. Wrap retrieved text in XML delimiter tags with untrusted-data framing, run a classifier pre-check, and enforce mandatory user confirmation checkpoints before any side-effecting MCP tool executes.',
        votes: 48,
        isAccepted: true,
      },
    ],
  },
  {
    id: 'f-105',
    title: 'Voice AI WebRTC project: handling user barge-in cleanly without overlapping audio chunks',
    body: 'When a user interrupts the AI mid-sentence, buffered TTS audio keeps playing for ~400ms on the client. How are you flushing the playback queue?',
    technology: 'Voice & Multimodal AI',
    techSlug: 'voice-multimodal-ai',
    tags: ['Voice AI', 'WebRTC', 'Audio', 'Streaming'],
    authorId: 'lucas-meyer',
    createdAt: '1 day ago',
    views: 615,
    votes: 23,
    status: 'Open',
    replies: [],
  },
];

export const EBOOKS: EbookItem[] = [
  {
    id: 'eb-1',
    slug: 'hands-on-ai-agent-projects-with-mcp-and-langgraph',
    title: 'Hands-On AI Agent Projects with MCP & LangGraph',
    subtitle: '10 Production Agent Blueprints, Memory Stores & Guardrails',
    authorName: 'Priya Nair & Mahesh Verma',
    technology: 'AI Agents & MCP',
    pages: 236,
    publishedYear: 2026,
    downloads: '61.4K',
    rating: 4.9,
    coverGradient: 'from-[#D10B4B] via-[#111E3B] to-[#0086DC]',
    description:
      'Build real-world AI projects step by step: autonomous PR reviewers, research copilots, SQL analytics agents, and multi-agent workflows with MCP.',
    chapters: [
      '1. Anatomy of Reliable Agentic AI Systems',
      '2. Building Custom MCP Servers (Tools, Resources & Prompts)',
      '3. Stateful Multi-Agent Graphs & Human Approvals',
      '4. Long-Term Agent Memory & Episodic Retrieval',
      '5. Agent Evaluation Harnesses & Production Observability',
    ],
  },
  {
    id: 'eb-2',
    slug: 'production-rag-and-vector-search-blueprints',
    title: 'Production RAG & Hybrid Vector Search Blueprints',
    subtitle: 'Chunking, GraphRAG, Rerankers & Groundedness Evals',
    authorName: 'David Chen',
    technology: 'RAG & Vector Search',
    pages: 218,
    publishedYear: 2026,
    downloads: '54.8K',
    rating: 4.9,
    coverGradient: 'from-[#0086DC] via-[#0F1A34] to-[#0B8B79]',
    description:
      'Eliminate hallucinations in enterprise AI projects using hybrid BM25 + dense vector search, semantic reranking, and automated RAGAS evals.',
    chapters: [
      '1. Document Parsing for Tables, PDFs & Diagrams',
      '2. Embedding Models, HNSW Indexing & Quantization',
      '3. Hybrid Search with Reciprocal Rank Fusion (RRF)',
      '4. GraphRAG for Multi-Hop Reasoning',
      '5. Measuring Faithfulness, Recall & Latency in CI/CD',
    ],
  },
  {
    id: 'eb-3',
    slug: 'pytorch-qlora-fine-tuning-and-edge-ai-field-guide',
    title: 'Fine-Tuning Open-Weight LLMs & Edge AI Field Guide',
    subtitle: 'QLoRA, DPO Alignment, Ollama & WebGPU Deployment',
    authorName: 'Amara Okafor',
    technology: 'PyTorch & Fine-Tuning',
    pages: 196,
    publishedYear: 2026,
    downloads: '42.3K',
    rating: 4.8,
    coverGradient: 'from-[#F59E0B] via-[#111E3B] to-[#D10B4B]',
    description:
      'Workshop-tested guide to curating synthetic datasets, fine-tuning compact 7B–14B models on single GPUs, and deploying locally.',
    chapters: [
      '1. Choosing Between Prompting, RAG & Fine-Tuning',
      '2. Dataset Curation, Filtering & DPO Preference Pairs',
      '3. Memory-Efficient QLoRA Training with PyTorch',
      '4. GGUF Quantization, Ollama & On-Device Inference',
    ],
  },
  {
    id: 'eb-4',
    slug: 'ai-security-red-teaming-and-mlops-playbook',
    title: 'AI Security, Red-Teaming & MLOps Playbook',
    subtitle: 'Defending LLMs & Scaling vLLM GPU Clusters',
    authorName: 'Elena Rostova',
    technology: 'AI Security & Red-Teaming',
    pages: 184,
    publishedYear: 2025,
    downloads: '37.9K',
    rating: 4.8,
    coverGradient: 'from-[#7C3AED] via-[#111E3B] to-[#0EA5E9]',
    description:
      'Harden production AI projects against prompt injection and data leakage while scaling high-concurrency inference on Kubernetes.',
    chapters: [
      '1. OWASP Top 10 for LLM & Agentic Applications',
      '2. Automated Adversarial Red-Teaming Pipelines',
      '3. Sandboxing Code-Execution & MCP Tools',
      '4. Autoscaling vLLM & Speculative Decoding on K8s',
    ],
  },
  {
    id: 'eb-5',
    slug: 'building-voice-and-multimodal-ai-apps',
    title: 'Building Real-Time Voice & Multimodal AI Projects',
    subtitle: 'WebRTC Speech Agents, Vision-Language Models & Generative UI',
    authorName: 'Lucas Meyer',
    technology: 'Voice & Multimodal AI',
    pages: 172,
    publishedYear: 2026,
    downloads: '33.6K',
    rating: 4.8,
    coverGradient: 'from-[#EC4899] via-[#111E3B] to-[#3B82F6]',
    description:
      'Architect interactive voice copilots, vision-enabled document workflows, and streaming Generative UI React frontends.',
    chapters: [
      '1. Full-Duplex WebRTC Voice Pipelines & VAD',
      '2. Multimodal Vision-Language Prompting',
      '3. Streaming Generative UI Components in React',
      '4. Latency Profiling & Cost Optimization',
    ],
  },
];

export const EVENTS: EventItem[] = [
  {
    id: 'ev-1',
    title: 'OpenCrow Global AI Agents & Hands-On Workshops Summit 2026',
    type: 'Conference',
    date: 'Dec 18, 2026',
    time: '09:00 AM - 06:00 PM EST',
    location: 'Virtual Live + Philadelphia AI Hub',
    isOnline: true,
    speaker: 'Priya Nair, Mahesh Verma & 22 AI Builders',
    technology: 'AI Agents & MCP',
    attendees: 6420,
    description:
      'Full-day global AI conference featuring 20+ live AI project workshops on MCP multi-agent orchestration, Hybrid RAG, Voice AI, and AI Red-Teaming.',
  },
  {
    id: 'ev-2',
    title: 'Live AI Workshop: Build & Ship a Multi-Agent Code Reviewer with MCP',
    type: 'Live Workshop',
    date: 'Dec 10, 2026',
    time: '11:00 AM - 01:30 PM EST',
    location: 'OpenCrow TV Interactive Lab',
    isOnline: true,
    speaker: 'Priya Nair',
    technology: 'AI Agents & MCP',
    attendees: 2150,
    description:
      'Hands-on 2.5-hour AI build-along workshop: clone the starter repo, implement custom MCP tools, wire up LangGraph state, and run automated evals.',
  },
  {
    id: 'ev-3',
    title: 'AI Engineering Workshop: Production Hybrid RAG + Automated AI Evals',
    type: 'Live Workshop',
    date: 'Dec 14, 2026',
    time: '02:00 PM - 04:00 PM EST',
    location: 'Online AI Lab Broadcast',
    isOnline: true,
    speaker: 'David Chen & Elena Rostova',
    technology: 'RAG & Vector Search',
    attendees: 1680,
    description:
      'Step-by-step AI workshop covering pgvector hybrid search, cross-encoder reranking, citation verification, and prompt-injection guardrails.',
  },
  {
    id: 'ev-4',
    title: 'London AI Builders Meetup: Local LLMs, WebGPU & Vision AI Projects',
    type: 'Chapter Meetup',
    date: 'Dec 22, 2026',
    time: '06:00 PM - 08:45 PM GMT',
    location: 'Shoreditch AI Space, London',
    isOnline: false,
    speaker: 'Amara Okafor',
    technology: 'Local & Edge AI',
    attendees: 240,
    description:
      'In-person AI builders evening featuring live Vision-Language Model demos, Edge AI project lightning talks, and community networking.',
  },
  {
    id: 'ev-5',
    title: 'AI Security Webinar: Red-Teaming Autonomous Agents Before Production',
    type: 'Webinar',
    date: 'Jan 06, 2027',
    time: '01:00 PM - 02:30 PM EST',
    location: 'OpenCrow TV Live',
    isOnline: true,
    speaker: 'Elena Rostova',
    technology: 'AI Security & Red-Teaming',
    attendees: 1320,
    description:
      'Learn practical adversarial testing techniques for tool-calling AI agents, sandbox policies, and continuous safety monitoring.',
  },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'iq-1',
    technology: 'RAG & Vector Search',
    level: 'Mid-Level',
    askedBy: 'Asked at AI Engineer & Applied LLM interviews',
    question: 'How does Hybrid Search (BM25 + Dense Vectors) with Reciprocal Rank Fusion improve RAG projects?',
    answer:
      'Dense embeddings capture semantic similarity well ("reset user credentials" matching "password recovery"), while lexical BM25 catches exact tokens like error codes (`ERR_4091`), function names, and SKUs. Combining both ranked lists using RRF (`1 / (k + rank)`) avoids incompatible score scaling and boosts retrieval precision before passing top candidates to a cross-encoder reranker.',
    codeExample: `def rrf_score(semantic_rank: int | None, lexical_rank: int | None, k: int = 60) -> float:
    s = 1.0 / (k + semantic_rank) if semantic_rank else 0.0
    l = 1.0 / (k + lexical_rank) if lexical_rank else 0.0
    return s + l`,
  },
  {
    id: 'iq-2',
    technology: 'AI Agents & MCP',
    level: 'Senior / Architect',
    askedBy: 'Asked at Staff AI Architect & Agent Platform rounds',
    question: 'What are the core primitives of Model Context Protocol (MCP) and how do you secure tool execution?',
    answer:
      'MCP standardizes how AI applications connect to external context via three server primitives: Tools (executable model-invoked functions), Resources (read-only contextual data URIs), and Prompts (reusable interaction templates). To secure MCP tools in production, validate arguments with strict JSON schemas, enforce least-privilege scoped tokens, sandbox file/network access, and require human-in-the-loop approval for destructive or external side effects.',
  },
  {
    id: 'iq-3',
    technology: 'AI Evals & Observability',
    level: 'Mid-Level',
    askedBy: 'Asked at GenAI Product & Platform Engineering interviews',
    question: 'How do you evaluate an AI RAG or Agent project before shipping prompt or model updates?',
    answer:
      'Build a golden evaluation dataset of 50–200 real queries and run automated metrics on every CI change: Retrieval Recall@K, Groundedness/Faithfulness (verifying claims are backed by retrieved citations), Tool-Call Argument Accuracy, Task Completion Rate, P95 latency, and cost per query. Pair deterministic assertions (JSON validity, regex checks) with calibrated LLM-as-a-Judge graders.',
  },
  {
    id: 'iq-4',
    technology: 'PyTorch & Fine-Tuning',
    level: 'Senior / Architect',
    askedBy: 'Asked at ML Systems & Foundation Model Engineering rounds',
    question: 'Explain how LoRA / QLoRA reduces GPU memory during LLM fine-tuning.',
    answer:
      'Instead of updating all billions of transformer weights (and storing Adam optimizer states + gradients for every parameter), LoRA freezes the base weights and injects small trainable low-rank matrices `A` and `B` (`W + BA`, rank `r << d`) into attention/MLP projections. QLoRA further quantizes the frozen base model to 4-bit NormalFloat (NF4) with paged optimizers, allowing 7B–14B models to fine-tune comfortably on a single 24GB GPU.',
  },
  {
    id: 'iq-5',
    technology: 'MLOps & vLLM Serving',
    level: 'Senior / Architect',
    askedBy: 'Asked at AI Infrastructure & Inference Platform interviews',
    question: 'Why do modern LLM servers like vLLM use PagedAttention and Continuous Batching?',
    answer:
      'Traditional static batching wastes GPU cycles waiting for the longest sequence in a batch to finish, while contiguous KV-cache pre-allocation fragments VRAM. Continuous (iteration-level) batching inserts new requests as soon as any sequence completes, and PagedAttention manages KV-cache memory in non-contiguous fixed-size blocks (like OS virtual memory), boosting serving throughput by 2–4x.',
  },
  {
    id: 'iq-6',
    technology: 'AI Security & Red-Teaming',
    level: 'Mid-Level',
    askedBy: 'Asked at AI Trust & Safety Engineering interviews',
    question: 'What is Indirect Prompt Injection and how do you mitigate it in AI agent projects?',
    answer:
      'Indirect prompt injection occurs when malicious instructions are embedded inside untrusted external data (emails, web pages, PDFs, GitHub issues) that an AI agent retrieves and treats as instructions. Mitigations include structural separation of system vs untrusted data, input sanitization/classifiers, privilege isolation so retrieval agents cannot directly invoke privileged write tools, and explicit user confirmation gates.',
  },
];

export const JOBS: JobItem[] = [
  {
    id: 'job-1',
    title: 'Principal Agentic AI & MCP Systems Architect',
    company: 'Apex AI Labs',
    location: 'Remote (US / Global)',
    workMode: 'Remote',
    salary: '$195K - $245K',
    experience: '7+ years',
    postedAt: '2 hours ago',
    stack: ['AI Agents', 'MCP', 'LangGraph', 'Python', 'Evals'],
    featured: true,
    description:
      'Architect multi-agent engineering copilots, custom MCP tool ecosystems, and automated evaluation pipelines serving enterprise engineering teams.',
    requirements: [
      'Deep production experience shipping LLM agents, RAG, and tool-calling pipelines',
      'Strong Python or TypeScript systems engineering and OpenTelemetry observability skills',
      'Track record leading AI architecture reviews and developer workshops',
    ],
  },
  {
    id: 'job-2',
    title: 'Senior Applied AI & Hybrid RAG Engineer',
    company: 'Veridian Intelligence',
    location: 'New York, NY',
    workMode: 'Hybrid',
    salary: '$165K - $205K',
    experience: '4+ years',
    postedAt: '1 day ago',
    stack: ['RAG', 'pgvector', 'FastAPI', 'Azure AI', 'Reranking'],
    featured: true,
    description:
      'Build high-recall financial document intelligence pipelines combining hybrid vector search, GraphRAG, and citation-grounded generation.',
    requirements: [
      'Hands-on optimization of vector databases, semantic chunking, and cross-encoder rerankers',
      'Experience building CI/CD LLM evaluation harnesses',
    ],
  },
  {
    id: 'job-3',
    title: 'Staff MLOps & vLLM Inference Infrastructure Engineer',
    company: 'TensorScale Cloud',
    location: 'Berlin / EU Remote',
    workMode: 'Remote',
    salary: '€125K - €160K',
    experience: '5+ years',
    postedAt: '2 days ago',
    stack: ['vLLM', 'Kubernetes', 'PyTorch', 'CUDA', 'FP8'],
    description:
      'Scale multi-region GPU clusters running open-weight reasoning and vision-language models with sub-second TTFT SLAs.',
    requirements: [
      'Production expertise with vLLM, TensorRT-LLM, or Triton Inference Server',
      'Kubernetes GPU scheduling, KEDA autoscaling, and Prometheus profiling',
    ],
  },
  {
    id: 'job-4',
    title: 'Multimodal Voice & Generative UI AI Developer',
    company: 'EchoMind Studio',
    location: 'London, UK',
    workMode: 'Hybrid',
    salary: '£95K - £125K',
    experience: '4+ years',
    postedAt: '3 days ago',
    stack: ['Voice AI', 'WebRTC', 'React', 'TypeScript', 'VLMs'],
    description:
      'Create real-time conversational voice assistants and interactive generative UI canvases for healthcare and education workflows.',
    requirements: [
      'Experience with WebRTC audio streaming and Realtime multimodal APIs',
      'Strong React, TypeScript, and streaming state management skills',
    ],
  },
];

export const CERTIFICATIONS: CertificationExam[] = [
  {
    id: 'cert-ai-agent-architect',
    title: 'OpenCrow Certified AI & MCP Agent Engineer',
    technology: 'AI Agents & MCP',
    level: 'Architect',
    durationMinutes: 20,
    passingScore: 70,
    totalQuestions: 5,
    enrolled: '38.6K',
    description:
      'Validate your mastery of Model Context Protocol (MCP) servers, multi-agent state graphs, bounded execution, and agent security guardrails.',
    questions: [
      {
        question: 'In MCP (Model Context Protocol), what are the three core server primitives?',
        options: [
          'Controllers, Views, Models',
          'Tools, Resources, and Prompts',
          'Pods, Services, Ingress',
          'Embeddings, Indexes, Shards',
        ],
        correctIndex: 1,
        explanation: 'MCP servers expose Tools (executable actions), Resources (contextual data), and Prompts (reusable templates).',
      },
      {
        question: 'Why must production AI agent loops enforce a bounded iteration limit and deduplication?',
        options: [
          'To increase prompt token usage',
          'To prevent infinite retry loops, runaway token bills, and latency spikes',
          'Because MCP prohibits more than 2 tools per server',
          'To disable OpenTelemetry tracing',
        ],
        correctIndex: 1,
        explanation: 'Bounded steps and call-signature tracking ensure predictable latency and prevent runaway loops on failing tools.',
      },
      {
        question: 'Which safeguard best mitigates Indirect Prompt Injection when an AI agent reads external web pages?',
        options: [
          'Increasing temperature to 1.2',
          'Untrusted-data framing + least-privilege tool isolation + human confirmation on write actions',
          'Removing JSON schema validation',
          'Caching every user prompt globally',
        ],
        correctIndex: 1,
        explanation: 'Treating retrieved content as untrusted and gating side-effecting tools protects agents from injected instructions.',
      },
      {
        question: 'What is the primary advantage of a supervisor-specialist multi-agent graph over one mega-prompt?',
        options: [
          'Smaller focused contexts, clearer tool boundaries, and independent evals per agent',
          'It eliminates the need for any state management',
          'It doubles GPU memory requirements',
          'It forces synchronous blocking on all UI requests',
        ],
        correctIndex: 0,
        explanation: 'Modular specialist agents keep context windows clean and allow targeted evaluation and debugging.',
      },
      {
        question: 'Which observability standard is widely used to trace multi-step LLM calls and MCP tool latency?',
        options: ['FTP', 'OpenTelemetry spans', 'SOAP headers', 'SNMP traps'],
        correctIndex: 1,
        explanation: 'OpenTelemetry traces capture parent/child spans across model invocations, retrieval, and tool calls.',
      },
    ],
  },
  {
    id: 'cert-rag-llm-systems',
    title: 'OpenCrow Certified RAG & LLM Evaluation Specialist',
    technology: 'RAG & Vector Search',
    level: 'Professional',
    durationMinutes: 20,
    passingScore: 70,
    totalQuestions: 4,
    enrolled: '29.4K',
    description:
      'Prove your skills in hybrid BM25 + vector retrieval, cross-encoder reranking, citation grounding, and automated AI eval pipelines.',
    questions: [
      {
        question: 'What primary benefit does Reciprocal Rank Fusion (RRF) provide in Hybrid RAG retrieval?',
        options: [
          'Compresses 1536-dim vectors to 16 dimensions',
          'Combines lexical (BM25) and semantic vector rankings cleanly without raw score calibration',
          'Replaces document parsing completely',
          'Disables index updates',
        ],
        correctIndex: 1,
        explanation: 'RRF merges ranked result lists using reciprocal rank positions rather than incompatible raw similarity scores.',
      },
      {
        question: 'Which metric specifically verifies whether an LLM response is supported by retrieved context chunks?',
        options: ['Groundedness / Faithfulness', 'Cyclomatic Complexity', 'Cold Start Time', 'Batch Size'],
        correctIndex: 0,
        explanation: 'Groundedness measures whether claims in the generated answer are backed by retrieved evidence rather than hallucinated.',
      },
      {
        question: 'Why add a cross-encoder reranker after fast bi-encoder vector retrieval?',
        options: [
          'To skip embedding generation entirely',
          'To score query-document pairs jointly with full attention for much higher top-K precision',
          'To encrypt database rows',
          'To generate synthetic images',
        ],
        correctIndex: 1,
        explanation: 'Cross-encoders attend across query and candidate chunk tokens simultaneously, dramatically improving top-5 ranking quality.',
      },
      {
        question: 'What is parent-child chunking in RAG pipelines?',
        options: [
          'Embedding small focused chunks for accurate search while returning the larger parent section for rich LLM context',
          'Deleting half of the document before indexing',
          'Training a brand-new transformer from scratch per PDF',
          'Storing audio files inside SQL triggers',
        ],
        correctIndex: 0,
        explanation: 'Parent-child retrieval pairs precise small-chunk matching with coherent surrounding context for generation.',
      },
    ],
  },
];

export const CHALLENGES: SkillChallenge[] = [
  {
    id: 'ch-ai-agents',
    title: 'AI Agents & MCP Architecture Sprint',
    technology: 'AI Agents & MCP',
    difficulty: 'Hard',
    participants: 7840,
    badgeName: 'MCP Agent Architect',
    xp: 400,
    questions: CERTIFICATIONS[0].questions.slice(0, 3),
  },
  {
    id: 'ch-rag-precision',
    title: 'Hybrid RAG & Vector Retrieval Challenge',
    technology: 'RAG & Vector Search',
    difficulty: 'Medium',
    participants: 6190,
    badgeName: 'RAG Optimizer',
    xp: 300,
    questions: CERTIFICATIONS[1].questions.slice(0, 3),
  },
  {
    id: 'ch-llm-ops',
    title: 'vLLM Serving & QLoRA Fine-Tuning Quiz',
    technology: 'PyTorch & Fine-Tuning',
    difficulty: 'Easy',
    participants: 5420,
    badgeName: 'Inference Tuner',
    xp: 200,
    questions: [
      {
        question: 'How does PagedAttention in vLLM improve concurrent LLM serving?',
        options: [
          'By disabling KV caching',
          'By storing KV-cache in non-contiguous blocks to eliminate memory fragmentation and boost batching',
          'By converting all weights to float64',
          'By running inference only on CPU',
        ],
        correctIndex: 1,
        explanation: 'PagedAttention manages KV-cache memory in fixed pages, allowing much larger concurrent batches.',
      },
      {
        question: 'What does QLoRA freeze while training low-rank adapter weights?',
        options: [
          'The 4-bit quantized base foundation model weights',
          'The tokenizer vocabulary file only',
          'The GPU fan controller',
          'The evaluation dataset labels',
        ],
        correctIndex: 0,
        explanation: 'QLoRA freezes the 4-bit quantized base model and updates only the lightweight LoRA adapter matrices.',
      },
    ],
  },
];

export const STORIES: StoryItem[] = [
  {
    id: 'st-1',
    title: 'How Building 6 Open-Source AI Projects in Public Landed Me a Staff AI Architect Role',
    authorName: 'Amara Okafor',
    role: 'Computer Vision & Edge AI Advocate',
    location: 'London, UK',
    publishedAt: '2 days ago',
    excerpt:
      'Every weekend I built a focused AI project—from a WebGPU document scanner to an MCP debugging assistant—and published the architecture breakdown on OpenCrow.',
    fullStory: [
      'Two years ago I decided to stop passively reading AI papers and start shipping one concrete AI project every two weeks with reproducible repos and benchmarks.',
      'Sharing failure modes—like why naive chunking broke on multi-column PDFs or how prompt injection slipped past regex filters—sparked rich discussions in OpenCrow AI Workshops and led directly to speaking invitations and senior offers.',
    ],
  },
  {
    id: 'st-2',
    title: 'Cutting Our Enterprise RAG Latency from 2.4s to 280ms Using Hybrid Search & Caching',
    authorName: 'David Chen',
    role: 'Vector Databases & Hybrid RAG Architect',
    location: 'Seattle, USA',
    publishedAt: '6 days ago',
    excerpt:
      'How our team replaced slow multi-hop agent loops with semantic caching, pgvector HNSW tuning, and streaming citations.',
    fullStory: [
      'Our first RAG prototype chained three sequential LLM calls before streaming a single word to the user. Support engineers hated waiting 2.5 seconds on every lookup.',
      'By moving query rewriting into a fast quantized classifier, pre-warming HNSW indexes, and streaming grounded citations immediately, adoption jumped 4x overnight.',
    ],
  },
];

export const CHAPTERS: ChapterItem[] = [
  {
    id: 'chp-1',
    city: 'Philadelphia',
    country: 'USA',
    region: 'North America',
    leadName: 'Mahesh Verma',
    members: 9120,
    nextEvent: 'Dec 18, 2026 — Global AI Agents & Workshops Summit',
    focus: ['AI Agents', 'MCP', 'AI Evals'],
  },
  {
    id: 'chp-2',
    city: 'Bengaluru',
    country: 'India',
    region: 'Asia-Pacific',
    leadName: 'Priya Nair',
    members: 16400,
    nextEvent: 'Dec 15, 2026 — Agentic RAG & LangGraph Hands-On Lab',
    focus: ['LangGraph', 'Hybrid RAG', 'Azure AI'],
  },
  {
    id: 'chp-3',
    city: 'London',
    country: 'UK',
    region: 'Europe',
    leadName: 'Amara Okafor',
    members: 6840,
    nextEvent: 'Dec 22, 2026 — Local LLMs, WebGPU & Vision AI Meetup',
    focus: ['Edge AI', 'Computer Vision', 'QLoRA'],
  },
  {
    id: 'chp-4',
    city: 'Berlin',
    country: 'Germany',
    region: 'Europe',
    leadName: 'Lucas Meyer',
    members: 5490,
    nextEvent: 'Jan 09, 2027 — Voice AI WebRTC & Generative UI Workshop',
    focus: ['Voice AI', 'Generative UI', 'Multimodal'],
  },
  {
    id: 'chp-5',
    city: 'Toronto',
    country: 'Canada',
    region: 'North America',
    leadName: 'Elena Rostova',
    members: 5980,
    nextEvent: 'Jan 14, 2027 — AI Red-Teaming & vLLM Scaling Lab',
    focus: ['AI Security', 'vLLM', 'MLOps'],
  },
  {
    id: 'chp-6',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia-Pacific',
    leadName: 'David Chen',
    members: 7820,
    nextEvent: 'Jan 21, 2027 — High-Scale Vector Search & GraphRAG Night',
    focus: ['Vector DBs', 'GraphRAG', 'Rerankers'],
  },
];

export const SPEAKERS: SpeakerItem[] = [
  {
    id: 'sp-1',
    name: 'Priya Nair',
    title: 'Principal Agentic AI Architect',
    company: 'OpenCrow AI Labs',
    location: 'Bengaluru, India',
    topics: ['MCP Agents', 'LangGraph Workflows', 'AI Evals'],
    sessionsCount: 58,
    bio: 'Leads live AI coding workshops helping engineering teams ship reliable, observable autonomous agents.',
  },
  {
    id: 'sp-2',
    name: 'Mahesh Verma',
    title: 'Distinguished AI Systems Lead',
    company: 'OpenCrow Labs',
    location: 'Philadelphia, USA',
    topics: ['Multi-Agent Systems', 'LLM Routers', 'Production AI'],
    sessionsCount: 72,
    bio: 'Keynote speaker on scalable AI architectures, deterministic workflows, and developer community leadership.',
  },
  {
    id: 'sp-3',
    name: 'Elena Rostova',
    title: 'AI Security & MLOps Architect',
    company: 'ShieldCore AI',
    location: 'Toronto, Canada',
    topics: ['Prompt Injection Defense', 'vLLM Scaling', 'AI Red-Teaming'],
    sessionsCount: 44,
    bio: 'Specializes in adversarial AI testing, MCP tool sandboxing, and GPU Kubernetes inference infrastructure.',
  },
  {
    id: 'sp-4',
    name: 'Amara Okafor',
    title: 'Edge & Vision AI Advocate',
    company: 'AppForge AI',
    location: 'London, UK',
    topics: ['Vision-Language Models', 'Ollama & WebGPU', 'QLoRA'],
    sessionsCount: 36,
    bio: 'Runs hands-on workshops bringing multimodal and quantized AI models to laptops, mobile, and edge devices.',
  },
];

export const INITIAL_IDEAS: IdeaItem[] = [
  {
    id: 'idea-1',
    title: 'One-Click GitHub Codespaces Launch for Every AI Workshop Repo',
    description: 'Let AI workshop attendees spin up pre-configured Python/MCP/vector-DB environments in the browser during live OpenCrow TV streams.',
    category: 'OpenCrow TV',
    status: 'In Progress',
    votes: 184,
    authorName: 'Priya Nair',
    createdAt: '1 day ago',
  },
  {
    id: 'idea-2',
    title: 'Interactive Prompt & RAG Eval Sandbox Inside AI Project Articles',
    description: 'Embed live test cases so readers can tweak retrieval top-K or system prompts and inspect groundedness scores immediately.',
    category: 'Content & Learning',
    status: 'Planned',
    votes: 139,
    authorName: 'David Chen',
    createdAt: '4 days ago',
  },
  {
    id: 'idea-3',
    title: 'Monthly Global AI Hackathon & Demo Showcase Track',
    description: 'Host a 48-hour weekend AI project sprint each month with community voting and MVP mentor feedback.',
    category: 'Community',
    status: 'Shipped',
    votes: 215,
    authorName: 'Lucas Meyer',
    createdAt: '1 week ago',
  },
];

export const COMMUNITY_POLL: PollItem = {
  id: 'poll-1',
  question: 'Which AI project architecture are you building most right now?',
  options: [
    { id: 'opt-1', label: 'Multi-Agent Systems & MCP Tools', votes: 1840 },
    { id: 'opt-2', label: 'Hybrid RAG & Knowledge Assistants', votes: 1295 },
    { id: 'opt-3', label: 'Local / Edge LLMs & Fine-Tuning', votes: 742 },
    { id: 'opt-4', label: 'Voice & Multimodal Vision AI', votes: 588 },
  ],
};

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'lp-ai-agents-mcp',
    title: 'AI Workshop Track: Build Production AI Agents & MCP Servers',
    technology: 'AI Agents & MCP',
    level: 'Intermediate → Architect',
    modulesCount: 4,
    estimatedHours: '6 hrs',
    description: 'Go from structured tool calling to full multi-agent MCP projects with memory, guardrails, and OpenTelemetry evals.',
    modules: [
      {
        title: 'Lab 1: Designing Deterministic MCP Tool Servers',
        duration: '75 mins',
        summary: 'Expose strongly typed Tools, Resources, and Prompts over Model Context Protocol with strict input validation.',
        code: `from mcp.server.fastmcp import FastMCP

mcp = FastMCP("opencrow-project-tools")

@mcp.tool()
def search_ai_workshops(topic: str, limit: int = 5) -> list[str]:
    """Find upcoming hands-on AI workshops by topic."""
    return [f"Workshop: {topic} Lab #{i+1}" for i in range(limit)]`,
      },
      {
        title: 'Lab 2: Multi-Agent State Graphs & Human Approvals',
        duration: '95 mins',
        summary: 'Orchestrate specialist agents using LangGraph with bounded retries and approval checkpoints.',
      },
      {
        title: 'Lab 3: Automated AI Evals & Red-Teaming in CI',
        duration: '90 mins',
        summary: 'Run LLM-as-a-Judge accuracy suites and adversarial prompt-injection tests before shipping.',
      },
    ],
  },
  {
    id: 'lp-rag-multimodal',
    title: 'AI Project Track: Hybrid RAG, Reranking & Multimodal Vision AI',
    technology: 'RAG & Vector Search',
    level: 'Beginner → Advanced',
    modulesCount: 3,
    estimatedHours: '5 hrs',
    description: 'Build high-recall document intelligence and multimodal vision-language workflows from scratch.',
    modules: [
      {
        title: 'Lab 1: Layout-Aware Parsing & Hybrid BM25 + Vector Search',
        duration: '90 mins',
        summary: 'Index complex PDFs and combine lexical + cosine retrieval using Reciprocal Rank Fusion.',
      },
      {
        title: 'Lab 2: Cross-Encoder Reranking & Citation Grounding',
        duration: '80 mins',
        summary: 'Boost top-K precision and highlight exact source passages in your Generative UI.',
      },
      {
        title: 'Lab 3: Vision-Language Document & Chart Extraction',
        duration: '85 mins',
        summary: 'Parse diagrams, receipts, and handwritten tables directly into typed JSON schemas.',
      },
    ],
  },
];
