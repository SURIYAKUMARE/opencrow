import { CHALLENGES, INTERVIEW_QUESTIONS, LEARNING_PATHS } from './community';
import { ALGOTUTOR_NOTES } from './algotutor';
import { CODING_EXERCISES, SQL_EXERCISES, STUDY_NOTES } from './practice';
import { COMPANIES, COMPANY_PREP_ROOT, COMPANY_QUESTIONS, companyQuestionPath } from './company-prep';
import { PRACTICE_MODES } from './practice-activity';
import { CATALOG_SECTIONS, catalogResources } from './library';
import type { CatalogEntry, CatalogSection } from './library';
import type { CommunityEvent } from '../types/community-event';
import type { Hackathon } from '../types/hackathon';
import { TECHNOLOGIES } from './content';
import { TECHNOLOGY_GUIDES } from './technology-guides';
import type { ForumThread, PostItem } from '../types/portal';

export const SEARCH_GROUPS = {
  pages: 'Pages',
  resources: 'Resources',
  technologies: 'Technologies',
  discussions: 'Discussions',
  events: 'Events',
  ebooks: 'Ebooks',
  jobs: 'Jobs',
  interview: 'Interview questions',
  learning: 'Learning tracks',
  practice: 'Practice',
  notes: 'Study notes',
} as const;

export type SearchGroup = keyof typeof SEARCH_GROUPS;
export type SearchResult = {
  id: string;
  group: SearchGroup;
  title: string;
  detail: string;
  to: string;
  keywords?: string[];
};

export const SEARCH_SHORTCUTS: SearchResult[] = [
  { id: 'practice-coding', group: 'pages', title: 'Coding practice', detail: 'Write and test coding solutions', to: '/practice/coding' },
  { id: 'practice-mcq', group: 'pages', title: 'MCQ practice', detail: 'Take quizzes by topic', to: '/challenges' },
  { id: 'practice-sql', group: 'pages', title: 'SQL practice', detail: 'Write queries against a practice database', to: '/practice/sql' },
  { id: 'company-prep', group: 'pages', title: 'Company Preparation', detail: 'Browse technical interview practice tracks', to: COMPANY_PREP_ROOT },
  { id: 'hackathons', group: 'pages', title: 'Hackathons', detail: 'Find programs and view submissions', to: '/hackathons' },
  { id: 'notes', group: 'pages', title: 'Study notes', detail: 'OpenCrow notes and AlgoTutor PDFs', to: '/notes' },
  { id: 'practice-activity', group: 'pages', title: 'Practice activity', detail: 'Review your recent results', to: '/practice/activity' },
  { id: 'technologies', group: 'pages', title: 'Technology directory', detail: 'Models, frameworks, and engineering topics', to: '/technologies' },
  { id: 'projects', group: 'pages', title: 'AI projects', detail: 'Published projects and technical guides', to: '/articles' },
  { id: 'ebooks', group: 'pages', title: 'AI ebooks', detail: 'Read textbooks from the official sites', to: '/ebooks' },
  { id: 'repositories', group: 'pages', title: 'GitHub repositories', detail: 'Browse source code, examples, and project-based courses', to: '/repositories' },
  { id: 'ai-knowledge', group: 'pages', title: 'AI knowledge & ethics', detail: 'AI concepts, responsible AI, and Wikimedia references', to: '/ai-knowledge' },
  { id: 'discussions', group: 'pages', title: 'Discussions', detail: 'Questions and answers from the community', to: '/forums' },
  { id: 'learning', group: 'pages', title: 'Learning tracks', detail: 'Guided AI learning', to: '/learn' },
  { id: 'events', group: 'pages', title: 'Workshops & events', detail: 'The OpenCrow calendar', to: '/events' },
  { id: 'ideas', group: 'pages', title: 'Project ideas', detail: 'Community suggestions', to: '/ideas' },
  { id: 'resources', group: 'pages', title: 'All resources', detail: 'Find every section in OpenCrow', to: '/sitemap' },
  { id: 'saved', group: 'pages', title: 'Saved resources', detail: 'Find your bookmarks', to: '/saved', keywords: ['favorites'] },
  { id: 'my-certificates', group: 'pages', title: 'My Certificates', detail: 'Download and share your verified certificates', to: '/my-certificates', keywords: ['credentials', 'completion', 'participation'] },
  { id: 'technology-roadmaps', group: 'pages', title: 'Technology roadmaps', detail: 'Add an ordered sequence of technology hubs to your learning path', to: '/technologies/roadmaps', keywords: ['guided learning', 'study plan'] },
  { id: 'profile', group: 'pages', title: 'Edit profile', detail: 'Update your details or account password', to: '/profile', keywords: ['account settings'] },
  { id: 'resume', group: 'pages', title: 'Resume builder', detail: 'Draft and download a resume', to: '/resume', keywords: ['career', 'CV'] },
];

