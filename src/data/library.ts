import { ALGOTUTOR_PROJECTS } from './algotutor';

export interface SourceResource {
  id: string;
  title: string;
  source: string;
  description: string;
  url: string;
  techSlug?: string;
}

export const BOOKS: SourceResource[] = [
  { id: 'understanding-deep-learning', title: 'Understanding Deep Learning', source: 'Simon J. D. Prince', description: 'An illustrated textbook with a free online edition, notebooks, and exercises covering modern deep learning.', url: 'https://udlbook.github.io/udlbook/' },
  { id: 'bishop-deep-learning', title: 'Deep Learning: Foundations and Concepts', source: 'Christopher M. Bishop and Hugh Bishop', description: 'A broad deep learning textbook with online chapters, diagrams, and exercises on the authors’ site.', url: 'https://www.bishopbook.com/' },
  { id: 'aima-book', title: 'Artificial Intelligence: A Modern Approach', source: 'Stuart Russell and Peter Norvig', description: 'The official companion site for the textbook on search, reasoning, learning, and agents, with sample material and code.', url: 'https://aima.cs.berkeley.edu/' },
  {
    id: 'dive-into-deep-learning',
    title: 'Dive into Deep Learning',
    source: 'Aston Zhang, Zachary C. Lipton, Mu Li, and Alexander J. Smola',
    description: 'An interactive textbook with runnable examples covering neural networks, optimization, attention, and modern deep learning.',
    url: 'https://d2l.ai/',
  },
  {
    id: 'statistical-learning-python',
    title: 'An Introduction to Statistical Learning with Applications in Python',
    source: 'Gareth James, Daniela Witten, Trevor Hastie, Robert Tibshirani, and Jonathan Taylor',
    description: 'An applied introduction to regression, classification, resampling, and other statistical learning methods, with Python labs.',
    url: 'https://www.statlearning.com/resources-python',
  },
  {
    id: 'deep-learning-mit',
    title: 'Deep Learning',
    source: 'Ian Goodfellow, Yoshua Bengio, and Aaron Courville',
    description: 'The MIT Press textbook on the math, core methods, and research foundations of deep learning. Read the chapters on the official companion site.',
    url: 'https://www.deeplearningbook.org/',
  },
  {
    id: 'probabilistic-machine-learning',
    title: 'Probabilistic Machine Learning: An Introduction',
    source: 'Kevin Patrick Murphy',
    description: 'A probability-based approach to supervised and unsupervised learning, with companion code and notebooks.',
    url: 'https://probml.github.io/pml-book/book1.html',
  },
  { id: 'think-python', title: 'Think Python, 3rd edition', source: 'Allen B. Downey', description: 'Learn Python with examples and exercises on functions, recursion, collections, files, and classes.', url: 'https://allendowney.github.io/ThinkPython/' },
  { id: 'openstax-python', title: 'Introduction to Python Programming', source: 'OpenStax', description: 'Start with variables and control flow, then practice using functions, collections, and files.', url: 'https://openstax.org/details/books/introduction-python-programming' },
  { id: 'python-for-data-analysis', title: 'Python for Data Analysis, 3rd edition', source: 'Wes McKinney', description: 'Use NumPy and pandas to load, clean, combine, and analyze tabular data.', url: 'https://wesmckinney.com/book/' },
  { id: 'openintro-statistics', title: 'OpenIntro Statistics', source: 'OpenIntro', description: 'Study probability, sampling, statistical inference, and regression with real datasets.', url: 'https://www.openintro.org/book/os/' },
  { id: 'computational-agents-book', title: 'Artificial Intelligence: Foundations of Computational Agents', source: 'David L. Poole and Alan K. Mackworth', description: 'Read the online textbook on search, planning, reasoning under uncertainty, and learning agents.', url: 'https://artint.info/3e/html/ArtInt3e.html' },
  { id: 'speech-language-processing', title: 'Speech and Language Processing', source: 'Dan Jurafsky and James H. Martin', description: 'Read the third-edition draft on text processing, transformers, language models, and speech.', url: 'https://web.stanford.edu/~jurafsky/slp3/' },
  { id: 'forecasting-principles', title: 'Forecasting: Principles and Practice', source: 'Rob J. Hyndman and George Athanasopoulos', description: 'Learn to visualize time series, evaluate forecasts, and fit regression, exponential smoothing, and ARIMA models in R.', url: 'https://otexts.com/fpp3/' },
  { id: 'pro-git', title: 'Pro Git', source: 'Scott Chacon and Ben Straub', description: 'Learn Git from first commits through branching, merging, remote repositories, and collaboration.', url: 'https://git-scm.com/book/en/v2' },
  { id: 'fastai-deep-learning-book', title: 'Deep Learning for Coders with fastai and PyTorch', source: 'Jeremy Howard and Sylvain Gugger', description: 'Read the authors’ notebook edition and follow practical examples for training deep learning models.', url: 'https://github.com/fastai/fastbook' },
];

