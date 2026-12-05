import type {
  CertificationExam, ChapterItem, InterviewQuestion,
  LearningPath, SkillChallenge, SpeakerItem, StoryItem,
} from '../types/portal';

// Catalogs should contain only verified entries ready for publication.
export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: 'prevent-data-leakage',
    question: 'How do you prevent data leakage during preprocessing?',
    answer: 'Split off the test set first. Fit preprocessing steps such as scaling, imputation, and feature selection using the training data. Put preprocessing and the model in one pipeline so cross-validation refits both inside each training fold.',
    technology: 'Machine learning',
    level: 'Junior',
    referenceUrl: 'https://scikit-learn.org/stable/common_pitfalls.html',
  },
  {
    id: 'macro-vs-weighted-f1',
    question: 'When would you choose macro F1 over weighted F1?',
    answer: 'Macro F1 gives each class equal weight, so it highlights poor performance on rare classes. Weighted F1 uses each class’s sample count as its weight. Report per-class results as well when mistakes on a minority class matter.',
    technology: 'Model evaluation',
    level: 'Mid-Level',
    referenceUrl: 'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.f1_score.html',
  },
  {
    id: 'freeze-or-fine-tune',
    question: 'How do you decide whether to freeze a pretrained model or fine-tune it?',
    answer: 'Start by training a new classifier head on the frozen model, especially when labels or compute are limited. Compare that baseline with fine-tuning on the same validation split to see whether updating the pretrained weights helps on the target task.',
    technology: 'Deep learning',
    level: 'Mid-Level',
    referenceUrl: 'https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html',
  },
];
export const CERTIFICATIONS: CertificationExam[] = [];
export const CHALLENGES: SkillChallenge[] = [
  {
    id: 'programming-fundamentals',
    title: 'Programming fundamentals',
    technology: 'JavaScript',
    difficulty: 'Easy',
    questions: [
      { question: 'Which collection is designed to keep each value at most once?', options: ['Array', 'Set', 'String'], correctIndex: 1, explanation: 'A Set keeps one copy of each distinct value.' },
      { question: 'What does a loop over every item in a list of length n usually take?', options: ['Constant time', 'Quadratic time', 'Linear time'], correctIndex: 2, explanation: 'A single pass performs work proportional to the length of the list.' },
      { question: 'Which array operation returns a new list containing only matching items?', options: ['filter', 'map', 'join'], correctIndex: 0, explanation: 'filter keeps the items for which the predicate returns a truthy value.' },
    ],
  },
  {
    id: 'sql-fundamentals',
    title: 'SQL fundamentals',
    technology: 'SQL',
    difficulty: 'Easy',
    questions: [
      { question: 'Which clause determines the order of returned rows?', options: ['WHERE', 'ORDER BY', 'GROUP BY'], correctIndex: 1, explanation: 'ORDER BY defines how the result rows are sorted.' },
      { question: 'Which join preserves every row from the left-hand table?', options: ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN'], correctIndex: 0, explanation: 'A left join preserves unmatched rows and supplies NULL for columns from the right.' },
      { question: 'Which clause filters grouped results after aggregation?', options: ['FROM', 'WHERE', 'HAVING'], correctIndex: 2, explanation: 'HAVING evaluates conditions against the grouped rows.' },
    ],
  },
  {
    id: 'model-evaluation-basics',
    title: 'Model evaluation basics',
    technology: 'Machine learning',
    difficulty: 'Easy',
    questions: [
      { question: 'Which data should you use to fit a scaler before evaluating a model?', options: ['The training split', 'The test split', 'All available rows'], correctIndex: 0, explanation: 'Fit the scaler on training data, then apply it to validation or test data. Fitting it on test data leaks information.' },
      { question: 'Which version of F1 gives every class equal weight?', options: ['Weighted F1', 'Macro F1', 'Accuracy'], correctIndex: 1, explanation: 'Macro F1 averages each class’s F1 score with equal weight.' },
      { question: 'When should you use the held-out test set?', options: ['To tune each model setting', 'To select features before training', 'For a final evaluation after choosing the model'], correctIndex: 2, explanation: 'Choose models and settings using the training and validation data. Reserve the test set for final evaluation.' },
    ],
  },
  {
    id: 'responsible-ai-basics',
    title: 'Responsible AI decisions',
    technology: 'AI ethics',
    difficulty: 'Easy',
    questions: [
      { question: 'A classifier performs worse for one relevant group. What should you do first?', options: ['Inspect data coverage, errors, and impacts for that group', 'Report only the overall average', 'Remove every record from that group'], correctIndex: 0, explanation: 'Group-specific evaluation helps identify who is affected and where data coverage or system design may need improvement.' },
      { question: 'How should a team handle an AI recommendation in a high-impact workflow?', options: ['Apply it automatically in all cases', 'Define review and escalation steps for uncertain or consequential cases', 'Hide uncertainty from the reviewer'], correctIndex: 1, explanation: 'Define when a person must review a recommendation and how to intervene or correct an error.' },
    ],
  },
];
export const STORIES: StoryItem[] = [];
export const CHAPTERS: ChapterItem[] = [];
export const SPEAKERS: SpeakerItem[] = [];
export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'machine-learning-foundations',
    title: 'Machine learning foundations',
    technology: 'Machine learning',
    source: 'Google for Developers',
    level: 'Beginner',
    description: 'Start with two lessons from Google’s Machine Learning Crash Course.',
    modules: [
      { title: 'Linear regression', summary: 'Learn how a model makes numeric predictions and how loss measures error.', url: 'https://developers.google.com/machine-learning/crash-course/linear-regression' },
      { title: 'Classification', summary: 'Explore thresholds, confusion matrices, precision, and recall.', url: 'https://developers.google.com/machine-learning/crash-course/classification' },
    ],
  },
  {
    id: 'practical-deep-learning',
    title: 'Practical deep learning',
    technology: 'Deep learning',
    source: 'fast.ai',
    level: 'Some Python experience',
    description: 'Train an image classifier and put it online using two fast.ai lessons.',
    modules: [
      { title: 'Train an image classifier', summary: 'Run the course notebook to train your first model.', url: 'https://course.fast.ai/Lessons/lesson1.html' },
      { title: 'Deploy a model', summary: 'Turn your trained model into an app that others can try.', url: 'https://course.fast.ai/Lessons/lesson2.html' },
    ],
  },
  {
    id: 'transformers-and-llms',
    title: 'Transformers and language models',
    technology: 'Natural language processing',
    source: 'Hugging Face',
    level: 'Intermediate',
    description: 'Follow the opening chapters of the Hugging Face LLM Course.',
    modules: [
      { title: 'What Transformers can do', summary: 'Explore common language tasks and run a pretrained pipeline.', url: 'https://huggingface.co/learn/llm-course/chapter1/1' },
      { title: 'Models and tokenizers', summary: 'See how tokenizers prepare inputs and how the library runs model inference.', url: 'https://huggingface.co/learn/llm-course/chapter2/1' },
      { title: 'Fine-tuning a pretrained model', summary: 'Prepare labeled data and adapt a pretrained model to a task.', url: 'https://huggingface.co/learn/llm-course/chapter3/1' },
    ],
  },
];