const CATALOG: SearchResult[] = [
  ...SEARCH_SHORTCUTS,
  ...COMPANIES.map(({ id, name }): SearchResult => ({
    id: 'track-' + id, group: 'interview', title: name + ' interview practice',
    detail: 'Company Preparation track', to: COMPANY_PREP_ROOT + '/' + id,
  })),
  { id: 'amazon-lesson-one', group: 'interview', title: 'Amazon Lesson 1', detail: 'Original coding practice problems',
    to: COMPANY_PREP_ROOT + '/amazon/lesson-1' },
  ...COMPANY_QUESTIONS.map((item): SearchResult => ({
    id: 'company-' + item.id, group: 'interview', title: item.title,
    detail: COMPANIES.find(({ id }) => id === item.company)?.name + ' · ' + PRACTICE_MODES[item.type] + ' · ' + item.topic,
    to: companyQuestionPath(item), keywords: [item.difficulty, ...(item.lesson ? ['Lesson 1'] : [])],
  })),
  ...CHALLENGES.map((item): SearchResult => ({
    id: 'quiz-' + item.id, group: 'practice', title: item.title, detail: item.technology + ' quiz',
    to: '/challenges#' + item.id, keywords: ['MCQ', item.difficulty],
  })),
  ...CODING_EXERCISES.map((item): SearchResult => ({
    id: 'code-' + item.id, group: 'practice', title: item.title, detail: item.topic + ' · Coding',
    to: '/practice/coding?exercise=' + item.id, keywords: [item.prompt],
  })),
  ...SQL_EXERCISES.map((item): SearchResult => ({
    id: 'sql-' + item.id, group: 'practice', title: item.title, detail: item.topic + ' · SQL',
    to: '/practice/sql?exercise=' + item.id, keywords: [item.prompt],
  })),
  ...[...STUDY_NOTES, ...ALGOTUTOR_NOTES].map((item): SearchResult => ({
    id: item.subject + ':' + item.title, group: 'notes', title: item.title, detail: item.subject,
    to: '/notes?q=' + encodeURIComponent(item.title),
    keywords: 'points' in item ? item.points : ['AlgoTutor', 'PDF'],
  })),
  ...TECHNOLOGIES.map((item): SearchResult => ({
    id: item.slug, group: 'technologies', title: item.name, detail: item.description,
    to: '/technologies/' + item.slug, keywords: [item.category, ...item.featuredTopics, TECHNOLOGY_GUIDES[item.slug].useCase,
      ...(TECHNOLOGY_GUIDES[item.slug].keywords ?? [])],
  })),
  ...INTERVIEW_QUESTIONS.map((item): SearchResult => ({
    id: item.id, group: 'interview', title: item.question, detail: item.technology,
    to: '/interview-questions/ai', keywords: [item.level, item.answer],
  })),
  ...LEARNING_PATHS.map((item): SearchResult => ({
    id: item.id, group: 'learning', title: item.title, detail: item.description, to: '/learn?track=' + item.id,
    keywords: [item.technology, item.level, item.source],
  })),
];

const SECTION_GROUPS: Partial<Record<CatalogSection, SearchGroup>> = { books: 'ebooks', events: 'events', careers: 'jobs' };

export function findResults(query: string, posts: PostItem[], threads: ForumThread[], catalog: CatalogEntry[], hiddenIds: string[],
  communityEvents: CommunityEvent[], hackathons: Hackathon[]) {
  const phrase = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!phrase) return [];
  const terms = phrase.split(' ');
  const entries: SearchResult[] = [
    ...CATALOG,
    ...communityEvents.filter((event) => event.published).map((event): SearchResult => ({
      id: event.id, group: 'events', title: event.title, detail: event.description,
      to: '/events#' + event.id, keywords: [event.kind, event.organizer, event.location],
    })),
    ...hackathons.filter((event) => event.published).map((event): SearchResult => ({
      id: event.id, group: 'events', title: event.title, detail: event.description,
      to: '/hackathons/' + event.id, keywords: ['hackathon', event.format],
    })),
    ...(Object.keys(CATALOG_SECTIONS) as CatalogSection[]).flatMap((section) => {
      const { path, label } = CATALOG_SECTIONS[section];
      return catalogResources(section, catalog, hiddenIds).map((item): SearchResult => ({
        id: item.id, group: SECTION_GROUPS[section] ?? 'resources', title: item.title, detail: item.description,
        to: path + '#' + item.id, keywords: [item.source, label, section],
      }));
    }),
    ...posts.map((post): SearchResult => ({
      id: post.id, group: 'resources', title: post.title, detail: post.summary,
      to: '/article/' + post.slug, keywords: [post.technology, post.kind, ...post.tags],
    })),
    ...threads.map((thread): SearchResult => ({
      id: thread.id, group: 'discussions', title: thread.title, detail: thread.body,
      to: '/forums/' + thread.id, keywords: [thread.technology, ...thread.tags],
    })),
  ];

  return entries.flatMap((entry) => {
    const title = entry.title.toLowerCase();
    const text = [entry.title, entry.detail, ...(entry.keywords ?? [])].join(' ').toLowerCase();
    if (!terms.every((term) => text.includes(term))) return [];
    const relevance = title === phrase ? 4 : title.startsWith(phrase) ? 3 :
      title.includes(phrase) ? 2 : terms.every((term) => title.includes(term)) ? 1 : 0;
    return [{ entry, relevance }];
  }).sort((a, b) => b.relevance - a.relevance).map(({ entry }) => entry);
}