export const REPOSITORIES: SourceResource[] = [
  { id: 'repo-opencrow', title: 'OpenCrow', source: 'SURIYAKUMARE/opencrow', description: 'Browse the source code and setup instructions for the OpenCrow portal.', url: 'https://github.com/SURIYAKUMARE/opencrow' },
  { id: 'repo-microsoft-ml-beginners', title: 'Machine Learning for Beginners', source: 'microsoft/ML-For-Beginners', description: 'Work through lessons and exercises on classical machine learning, including regression, classification, and clustering.', url: 'https://github.com/microsoft/ML-For-Beginners', techSlug: 'python-ai' },
  { id: 'repo-pytorch-examples', title: 'PyTorch Examples', source: 'pytorch/examples', description: 'Explore sample implementations for image, text, and reinforcement learning tasks.', url: 'https://github.com/pytorch/examples', techSlug: 'pytorch-deep-learning' },
  { id: 'repo-scikit-learn', title: 'scikit-learn', source: 'scikit-learn/scikit-learn', description: 'Browse the Python machine learning library and its examples for preprocessing, classification, and model selection.', url: 'https://github.com/scikit-learn/scikit-learn', techSlug: 'python-ai' },
  { id: 'repo-transformers', title: 'Hugging Face Transformers', source: 'huggingface/transformers', description: 'Find model implementations and examples for training and inference across text, vision, and audio.', url: 'https://github.com/huggingface/transformers', techSlug: 'llms-foundation-models' },
  { id: 'repo-openai-cookbook', title: 'OpenAI Cookbook', source: 'openai/openai-cookbook', description: 'Read example notebooks and guides for building applications with the OpenAI API.', url: 'https://github.com/openai/openai-cookbook', techSlug: 'openai-anthropic-apis' },
  { id: 'repo-neural-networks-zero-to-hero', title: 'Neural Networks: Zero to Hero', source: 'karpathy/nn-zero-to-hero', description: 'Follow notebooks that build from backpropagation basics to small language models.', url: 'https://github.com/karpathy/nn-zero-to-hero', techSlug: 'pytorch-deep-learning' },
  { id: 'repo-mlops-zoomcamp', title: 'MLOps Zoomcamp', source: 'DataTalksClub/mlops-zoomcamp', description: 'Practice experiment tracking, model deployment, and monitoring with a project-based course.', url: 'https://github.com/DataTalksClub/mlops-zoomcamp', techSlug: 'mlops-model-serving' },
  { id: 'repo-mlflow', title: 'MLflow', source: 'mlflow/mlflow', description: 'Explore tooling for experiment tracking, model management, and AI evaluation.', url: 'https://github.com/mlflow/mlflow', techSlug: 'mlops-model-serving' },
];

export const PROJECTS: (SourceResource & { techSlug: string })[] = [
  {
    id: 'shopping-classifier',
    title: 'Predict online shopping purchases',
    source: 'Harvard CS50 AI',
    description: 'Use the course dataset to train a nearest-neighbor classifier and measure how well it predicts whether a shopper will make a purchase.',
    url: 'https://cs50.harvard.edu/ai/projects/4/shopping/',
    techSlug: 'python-ai',
  },
  {
    id: 'pytorch-transfer-learning',
    title: 'Train an image classifier with transfer learning',
    source: 'PyTorch Tutorials',
    description: 'Classify ants and bees by comparing fine-tuning a pretrained model with using it as a fixed feature extractor.',
    url: 'https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html',
    techSlug: 'computer-vision',
  },
  {
    id: 'newsgroups-text-classification',
    title: 'Classify 20 Newsgroups documents',
    source: 'scikit-learn',
    description: 'Vectorize text as sparse features, benchmark several classifiers, and inspect where the best-performing model makes mistakes.',
    url: 'https://scikit-learn.org/stable/auto_examples/text/plot_document_classification_20newsgroups.html',
    techSlug: 'python-ai',
  },
  {
    id: 'imdb-sentiment',
    title: 'Fine-tune a model for movie-review sentiment',
    source: 'Hugging Face Transformers',
    description: 'Use the IMDb dataset to fine-tune DistilBERT, evaluate its predictions, and run inference on a new review.',
    url: 'https://huggingface.co/docs/transformers/tasks/sequence_classification',
    techSlug: 'llms-foundation-models',
  },
];

