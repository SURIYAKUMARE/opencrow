export interface NavLinkItem {
  label: string;
  to: string;
  badge?: string;
  description?: string;
}

export const PRIMARY_NAV: NavLinkItem[] = [
  { label: 'Home', to: '/' },
  { label: 'OpenCrow TV', to: '/live', badge: 'LIVE' },
  { label: 'AI Tech', to: '/technologies' },
  { label: 'AI Projects', to: '/articles' },
  { label: 'AI Blogs', to: '/blogs' },
  { label: 'AI News', to: '/news' },
  { label: 'AI Forums', to: '/forums' },
  { label: 'AI Books', to: '/ebooks' },
  { label: 'GitHub repositories', to: '/repositories' },
  { label: 'AI Events', to: '/events' },
];

export const MORE_MENU_ITEMS: NavLinkItem[] = [
  { label: 'AI Workshops & Learn', to: '/learn', description: 'Hands-on AI project labs & guided tracks' },
  { label: 'AI Interview Q&A', to: '/interview-questions/ai', description: 'LLM, RAG, MLOps & AI agent interview prep' },
  { label: 'AI Certifications', to: '/certification', description: 'Free verifiable AI engineering exams' },
  { label: 'AI Skill Challenges', to: '/challenges', description: 'Timed AI quizzes & community badges' },
  { label: 'AI Tech Jobs', to: '/jobs', description: 'AI Engineer, GenAI & MLOps roles worldwide' },
  { label: 'AI Videos & Workshops', to: '/videos', description: 'Recorded AI workshops, demos & keynotes' },
  { label: 'AI Builder Stories', to: '/stories', description: 'AI founder & engineer project journeys' },
  { label: 'AI Chapters', to: '/chapters', description: 'Local AI builder groups & hands-on meetups' },
  { label: 'AI MVP Program', to: '/mvp', description: 'Top AI community builders & mentors' },
  { label: 'Top AI Members', to: '/members', description: 'AI contributor reputation leaderboard' },
  { label: 'AI Speakers', to: '/speakers', description: 'AI conference & workshop instructors' },
  { label: 'AI Project Ideas', to: '/ideas', description: 'Vote & propose AI tools and workshops' },
  { label: 'AI Consultants', to: '/consultants', description: 'Hire vetted AI & agentic architects' },
  { label: 'Brand Guidelines', to: '/brand-guidelines', description: 'OpenCrow design system & assets' },
];

export const TECH_TICKER_LINKS: { label: string; slug: string }[] = [
  { label: 'AI Agents & MCP', slug: 'ai-agents-mcp' },
  { label: 'LLMs & Reasoning', slug: 'llms-foundation-models' },
  { label: 'RAG & Vectors', slug: 'rag-vector-search' },
  { label: 'LangGraph & CrewAI', slug: 'langgraph-crewai' },
  { label: 'PyTorch', slug: 'pytorch-deep-learning' },
  { label: 'Azure AI Foundry', slug: 'azure-ai-foundry' },
  { label: 'OpenAI & Claude APIs', slug: 'openai-anthropic-apis' },
  { label: 'AI Evals', slug: 'prompt-eval-engineering' },
  { label: 'MLOps & vLLM', slug: 'mlops-model-serving' },
  { label: 'Computer Vision', slug: 'computer-vision' },
  { label: 'Local & Edge AI', slug: 'local-edge-llms' },
  { label: 'Voice & Multimodal', slug: 'voice-multimodal-ai' },
  { label: 'AI Security', slug: 'ai-security-red-teaming' },
  { label: 'Python for AI', slug: 'python-ai' },
];

export const FOOTER_COLUMNS: { title: string; links: NavLinkItem[] }[] = [
  {
    title: 'About OpenCrow',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Contact Us', to: '/contact' },
      { label: 'Advertise', to: '/advertise' },
      { label: 'Brand Guidelines', to: '/brand-guidelines' },
      { label: 'AI Consultants', to: '/consultants' },
      { label: 'FAQs', to: '/faqs' },
    ],
  },
  {
    title: 'AI Knowledge Hubs',
    links: [
      { label: 'AI Projects & Guides', to: '/articles' },
      { label: 'AI Engineering Blogs', to: '/blogs' },
      { label: 'AI Breaking News', to: '/news' },
      { label: 'AI Tech Directory', to: '/technologies' },
      { label: 'AI Workshops & Learn', to: '/learn' },
      { label: 'Free AI Ebooks', to: '/ebooks' },
      { label: 'GitHub repositories', to: '/repositories' },
      { label: 'AI Knowledge & Ethics', to: '/ai-knowledge' },
      { label: 'AI Interview Questions', to: '/interview-questions/ai' },
    ],
  },
  {
    title: 'AI Community',
    links: [
      { label: 'AI Q&A Forums', to: '/forums' },
      { label: 'AI Communities', to: '/communities' },
      { label: 'AI MVP Program', to: '/mvp' },
      { label: 'Top AI Members', to: '/members' },
      { label: 'Local AI Chapters', to: '/chapters' },
      { label: 'AI Events & Workshops', to: '/events' },
      { label: 'OpenCrow Hackathons', to: '/hackathons' },
      { label: 'AI Speakers', to: '/speakers' },
      { label: 'AI Builder Stories', to: '/stories' },
    ],
  },
  {
    title: 'Media & Careers',
    links: [
      { label: 'OpenCrow TV AI Live', to: '/live' },
      { label: 'AI Workshop Videos', to: '/videos' },
      { label: 'AI Certifications', to: '/certification' },
      { label: 'AI Skill Challenges', to: '/challenges' },
      { label: 'AI Job Board', to: '/jobs' },
      { label: 'AI Feature Ideas', to: '/ideas' },
    ],
  },
  {
    title: 'Policies & Index',
    links: [
      { label: 'Privacy Policy', to: '/privacy' },
      { label: 'Terms of Use', to: '/terms' },
      { label: 'Report A Bug', to: '/report-bug' },
      { label: 'Sitemap', to: '/sitemap' },
      { label: 'Global AI Search', to: '/search' },
    ],
  },
];
