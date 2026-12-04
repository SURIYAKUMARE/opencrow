import { AuthorProfile, PostItem, TechnologyItem } from '../types/portal';

export const AUTHORS: Record<string, AuthorProfile> = {
  'priya-sharma': {
    id: 'priya-sharma',
    name: 'Priya Nair',
    handle: '@priyanair',
    title: 'Principal Agentic AI Architect & Workshop Lead',
    avatarInitials: 'PN',
    avatarColor: '#0B8B79',
    isMvp: true,
    mvpYears: ['2024', '2025', '2026'],
    points: 156400,
    articlesCount: 248,
    answersCount: 1120,
    location: 'Bengaluru, India',
    bio: 'Leads hands-on AI agent workshops, production MCP server blueprints, and enterprise RAG evaluation suites.',
  },
  'mahesh-chand': {
    id: 'mahesh-chand',
    name: 'Mahesh Verma',
    handle: '@maheshv',
    title: 'Distinguished AI Systems & LLM Platform Lead',
    avatarInitials: 'MV',
    avatarColor: '#0086DC',
    isMvp: true,
    mvpYears: ['2024', '2025', '2026'],
    points: 148200,
    articlesCount: 312,
    answersCount: 1640,
    location: 'Philadelphia, USA',
    bio: 'Open-source AI architect building multi-agent orchestration frameworks, LLM routers, and distributed inference pipelines.',
  },
  'elena-rostova': {
    id: 'elena-rostova',
    name: 'Elena Rostova',
    handle: '@erostova',
    title: 'AI Security, Red-Teaming & MLOps Specialist',
    avatarInitials: 'ER',
    avatarColor: '#7C3AED',
    isMvp: true,
    mvpYears: ['2025', '2026'],
    points: 91400,
    articlesCount: 164,
    answersCount: 685,
    location: 'Toronto, Canada',
    bio: 'Hardening LLM deployments against prompt injection, jailbreaks, and tool-abuse while scaling GPU inference clusters.',
  },
  'lucas-meyer': {
    id: 'lucas-meyer',
    name: 'Lucas Meyer',
    handle: '@lucasm',
    title: 'Multimodal & Voice AI Full-Stack Engineer',
    avatarInitials: 'LM',
    avatarColor: '#D10B4B',
    isMvp: true,
    mvpYears: ['2026'],
    points: 78300,
    articlesCount: 138,
    answersCount: 540,
    location: 'Berlin, Germany',
    bio: 'Creates real-time WebRTC voice agents, streaming generative UIs, and open-source AI developer starter projects.',
  },
  'david-chen': {
    id: 'david-chen',
    name: 'David Chen',
    handle: '@dchen_ai',
    title: 'Vector Databases & Hybrid RAG Architect',
    avatarInitials: 'DC',
    avatarColor: '#D97706',
    isMvp: true,
    mvpYears: ['2025', '2026'],
    points: 69500,
    articlesCount: 118,
    answersCount: 495,
    location: 'Seattle, USA',
    bio: 'Specializes in HNSW vector indexing, semantic rerankers, Knowledge Graph RAG, and sub-30ms retrieval at scale.',
  },
  'amara-okafor': {
    id: 'amara-okafor',
    name: 'Amara Okafor',
    handle: '@amara_ai',
    title: 'Computer Vision & Edge AI Advocate',
    avatarInitials: 'AO',
    avatarColor: '#0284C7',
    isMvp: true,
    mvpYears: ['2025', '2026'],
    points: 63900,
    articlesCount: 114,
    answersCount: 412,
    location: 'London, UK',
    bio: 'Runs Edge AI and Vision-Language Model workshops deploying quantized models on mobile, browser WebGPU, and Jetson devices.',
  },
};