export const DATASETS: SourceResource[] = [
  {
    id: 'uci-iris',
    title: 'Iris',
    source: 'UCI Machine Learning Repository',
    description: '150 labeled plants with four measurements each, for practicing multiclass classification.',
    url: 'https://archive.ics.uci.edu/dataset/53/iris',
  },
  {
    id: 'stanford-imdb',
    title: 'IMDb movie reviews',
    source: 'Stanford NLP on Hugging Face',
    description: 'Labeled positive and negative reviews with separate training and test splits.',
    url: 'https://huggingface.co/datasets/stanfordnlp/imdb',
  },
  {
    id: 'newsgroups-dataset',
    title: '20 Newsgroups',
    source: 'scikit-learn',
    description: 'A collection of newsgroup posts grouped by topic, with links and loaders for text classification.',
    url: 'https://scikit-learn.org/stable/datasets/real_world.html#the-20-newsgroups-text-dataset',
  },
];

export const VIDEOS: (SourceResource & { techSlug: string })[] = [
  { id: 'pytorch-video-series', title: 'Introduction to PyTorch: Video Series', source: 'PyTorch', description: 'Watch the official series on tensors, automatic differentiation, model training, and related workflows.', url: 'https://docs.pytorch.org/tutorials/beginner/introyt.html', techSlug: 'pytorch-deep-learning' },
  { id: 'cs50-search-video', title: 'CS50 AI Lecture 0: Search', source: 'Harvard CS50 AI', description: 'Follow the lecture on search algorithms and how agents choose actions in different search problems.', url: 'https://cs50.harvard.edu/ai/weeks/0/', techSlug: 'python-ai' },
  { id: 'cs50-networks-video', title: 'CS50 AI Lecture 5: Neural Networks', source: 'Harvard CS50 AI', description: 'Watch the neural networks lecture alongside the course notes and code.', url: 'https://cs50.harvard.edu/ai/weeks/5/', techSlug: 'pytorch-deep-learning' },
  { id: 'cs50-language-video', title: 'CS50 AI Lecture 6: Language', source: 'Harvard CS50 AI', description: 'Explore how AI systems represent and process natural language.', url: 'https://cs50.harvard.edu/ai/weeks/6/', techSlug: 'llms-foundation-models' },
  {
    id: 'fastai-getting-started',
    title: 'Practical Deep Learning: Getting Started',
    source: 'fast.ai',
    description: 'Follow the first course lesson and train an image classifier with the accompanying notebook.',
    url: 'https://course.fast.ai/Lessons/lesson1.html',
    techSlug: 'computer-vision',
  },
  {
    id: 'fastai-deployment',
    title: 'Practical Deep Learning: Deployment',
    source: 'fast.ai',
    description: 'Learn how to put a trained model behind a simple web app and share it.',
    url: 'https://course.fast.ai/Lessons/lesson2.html',
    techSlug: 'mlops-model-serving',
  },
  {
    id: 'cs50-learning-lecture',
    title: 'CS50 AI Lecture 4: Learning',
    source: 'Harvard CS50 AI',
    description: 'Watch the lecture on supervised and reinforcement learning, with notes and source code on the same page.',
    url: 'https://cs50.harvard.edu/ai/weeks/4/',
    techSlug: 'python-ai',
  },
];

export const ENGINEERING_BLOGS: (SourceResource & { techSlug: string })[] = [
  {
    id: 'pytorch-blog',
    title: 'PyTorch Blog',
    source: 'PyTorch Foundation',
    description: 'Engineering articles, release notes, and case studies from the PyTorch ecosystem.',
    url: 'https://pytorch.org/blog/',
    techSlug: 'pytorch-deep-learning',
  },
  {
    id: 'hugging-face-blog',
    title: 'Hugging Face Blog',
    source: 'Hugging Face',
    description: 'Technical guides, open-source releases, and project write-ups from Hugging Face and its community.',
    url: 'https://huggingface.co/blog',
    techSlug: 'llms-foundation-models',
  },
];

