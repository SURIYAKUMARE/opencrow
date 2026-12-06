import amazonCoding from './amazon-lesson-one.json';
import companyCoding from './company-coding-practice.json';
import type { QuizQuestion } from '../types/portal';

export const COMPANIES = [
  { id: 'microsoft', name: 'Microsoft' },
  { id: 'amazon', name: 'Amazon' },
  { id: 'tcs', name: 'TCS' },
] as const;

export type CompanyId = typeof COMPANIES[number]['id'];
export type CompanyQuestion = {
  id: string;
  company: CompanyId;
  type: 'code' | 'quiz' | 'sql';
  title: string;
  topic: string;
  difficulty: string;
  lesson?: 'lesson-1';
};

export const COMPANY_PREP_ROOT = '/interview-questions';
export const AMAZON_LESSON_ONE = amazonCoding;
export const COMPANY_CODING_EXERCISES = [...amazonCoding, ...companyCoding.microsoft, ...companyCoding.tcs];

export const COMPANY_MCQS: Record<string, QuizQuestion> = {
  'microsoft-cache-membership': {
    question: 'A service checks whether a customer ID belongs to a cache of 10,000 IDs. Order does not matter. Which collection best supports frequent membership checks?',
    options: ['An unsorted array', 'A hash set', 'A stack', 'A queue'],
    correctIndex: 1,
    explanation: 'A hash set tests membership in expected constant time. An unsorted array needs a scan, and stacks and queues optimize removal by order.',
  },
  'amazon-package-queue': {
    question: 'A depot processes packages in arrival order. A, B, and C arrive in that order. One is processed and D arrives. Which package is next?',
    options: ['A', 'C', 'D', 'B'],
    correctIndex: 3,
    explanation: 'A first-in, first-out queue removes A first and puts D behind C. B is at the front.',
  },
  'tcs-double-loop': {
    question: 'A program compares every pair of different rows exactly once in a list of n rows. How does the number of comparisons grow?',
    options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'],
    correctIndex: 0,
    explanation: 'There are n(n − 1)/2 unordered pairs. The quadratic term determines the growth rate.',
  },
};

export const COMPANY_QUESTIONS: CompanyQuestion[] = [
  ...AMAZON_LESSON_ONE.map(({ id, title, topic, difficulty }): CompanyQuestion => ({
    id, title, topic, difficulty, company: 'amazon', type: 'code', lesson: 'lesson-1',
  })),
  ...(['microsoft', 'tcs'] as const).flatMap((company) =>
    companyCoding[company].map(({ id, title, topic, difficulty }): CompanyQuestion => ({
      id, title, topic, difficulty, company, type: 'code',
    }))),
  { company: 'microsoft', type: 'quiz', id: 'microsoft-cache-membership', title: 'Choose a cache membership structure', topic: 'Hash maps', difficulty: 'Easy' },
  { company: 'microsoft', type: 'sql', id: 'microsoft-course-best', title: 'Find each course’s highest score', topic: 'Aggregation', difficulty: 'Medium' },
  { company: 'amazon', type: 'quiz', id: 'amazon-package-queue', title: 'Trace a package queue', topic: 'Queues', difficulty: 'Easy' },
  { company: 'amazon', type: 'sql', id: 'amazon-repeat-attempts', title: 'Find courses with repeat attempts', topic: 'Aggregation', difficulty: 'Medium' },
  { company: 'tcs', type: 'quiz', id: 'tcs-double-loop', title: 'Estimate pairwise comparison cost', topic: 'Complexity', difficulty: 'Easy' },
  { company: 'tcs', type: 'sql', id: 'tcs-score-range', title: 'Find attempts in a score range', topic: 'Filtering', difficulty: 'Easy' },
];

export function companyQuestionPath(question: CompanyQuestion) {
  const companyPath = COMPANY_PREP_ROOT + '/' + question.company;
  return (question.lesson ? companyPath + '/' + question.lesson : companyPath) + '/question/' + question.id;
}