export const TECHNOLOGIES: TechnologyItem[] = [
  {
    slug: 'ai-agents-mcp',
    name: 'AI Agents & MCP',
    category: 'AI & Data',
    description: 'Autonomous tool-calling agents, Model Context Protocol (MCP) servers, state machines, and human-in-the-loop workflows.',
    articleCount: 3420,
    followers: '245K',
    badgeColor: '#D10B4B',
    featuredTopics: ['MCP Servers', 'Tool Calling', 'Multi-Agent', 'Agent Memory', 'Guardrails'],
  },
  {
    slug: 'llms-foundation-models',
    name: 'LLMs & Reasoning',
    category: 'AI & Data',
    description: 'Reasoning models, chain-of-thought architectures, structured JSON outputs, context caching, and distillation.',
    articleCount: 2890,
    followers: '218K',
    badgeColor: '#67F5DC',
    featuredTopics: ['Reasoning Models', 'Structured Outputs', 'Function Calling', 'Distillation'],
  },
  {
    slug: 'rag-vector-search',
    name: 'RAG & Vector Search',
    category: 'AI & Data',
    description: 'Hybrid BM25 + vector retrieval, GraphRAG, semantic chunking, cross-encoder rerankers, and citation grounding.',
    articleCount: 2640,
    followers: '194K',
    badgeColor: '#0086DC',
    featuredTopics: ['Hybrid Search', 'GraphRAG', 'Reranking', 'Qdrant & pgvector', 'Chunking'],
  },
  {
    slug: 'langgraph-crewai',
    name: 'LangGraph & CrewAI',
    category: 'Languages & Frameworks',
    description: 'Stateful agent graphs, durable execution, supervisor-worker agent teams, and Microsoft Agent Framework.',
    articleCount: 1840,
    followers: '146K',
    badgeColor: '#6366F1',
    featuredTopics: ['LangGraph', 'CrewAI', 'AutoGen', 'Checkpointing', 'Workflows'],
  },
  {
    slug: 'pytorch-deep-learning',
    name: 'PyTorch & Fine-Tuning',
    category: 'AI & Data',
    description: 'QLoRA & LoRA fine-tuning, DPO alignment, custom transformer layers, and synthetic dataset generation.',
    articleCount: 2150,
    followers: '175K',
    badgeColor: '#F59E0B',
    featuredTopics: ['PyTorch 2.x', 'LoRA / QLoRA', 'DPO Alignment', 'Synthetic Data'],
  },
  {
    slug: 'azure-ai-foundry',
    name: 'Azure AI Foundry',
    category: 'Cloud & DevOps',
    description: 'Enterprise model catalogs, prompt flow, agent evaluation studio, AI Search, and responsible AI content filters.',
    articleCount: 1620,
    followers: '132K',
    badgeColor: '#0EA5E9',
    featuredTopics: ['Model Catalog', 'AI Search', 'Eval Studio', 'Content Safety'],
  },
  {
    slug: 'openai-anthropic-apis',
    name: 'OpenAI & Claude APIs',
    category: 'Languages & Frameworks',
    description: 'Responses API, Realtime WebRTC streaming, prompt caching, batch inference, and computer-use agents.',
    articleCount: 1970,
    followers: '168K',
    badgeColor: '#10B981',
    featuredTopics: ['Realtime API', 'Prompt Caching', 'Computer Use', 'Batch API'],
  },
  {
    slug: 'prompt-eval-engineering',
    name: 'AI Evals & Observability',
    category: 'Architecture & Security',
    description: 'LLM-as-a-judge harnesses, RAGAS groundedness metrics, OpenTelemetry AI traces, and CI/CD regression gates.',
    articleCount: 1380,
    followers: '115K',
    badgeColor: '#8B5CF6',
    featuredTopics: ['LLM-as-Judge', 'Groundedness', 'OpenTelemetry', 'CI/CD Evals'],
  },
  {
    slug: 'mlops-model-serving',
    name: 'MLOps & vLLM Serving',
    category: 'Cloud & DevOps',
    description: 'High-throughput vLLM & TensorRT-LLM serving, continuous batching, GPU autoscaling on Kubernetes, and quantization.',
    articleCount: 1540,
    followers: '124K',
    badgeColor: '#3B82F6',
    featuredTopics: ['vLLM', 'TensorRT-LLM', 'Kubernetes GPUs', 'FP8 Quantization'],
  },
  {
    slug: 'computer-vision',
    name: 'Computer Vision & VLMs',
    category: 'AI & Data',
    description: 'Vision-Language Models (VLMs), real-time object detection, OCR document parsing, and video understanding.',
    articleCount: 1490,
    followers: '119K',
    badgeColor: '#EC4899',
    featuredTopics: ['Vision-Language', 'Document OCR', 'YOLO / SAM', 'Video Analytics'],
  },
  {
    slug: 'local-edge-llms',
    name: 'Local & Edge AI',
    category: 'Web & Mobile',
    description: 'Running Ollama, llama.cpp, ONNX Runtime, and WebGPU models privately on laptops, phones, and edge gateways.',
    articleCount: 1290,
    followers: '141K',
    badgeColor: '#14B8A6',
    featuredTopics: ['Ollama', 'llama.cpp', 'WebGPU', 'ONNX Runtime'],
  },
  {
    slug: 'voice-multimodal-ai',
    name: 'Voice & Multimodal AI',
    category: 'Web & Mobile',
    description: 'Sub-300ms voice agents with WebRTC, Whisper ASR, neural TTS, and real-time audio-visual copilots.',
    articleCount: 980,
    followers: '92K',
    badgeColor: '#F97316',
    featuredTopics: ['WebRTC Voice', 'Speech-to-Speech', 'Whisper', 'Live Avatars'],
  },
  {
    slug: 'ai-security-red-teaming',
    name: 'AI Security & Red-Teaming',
    category: 'Architecture & Security',
    description: 'Defending against indirect prompt injection, data exfiltration, OWASP Top 10 for LLMs, and sandboxed tool execution.',
    articleCount: 1120,
    followers: '108K',
    badgeColor: '#EF4444',
    featuredTopics: ['Prompt Injection', 'OWASP LLM', 'Sandbox Isolation', 'PII Redaction'],
  },
  {
    slug: 'python-ai',
    name: 'Python AI Stack',
    category: 'Languages & Frameworks',
    description: 'FastAPI AI backends, PydanticAI, asyncio streaming, uv packaging, and Hugging Face transformers.',
    articleCount: 2410,
    followers: '189K',
    badgeColor: '#EAB308',
    featuredTopics: ['PydanticAI', 'FastAPI', 'Transformers', 'Async Streaming'],
  },
  {
    slug: 'typescript-ai-ui',
    name: 'TypeScript & Generative UI',
    category: 'Web & Mobile',
    description: 'Vercel AI SDK, streaming React server components, Copilot UIs, and interactive agentic canvases.',
    articleCount: 1190,
    followers: '104K',
    badgeColor: '#38BDF8',
    featuredTopics: ['AI SDK', 'Generative UI', 'SSE Streaming', 'Agent Canvas'],
  },
  {
    slug: 'sql-vector-dbs',
    name: 'Vector & AI Databases',
    category: 'AI & Data',
    description: 'pgvector, SQL Server native vectors, Qdrant, Milvus, and hybrid sparse-dense retrieval pipelines.',
    articleCount: 1430,
    followers: '121K',
    badgeColor: '#A855F7',
    featuredTopics: ['pgvector', 'Qdrant', 'SQL Vector', 'HNSW Tuning'],
  },
];