export const NEWS_SOURCES: (SourceResource & { techSlug: string })[] = [
  {
    id: 'google-deepmind-news',
    title: 'Google DeepMind News',
    source: 'Google DeepMind',
    description: 'Read research updates, model announcements, and milestones from the lab.',
    url: 'https://deepmind.google/blog/',
    techSlug: 'llms-foundation-models',
  },
  {
    id: 'openai-news',
    title: 'OpenAI News',
    source: 'OpenAI',
    description: 'Read the latest research, product, and company announcements from OpenAI.',
    url: 'https://openai.com/news/',
    techSlug: 'openai-anthropic-apis',
  },
];

export const EVENT_SOURCES: SourceResource[] = [
  {
    id: 'nvidia-training',
    title: 'Deep Learning Institute workshops',
    source: 'NVIDIA',
    description: 'Browse training and instructor-led workshops. The organizer lists available dates, formats, and prices.',
    url: 'https://www.nvidia.com/en-us/training/',
  },
  {
    id: 'nvidia-gtc',
    title: 'NVIDIA GTC',
    source: 'NVIDIA',
    description: 'Find conference dates, sessions, and registration on the official GTC site.',
    url: 'https://www.nvidia.com/gtc/',
  },
  {
    id: 'hugging-face-events',
    title: 'Hugging Face Events',
    source: 'Hugging Face',
    description: 'Browse community event announcements and resources from the Hugging Face Events team.',
    url: 'https://huggingface.co/Events',
  },
];

export const CAREER_SOURCES: SourceResource[] = [
  {
    id: 'microsoft-research-careers',
    title: 'Microsoft Research Careers',
    source: 'Microsoft Research',
    description: 'Find current research and engineering openings, including student opportunities, on the employer site.',
    url: 'https://www.microsoft.com/en-us/research/careers/',
  },
  {
    id: 'nvidia-careers',
    title: 'NVIDIA Careers',
    source: 'NVIDIA',
    description: 'Use NVIDIA’s job search for current roles in AI, accelerated computing, and software engineering.',
    url: 'https://www.nvidia.com/en-us/about-nvidia/careers/',
  },
  {
    id: 'google-deepmind-careers',
    title: 'Google DeepMind Careers',
    source: 'Google DeepMind',
    description: 'Explore current opportunities in AI research and engineering directly with Google DeepMind.',
    url: 'https://deepmind.google/careers/',
  },
];

export const CERTIFICATION_SOURCES: SourceResource[] = [
  {
    id: 'google-cloud-machine-learning-engineer',
    title: 'Professional Machine Learning Engineer',
    source: 'Google Cloud',
    description: 'See the exam guide, preparation materials, and registration details for Google Cloud’s machine learning credential.',
    url: 'https://cloud.google.com/learn/certification/machine-learning-engineer',
  },
  {
    id: 'nvidia-certification',
    title: 'NVIDIA Certification Programs',
    source: 'NVIDIA',
    description: 'Compare certifications in generative AI, accelerated computing, and related topics on the provider site.',
    url: 'https://www.nvidia.com/en-us/learn/certification/',
  },
];

export const REFERENCE: SourceResource[] = [
  { id: 'wikipedia-ai', title: 'Artificial intelligence', source: 'Wikipedia', description: 'An encyclopedia overview of AI’s history, methods, applications, and open questions.', url: 'https://en.wikipedia.org/wiki/Artificial_intelligence' },
  { id: 'wikipedia-ai-ethics', title: 'Ethics of artificial intelligence', source: 'Wikipedia', description: 'Explore debates about fairness, accountability, privacy, and responsible AI.', url: 'https://en.wikipedia.org/wiki/Ethics_of_artificial_intelligence' },
  { id: 'wikimedia-ai', title: 'Artificial intelligence media', source: 'Wikimedia Commons', description: 'Find diagrams and illustrations. Each media file has its own attribution and license details.', url: 'https://commons.wikimedia.org/wiki/Category:Artificial_intelligence' },
  { id: 'unesco-ai-ethics', title: 'Recommendation on the Ethics of Artificial Intelligence', source: 'UNESCO', description: 'Read UNESCO’s recommendation on human rights, fairness, transparency, and human oversight.', url: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics' },
  { id: 'nist-ai-rmf', title: 'AI Risk Management Framework', source: 'NIST', description: 'Explore practical guidance for governing, mapping, measuring, and managing AI risks.', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
  { id: 'google-ml-glossary', title: 'Machine Learning Glossary', source: 'Google for Developers', description: 'Look up terms covering model training, evaluation, generative AI, and responsible AI.', url: 'https://developers.google.com/machine-learning/glossary' },
  { id: 'google-ml-crash-course', title: 'Machine Learning Crash Course', source: 'Google for Developers', description: 'Work through interactive lessons on regression, classification, data, overfitting, and neural networks.', url: 'https://developers.google.com/machine-learning/crash-course', techSlug: 'python-ai' },
  { id: 'hugging-face-llm-course', title: 'Hugging Face LLM Course', source: 'Hugging Face', description: 'Learn how transformers and tokenizers work, then fine-tune a language model on your own dataset.', url: 'https://huggingface.co/learn/llm-course/chapter1/1', techSlug: 'llms-foundation-models' },
  { id: 'scikit-learn-mooc', title: 'Machine Learning in Python with scikit-learn', source: 'Inria', description: 'Practice building and evaluating predictive models through notebooks, quizzes, and exercises.', url: 'https://inria.github.io/scikit-learn-mooc/', techSlug: 'python-ai' },
  { id: 'pytorch-basics', title: 'PyTorch: Learn the Basics', source: 'PyTorch', description: 'Follow a workflow from datasets and tensors through model training and saving weights.', url: 'https://docs.pytorch.org/tutorials/beginner/basics/intro.html', techSlug: 'pytorch-deep-learning' },
  { id: 'mit-ocw-machine-learning', title: 'Introduction to Machine Learning', source: 'MIT OpenCourseWare', description: 'Use the course materials to study supervised learning, generalization, and reinforcement learning.', url: 'https://ocw.mit.edu/courses/6-036-introduction-to-machine-learning-fall-2020/', techSlug: 'python-ai' },
  { id: 'github-hello-world', title: 'GitHub Hello World', source: 'GitHub Docs', description: 'Create a repository, make a branch, and complete a pull request using GitHub’s walkthrough.', url: 'https://docs.github.com/en/get-started/using-github/hello-world' },
];

export const COMMUNITY_SOURCES: SourceResource[] = [
  { id: 'hf-community', title: 'Hugging Face Forums', source: 'Hugging Face', description: 'Ask questions about models, datasets, and open-source machine learning tools.', url: 'https://discuss.huggingface.co/' },
  { id: 'fastai-community', title: 'fast.ai Forums', source: 'fast.ai', description: 'Discuss course lessons, practical deep learning projects, and research with fellow learners.', url: 'https://forums.fast.ai/' },
  { id: 'pytorch-community', title: 'PyTorch Forums', source: 'PyTorch', description: 'Get help with model training, deployment, and framework usage.', url: 'https://discuss.pytorch.org/' },
];

export const CATALOG_SECTIONS = {
  books: { label: 'Ebooks', path: '/ebooks', resources: BOOKS },
  repositories: { label: 'GitHub repositories', path: '/repositories', resources: REPOSITORIES },
  projects: { label: 'Projects', path: '/articles', resources: [...PROJECTS, ...ALGOTUTOR_PROJECTS] },
  datasets: { label: 'Datasets', path: '/articles', resources: DATASETS },
  videos: { label: 'Videos', path: '/videos', resources: VIDEOS },
  blogs: { label: 'Engineering blogs', path: '/blogs', resources: ENGINEERING_BLOGS },
  news: { label: 'News sources', path: '/news', resources: NEWS_SOURCES },
  events: { label: 'Events', path: '/events', resources: EVENT_SOURCES },
  careers: { label: 'Career sites', path: '/jobs', resources: CAREER_SOURCES },
  credentials: { label: 'Certifications', path: '/certification', resources: CERTIFICATION_SOURCES },
  reference: { label: 'AI knowledge & ethics', path: '/ai-knowledge', resources: REFERENCE },
  community: { label: 'AI communities', path: '/communities', resources: COMMUNITY_SOURCES },
} satisfies Record<string, { label: string; path: string; resources: SourceResource[] }>;

export type CatalogSection = keyof typeof CATALOG_SECTIONS;
export type CatalogEntry = SourceResource & { section: CatalogSection };

export function catalogResources(section: CatalogSection, entries: CatalogEntry[], hiddenIds: string[]): SourceResource[] {
  return [
    ...entries.filter((entry) => entry.section === section),
    ...CATALOG_SECTIONS[section].resources.filter((item) => !entries.some((entry) => entry.id === item.id)),
  ].filter((item) => !hiddenIds.includes(item.id));
}