export const POSTS: PostItem[] = [
  {
    id: 'proj-medvision',
    slug: 'medvision-ai-early-disease-detection-computer-vision',
    kind: 'article',
    title: 'MedVision AI — Early Disease Detection Using Vision-Language & Radiology Models',
    summary:
      'AI-powered clinical imaging platform combining Vision Transformers, Grad-CAM explainability heatmaps, and MCP diagnostic reporting.',
    technology: 'Healthcare',
    techSlug: 'computer-vision',
    tags: ['AI Project', 'Healthcare', 'Computer Vision', 'PyTorch', 'Grad-CAM'],
    authorId: 'amara-okafor',
    publishedAt: '1 hour ago',
    readTime: '10 min read',
    views: 1240,
    likes: 125,
    commentsCount: 18,
    featured: true,
    trending: true,
    difficulty: 'Intermediate',
    coverGradient: 'from-[#0B1E3D] via-[#0F2D57] to-[#164E63]',
    sections: [
      {
        heading: 'Project Overview: Explainable Medical Vision AI',
        paragraphs: [
          'MedVision AI assists clinicians by flagging subtle anomalies across X-ray and MRI scans in under 400ms while rendering transparent Grad-CAM attention overlays.',
        ],
        codeBlock: {
          language: 'python',
          filename: 'medvision_infer.py',
          code: `def predict_scan(image_tensor, model):
    logits = model(image_tensor)
    probs = logits.softmax(dim=-1)
    return {"confidence": float(probs.max()), "finding": "Flagged for clinician review"}`,
        },
      },
    ],
    comments: [],
  },
  {
    id: 'proj-agri',
    slug: 'agriassistant-crop-disease-prediction-edge-ai',
    kind: 'article',
    title: 'AgriAssistant — Offline Edge AI Copilot for Farmers & Crop Disease Detection',
    summary:
      'AI assistant for farmers to predict crop disease from smartphone photos and deliver actionable soil & irrigation recommendations offline.',
    technology: 'Agriculture',
    techSlug: 'local-edge-llms',
    tags: ['AI Project', 'Agriculture', 'Edge AI', 'Mobile Vision'],
    authorId: 'priya-sharma',
    publishedAt: '2 hours ago',
    readTime: '9 min read',
    views: 890,
    likes: 98,
    commentsCount: 14,
    featured: true,
    trending: true,
    difficulty: 'Beginner',
    coverGradient: 'from-[#062E24] via-[#0A4A35] to-[#134E4A]',
    sections: [
      {
        heading: 'Running Quantized Vision Models Without Connectivity',
        paragraphs: [
          'AgriAssistant packages an ONNX-quantized leaf classifier paired with a compact 3B multilingual advisor model so rural growers get instant guidance right in the field.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'proj-edugpt',
    slug: 'edugpt-personalized-ai-learning-assistant-rag',
    kind: 'article',
    title: 'EduGPT — Personalized AI Learning & Socratic Tutor Powered by Hybrid RAG',
    summary:
      'Personalized learning assistant for students and teachers featuring adaptive quizzes, syllabus-grounded citations, and step-by-step hints.',
    technology: 'Education',
    techSlug: 'rag-vector-search',
    tags: ['AI Project', 'Education', 'RAG', 'Tutoring'],
    authorId: 'lucas-meyer',
    publishedAt: '3 hours ago',
    readTime: '8 min read',
    views: 670,
    likes: 76,
    commentsCount: 11,
    featured: true,
    trending: true,
    difficulty: 'Beginner',
    coverGradient: 'from-[#171B4B] via-[#272063] to-[#0F1E3F]',
    sections: [
      {
        heading: 'Adaptive Mastery Tracking with Grounded Textbooks',
        paragraphs: [
          'Instead of handing students raw answers, EduGPT queries indexed textbook chapters via Hybrid RAG and guides learners with Socratic follow-up prompts.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'proj-ecotrack',
    slug: 'ecotrack-ai-carbon-footprint-monitoring-agents',
    kind: 'article',
    title: 'EcoTrack AI — Autonomous Supply-Chain Carbon & Energy Optimization Agents',
    summary:
      'AI-driven telemetry system to monitor, forecast, and reduce cloud & industrial carbon footprints in real time.',
    technology: 'Sustainability',
    techSlug: 'ai-agents-mcp',
    tags: ['AI Project', 'Sustainability', 'AI Agents', 'Forecasting'],
    authorId: 'david-chen',
    publishedAt: '4 hours ago',
    readTime: '11 min read',
    views: 540,
    likes: 63,
    commentsCount: 9,
    featured: true,
    trending: false,
    difficulty: 'Intermediate',
    coverGradient: 'from-[#082F49] via-[#132A4A] to-[#064E3B]',
    sections: [
      {
        heading: 'Time-Series Anomaly Detection + MCP Action Tools',
        paragraphs: [
          'EcoTrack AI connects facility smart-meter streams to forecasting agents that recommend off-peak workload shifting and automated HVAC schedules.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-1',
    slug: 'ai-project-multi-agent-code-reviewer-mcp-langgraph',
    kind: 'article',
    title: 'AI Project Blueprint: Build a Multi-Agent PR Code Reviewer with MCP & LangGraph',
    summary:
      'Complete end-to-end AI project: orchestrate Security, Performance, and Test-Coverage agents connected to GitHub via Model Context Protocol servers.',
    technology: 'AI Agents & MCP',
    techSlug: 'ai-agents-mcp',
    tags: ['AI Project', 'MCP', 'LangGraph', 'Multi-Agent', 'OpenTelemetry'],
    authorId: 'priya-sharma',
    publishedAt: '1 hour ago',
    readTime: '14 min read',
    views: 22840,
    likes: 548,
    commentsCount: 46,
    featured: true,
    trending: true,
    difficulty: 'Intermediate',
    coverGradient: 'from-[#D10B4B]/50 via-[#0F1A34] to-[#0086DC]/50',
    sections: [
      {
        heading: 'Project Architecture: Specialized Reviewer Agents',
        paragraphs: [
          'Single monolithic prompts struggle when reviewing large pull requests across security, SQL efficiency, and unit test gaps simultaneously. In this OpenCrow AI Project, we split review duties across three specialized agents coordinated by a stateful supervisor graph.',
          'Each agent connects to repository diffs, dependency graphs, and static analysis rules through standardized Model Context Protocol (MCP) tools.',
        ],
        bullets: [
          'Supervisor Agent: routes changed files to relevant specialist agents',
          'Security Agent: checks OWASP patterns, hardcoded secrets, and auth boundaries',
          'Test Agent: generates missing edge-case unit tests and verifies coverage',
        ],
      },
      {
        heading: 'Implementing the Supervisor Workflow',
        paragraphs: [
          'Define a typed state graph with bounded iterations and structured JSON review findings so comments map cleanly back to line numbers.',
        ],
        codeBlock: {
          language: 'python',
          filename: 'reviewer_graph.py',
          code: `from langgraph.graph import StateGraph, END
from pydantic import BaseModel

class ReviewState(BaseModel):
    pr_diff: str
    security_notes: list[str] = []
    perf_notes: list[str] = []
    approved: bool = False

graph = StateGraph(ReviewState)
graph.add_node("security_agent", run_security_mcp_review)
graph.add_node("perf_agent", run_perf_mcp_review)
graph.add_node("synthesizer", merge_and_post_comments)

graph.set_entry_point("security_agent")
graph.add_edge("security_agent", "perf_agent")
graph.add_edge("perf_agent", "synthesizer")
graph.add_edge("synthesizer", END)`,
        },
      },
      {
        heading: 'Running the Project Locally & Evaluating Precision',
        paragraphs: [
          'Benchmark the multi-agent reviewer against 50 historical bugs using an automated LLM-as-a-Judge evaluation script before enabling auto-comments on team repositories.',
        ],
      },
    ],
    comments: [
      {
        id: 'c-1',
        authorName: 'Mahesh Verma',
        authorInitials: 'MV',
        isMvp: true,
        createdAt: '45 mins ago',
        body: 'We deployed this exact MCP + LangGraph reviewer project in our staging repo—caught two SSRF flaws in the first week.',
        likes: 31,
      },
      {
        id: 'c-2',
        authorName: 'Lucas Meyer',
        authorInitials: 'LM',
        isMvp: true,
        createdAt: '22 mins ago',
        body: 'Love how clean the Pydantic state schema is. Are you caching repo embeddings per commit SHA?',
        likes: 14,
      },
    ],
  },
  {
    id: 'post-2',
    slug: 'ai-project-hybrid-rag-knowledge-assistant-reranker',
    kind: 'article',
    title: 'AI Project: Production Hybrid RAG Assistant with pgvector, BM25 & Cross-Encoder Reranking',
    summary:
      'Step-by-step build of a citation-verified enterprise document AI assistant achieving 94% retrieval recall with sub-350ms latency.',
    technology: 'RAG & Vector Search',
    techSlug: 'rag-vector-search',
    tags: ['AI Project', 'RAG', 'pgvector', 'Reranking', 'Citations'],
    authorId: 'david-chen',
    publishedAt: '3 hours ago',
    readTime: '12 min read',
    views: 19450,
    likes: 472,
    commentsCount: 39,
    featured: true,
    trending: true,
    difficulty: 'Intermediate',
    coverGradient: 'from-[#0086DC]/50 via-[#0F1A34] to-[#67F5DC]/30',
    sections: [
      {
        heading: 'Why Pure Vector Search Fails on Technical Docs',
        paragraphs: [
          'Dense embeddings capture intent well, yet miss exact API flags, error codes, and SKU identifiers. Combining lexical BM25 with cosine similarity via Reciprocal Rank Fusion (RRF) and a cross-encoder reranker solves both failure modes.',
        ],
        codeBlock: {
          language: 'sql',
          filename: 'hybrid_rrf_query.sql',
          code: `WITH semantic AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> $1) AS r
  FROM ai_chunks LIMIT 40
),
lexical AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank_cd(tsv, plainto_tsquery($2)) DESC) AS r
  FROM ai_chunks WHERE tsv @@ plainto_tsquery($2) LIMIT 40
)
SELECT c.id, c.content,
       COALESCE(1.0 / (60 + s.r), 0) + COALESCE(1.0 / (60 + l.r), 0) AS rrf_score
FROM ai_chunks c
LEFT JOIN semantic s ON c.id = s.id
LEFT JOIN lexical l ON c.id = l.id
ORDER BY rrf_score DESC LIMIT 10;`,
        },
      },
    ],
    comments: [],
  },
  {
    id: 'post-3',
    slug: 'ai-project-realtime-voice-support-agent-webrtc',
    kind: 'article',
    title: 'AI Project: Build a Sub-300ms Voice AI Customer Copilot Using WebRTC & Realtime APIs',
    summary:
      'Walkthrough of building a full-duplex Voice AI project with interruption handling (barge-in), live function calling, and streaming transcripts.',
    technology: 'Voice & Multimodal AI',
    techSlug: 'voice-multimodal-ai',
    tags: ['AI Project', 'Voice AI', 'WebRTC', 'Multimodal', 'TypeScript'],
    authorId: 'lucas-meyer',
    publishedAt: '5 hours ago',
    readTime: '11 min read',
    views: 16210,
    likes: 389,
    commentsCount: 28,
    featured: true,
    trending: true,
    difficulty: 'Intermediate',
    coverGradient: 'from-[#F97316]/40 via-[#0F1A34] to-[#D10B4B]/40',
    sections: [
      {
        heading: 'Eliminating Turn-Taking Lag with Speech-to-Speech',
        paragraphs: [
          'Traditional ASR → LLM → TTS chains often introduce 1.5–2.5 seconds of awkward silence. Using native audio-to-audio WebRTC streams with semantic VAD cuts response onset below 300ms.',
        ],
        codeBlock: {
          language: 'typescript',
          filename: 'voiceSession.ts',
          code: `const pc = new RTCPeerConnection();
const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
micStream.getTracks().forEach((track) => pc.addTrack(track, micStream));

const dc = pc.createDataChannel("ai-events");
dc.onmessage = (evt) => {
  const event = JSON.parse(evt.data);
  if (event.type === "response.function_call_arguments.done") {
    executeOrderLookupTool(event.arguments);
  }
};`,
        },
      },
    ],
    comments: [],
  },
  {
    id: 'post-4',
    slug: 'ai-workshop-recap-fine-tuning-qwen-lora-on-single-gpu',
    kind: 'article',
    title: 'AI Workshop Lab: Fine-Tuning Open-Weight Models with QLoRA & DPO on a Single 24GB GPU',
    summary:
      'Hands-on lab guide from our December AI Workshop: curate synthetic preference pairs, train LoRA adapters, and benchmark quantized GGUF inference.',
    technology: 'PyTorch & Fine-Tuning',
    techSlug: 'pytorch-deep-learning',
    tags: ['AI Workshop', 'QLoRA', 'PyTorch', 'Fine-Tuning'],
    authorId: 'amara-okafor',
    publishedAt: '8 hours ago',
    readTime: '15 min read',
    views: 14790,
    likes: 356,
    commentsCount: 24,
    trending: true,
    difficulty: 'Advanced',
    coverGradient: 'from-[#F59E0B]/35 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'When Fine-Tuning Beats Prompt Engineering',
        paragraphs: [
          'When your AI project requires strict domain style, low latency on compact 7B/8B models, or zero-leakage local inference, QLoRA + DPO alignment delivers massive accuracy gains at a fraction of frontier API cost.',
        ],
        codeBlock: {
          language: 'python',
          filename: 'train_qlora.py',
          code: `from peft import LoraConfig, get_peft_model

lora_cfg = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "k_proj", "v_proj", "o_proj"],
    lora_dropout=0.05,
    task_type="CAUSAL_LM",
)
model = get_peft_model(base_model, lora_cfg)
model.print_trainable_parameters()`,
        },
      },
    ],
    comments: [],
  },
  {
    id: 'post-5',
    slug: 'ai-security-project-prompt-injection-firewall-and-red-team-harness',
    kind: 'article',
    title: 'AI Security Project: Building a Prompt-Injection Firewall & Automated Red-Team Suite',
    summary:
      'Protect agentic AI projects from indirect prompt injection, tool parameter tampering, and system prompt leaks using layered guardrails.',
    technology: 'AI Security & Red-Teaming',
    techSlug: 'ai-security-red-teaming',
    tags: ['AI Security', 'Red-Teaming', 'Guardrails', 'OWASP LLM'],
    authorId: 'elena-rostova',
    publishedAt: '11 hours ago',
    readTime: '10 min read',
    views: 12340,
    likes: 312,
    commentsCount: 19,
    difficulty: 'Intermediate',
    coverGradient: 'from-[#EF4444]/35 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'Treating Retrieved Context as Untrusted Input',
        paragraphs: [
          'Any document fetched from the web, email, or customer tickets can contain adversarial instructions. Enforce strict privilege separation and deterministic policy checks before any state-changing tool executes.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-6',
    slug: 'lessons-from-shipping-50-ai-projects-in-2026',
    kind: 'blog',
    title: '5 Brutal Truths We Learned Shipping 50+ Production AI Projects & Workshops in 2026',
    summary:
      'Why eval datasets matter more than prompt tweaks, how deterministic workflows outperform free-roaming agents, and controlling token budgets.',
    technology: 'AI Evals & Observability',
    techSlug: 'prompt-eval-engineering',
    tags: ['AI Engineering', 'Evals', 'Production AI', 'Lessons'],
    authorId: 'mahesh-chand',
    publishedAt: '4 hours ago',
    readTime: '7 min read',
    views: 25600,
    likes: 684,
    commentsCount: 72,
    trending: true,
    coverGradient: 'from-[#D10B4B]/30 via-[#0F1A34] to-[#0086DC]/30',
    sections: [
      {
        heading: 'Build Your Eval Harness on Day One',
        paragraphs: [
          'Teams that skip automated evaluations end up playing whack-a-mole every time a model snapshot updates. Start with 30 real edge cases, track groundedness and tool-call validity in CI, and treat prompts like versioned code.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-7',
    slug: 'generative-ui-design-patterns-for-ai-agent-projects',
    kind: 'blog',
    title: 'Generative UI Patterns: Designing Interactive Agentic Interfaces Beyond Chat Bubbles',
    summary:
      'Replace walls of markdown text with live diff cards, approval checkpoints, streaming tool timelines, and interactive artifact canvases.',
    technology: 'TypeScript & Generative UI',
    techSlug: 'typescript-ai-ui',
    tags: ['Generative UI', 'AI UX', 'React', 'Streaming'],
    authorId: 'lucas-meyer',
    publishedAt: '1 day ago',
    readTime: '6 min read',
    views: 13900,
    likes: 344,
    commentsCount: 31,
    coverGradient: 'from-[#38BDF8]/30 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'Stream Structured Components, Not Just Tokens',
        paragraphs: [
          'Modern AI copilots combine conversational explanations with structured UI widgets—allowing users to approve SQL migrations, inspect citations, or tweak parameters in one click.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-8',
    slug: 'running-private-edge-ai-projects-on-webgpu-and-ollama',
    kind: 'blog',
    title: 'Zero-Cloud AI Projects: Running Vision & Reasoning Models Locally with WebGPU & Ollama',
    summary:
      'Field report from our Edge AI Workshop on offline coding assistants, private document summarizers, and browser-native neural inference.',
    technology: 'Local & Edge AI',
    techSlug: 'local-edge-llms',
    tags: ['Local LLMs', 'Ollama', 'WebGPU', 'Edge AI'],
    authorId: 'amara-okafor',
    publishedAt: '1 day ago',
    readTime: '8 min read',
    views: 11200,
    likes: 279,
    commentsCount: 22,
    coverGradient: 'from-[#14B8A6]/35 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'Privacy-First AI Without GPU Cloud Bills',
        paragraphs: [
          '4-bit quantized 7B–14B models now hit 45+ tokens/sec on consumer laptops, unlocking HIPAA-friendly healthcare copilots and air-gapped developer tools.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-9',
    slug: 'opencrow-global-ai-agents-and-workshops-summit-2026-announced',
    kind: 'news',
    title: 'OpenCrow Announces Global AI Agents & Hands-On Workshops Summit 2026 (Dec 18)',
    summary:
      '20+ live AI build-along sessions covering MCP servers, GraphRAG, vLLM cluster scaling, Multimodal Voice AI, and AI Security red-teaming.',
    technology: 'AI Agents & MCP',
    techSlug: 'ai-agents-mcp',
    tags: ['AI Summit', 'AI Workshops', 'AI Events', 'MCP'],
    authorId: 'priya-sharma',
    publishedAt: '2 hours ago',
    readTime: '4 min read',
    views: 34200,
    likes: 612,
    commentsCount: 58,
    featured: true,
    trending: true,
    coverGradient: 'from-[#D10B4B]/45 via-[#0F1A34] to-[#67F5DC]/25',
    sections: [
      {
        heading: 'What to Expect at This Year’s AI Summit',
        paragraphs: [
          'Every keynote is paired with a live 90-minute coding workshop and downloadable GitHub starter repository so attendees leave with working AI projects deployed to production.',
        ],
        bullets: [
          'Track 1: Autonomous MCP & LangGraph Multi-Agent Systems',
          'Track 2: Hybrid RAG, Vector Databases & AI Evaluation Pipelines',
          'Track 3: Local LLMs, Voice AI & Enterprise AI Red-Teaming',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-10',
    slug: 'azure-ai-foundry-launches-automated-multi-agent-evaluation-studio',
    kind: 'news',
    title: 'Azure AI Foundry Launches Automated Multi-Agent Evaluation & Red-Teaming Suite',
    summary:
      'AI engineering teams can now benchmark tool-call accuracy, groundedness, and adversarial prompt resilience directly inside CI/CD pipelines.',
    technology: 'Azure AI Foundry',
    techSlug: 'azure-ai-foundry',
    tags: ['Azure AI', 'AI Evals', 'Red-Teaming', 'CI/CD'],
    authorId: 'elena-rostova',
    publishedAt: '6 hours ago',
    readTime: '5 min read',
    views: 17800,
    likes: 329,
    commentsCount: 25,
    coverGradient: 'from-[#0086DC]/35 via-[#0F1A34] to-[#D10B4B]/20',
    sections: [
      {
        heading: 'Continuous AI Quality Gates',
        paragraphs: [
          'Automated adversarial datasets run against staging agent endpoints before every pull request merge, blocking regressions in safety or citation fidelity.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-11',
    slug: 'vllm-open-source-release-cuts-reasoning-model-latency-by-40-percent',
    kind: 'news',
    title: 'vLLM New Release Cuts Multi-Step Reasoning Model Latency by 40% with Speculative Decoding',
    summary:
      'Open-source AI inference engine introduces upgraded FP8 KV-cache compression and dynamic draft-model verification for high-concurrency serving.',
    technology: 'MLOps & vLLM Serving',
    techSlug: 'mlops-model-serving',
    tags: ['vLLM', 'MLOps', 'Inference', 'Open Source AI'],
    authorId: 'mahesh-chand',
    publishedAt: '14 hours ago',
    readTime: '4 min read',
    views: 15100,
    likes: 298,
    commentsCount: 21,
    coverGradient: 'from-[#3B82F6]/35 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'Faster Reasoning Without Accuracy Loss',
        paragraphs: [
          'Speculative decoding verifies multiple draft tokens in a single target forward pass, dramatically speeding up long chain-of-thought generations.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-12',
    slug: 'opencrow-tv-live-workshop-build-mcp-multi-agent-project',
    kind: 'video',
    title: 'OpenCrow TV Live AI Workshop: Build & Deploy a Multi-Agent Research Copilot with MCP',
    summary:
      'Full 52-minute hands-on AI workshop with live coding, tool-schema design, vector memory persistence, and real-time OpenTelemetry debugging.',
    technology: 'AI Agents & MCP',
    techSlug: 'ai-agents-mcp',
    tags: ['OpenCrow TV', 'AI Workshop', 'MCP', 'Live Coding'],
    authorId: 'priya-sharma',
    publishedAt: '1 day ago',
    readTime: '52 min workshop',
    videoDuration: '52:18',
    views: 36400,
    likes: 820,
    commentsCount: 94,
    featured: true,
    trending: true,
    coverGradient: 'from-[#D10B4B]/50 via-[#0F1A34] to-[#0086DC]/40',
    sections: [
      {
        heading: 'AI Workshop Agenda & Timestamps',
        paragraphs: [
          'Follow along with the complete AI workshop recording covering MCP tool design, agent state checkpointing, and live evaluation scoring.',
        ],
        bullets: [
          '00:00 — Designing deterministic state machines for AI agents',
          '15:10 — Live MCP tool server with schema validation',
          '34:40 — Connecting hybrid RAG vector memory',
          '44:20 — Audience Q&A and cost-per-task optimization',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-13',
    slug: 'ai-workshop-video-document-vision-vlm-extraction-pipeline',
    kind: 'video',
    title: 'AI Workshop Recording: Multimodal Document Intelligence Using Vision-Language Models',
    summary:
      'Build an invoice & engineering-diagram extraction AI project using VLMs, structured JSON schemas, and confidence-based human review.',
    technology: 'Computer Vision & VLMs',
    techSlug: 'computer-vision',
    tags: ['AI Workshop', 'Computer Vision', 'VLM', 'Multimodal'],
    authorId: 'amara-okafor',
    publishedAt: '2 days ago',
    readTime: '41 min workshop',
    videoDuration: '41:05',
    views: 16900,
    likes: 394,
    commentsCount: 33,
    coverGradient: 'from-[#EC4899]/40 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'Replacing Brittle OCR Templates with VLMs',
        paragraphs: [
          'Learn how Vision-Language Models parse complex multi-column tables, handwritten annotations, and schematics into validated Pydantic schemas.',
        ],
      },
    ],
    comments: [],
  },
  {
    id: 'post-14',
    slug: 'ai-workshop-video-kubernetes-gpu-autoscaling-vllm',
    kind: 'video',
    title: 'AI Infrastructure Workshop: Autoscaling vLLM Inference Clusters on Kubernetes',
    summary:
      'Practical MLOps workshop demonstrating GPU time-slicing, KEDA queue-based scaling, and Prometheus token-throughput dashboards.',
    technology: 'MLOps & vLLM Serving',
    techSlug: 'mlops-model-serving',
    tags: ['AI Workshop', 'MLOps', 'vLLM', 'Kubernetes'],
    authorId: 'elena-rostova',
    publishedAt: '3 days ago',
    readTime: '38 min workshop',
    videoDuration: '38:45',
    views: 14300,
    likes: 318,
    commentsCount: 26,
    coverGradient: 'from-[#0EA5E9]/40 via-[#0F1A34] to-[#1E3159]',
    sections: [
      {
        heading: 'Scaling Open-Weight Models Under Burst Traffic',
        paragraphs: [
          'Configure KEDA scalers driven by vLLM waiting-request metrics and pre-warm model weights on fast NVMe caches.',
        ],
      },
    ],
    comments: [],
  },
];
