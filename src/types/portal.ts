export type ContentKind = 'article' | 'blog' | 'news' | 'video';

export interface AuthorProfile {
  id: string;
  name: string;
  handle: string;
  title: string;
  avatarInitials: string;
  avatarColor: string;
  isMvp: boolean;
  mvpYears?: string[];
  points: number;
  articlesCount: number;
  answersCount: number;
  location: string;
  bio: string;
}

export interface CodeBlock {
  language: string;
  filename?: string;
  code: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  codeBlock?: CodeBlock;
  bullets?: string[];
}

export interface CommentItem {
  id: string;
  authorName: string;
  authorInitials: string;
  isMvp?: boolean;
  createdAt: string;
  body: string;
  likes: number;
}

export interface PostItem {
  id: string;
  slug: string;
  kind: ContentKind;
  title: string;
  summary: string;
  technology: string;
  techSlug: string;
  tags: string[];
  authorId: string;
  publishedAt: string;
  readTime: string;
  views: number;
  likes: number;
  commentsCount: number;
  featured?: boolean;
  trending?: boolean;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  coverGradient: string;
  videoDuration?: string;
  videoUrl?: string;
  sections: ArticleSection[];
  comments: CommentItem[];
}

export interface TechnologyItem {
  slug: string;
  name: string;
  category: 'Languages & Frameworks' | 'Cloud & DevOps' | 'AI & Data' | 'Web & Mobile' | 'Architecture & Security';
  description: string;
  articleCount: number;
  followers: string;
  badgeColor: string;
  featuredTopics: string[];
}

export interface ForumReply {
  id: string;
  authorId: string;
  createdAt: string;
  body: string;
  code?: string;
  votes: number;
  isAccepted?: boolean;
}

export interface ForumThread {
  id: string;
  title: string;
  body: string;
  code?: string;
  technology: string;
  techSlug: string;
  tags: string[];
  authorId: string;
  createdAt: string;
  views: number;
  votes: number;
  status: 'Solved' | 'Open';
  replies: ForumReply[];
}

export interface EbookItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  authorName: string;
  technology: string;
  pages: number;
  publishedYear: number;
  downloads: string;
  rating: number;
  coverGradient: string;
  description: string;
  chapters: string[];
}

export interface EventItem {
  id: string;
  title: string;
  type: 'Conference' | 'Webinar' | 'Chapter Meetup' | 'Live Workshop';
  date: string;
  time: string;
  location: string;
  isOnline: boolean;
  speaker: string;
  technology: string;
  attendees: number;
  description: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  codeExample?: string;
  technology: string;
  level: 'Junior' | 'Mid-Level' | 'Senior / Architect';
  askedBy: string;
}

export interface JobItem {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  salary: string;
  experience: string;
  postedAt: string;
  stack: string[];
  featured?: boolean;
  description: string;
  requirements: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CertificationExam {
  id: string;
  title: string;
  technology: string;
  level: 'Associate' | 'Professional' | 'Architect';
  durationMinutes: number;
  passingScore: number;
  totalQuestions: number;
  enrolled: string;
  description: string;
  questions: QuizQuestion[];
}

export interface SkillChallenge {
  id: string;
  title: string;
  technology: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  participants: number;
  badgeName: string;
  xp: number;
  questions: QuizQuestion[];
}

export interface StoryItem {
  id: string;
  title: string;
  authorName: string;
  role: string;
  location: string;
  publishedAt: string;
  excerpt: string;
  fullStory: string[];
}

export interface ChapterItem {
  id: string;
  city: string;
  country: string;
  region: 'North America' | 'Europe' | 'Asia-Pacific' | 'Middle East & Africa';
  leadName: string;
  members: number;
  nextEvent: string;
  focus: string[];
}

export interface SpeakerItem {
  id: string;
  name: string;
  title: string;
  company: string;
  location: string;
  topics: string[];
  sessionsCount: number;
  bio: string;
}

export interface IdeaItem {
  id: string;
  title: string;
  description: string;
  category: 'Platform UX' | 'Content & Learning' | 'Community' | 'OpenCrow TV';
  status: 'Under Review' | 'Planned' | 'In Progress' | 'Shipped';
  votes: number;
  authorName: string;
  createdAt: string;
}

export interface PollItem {
  id: string;
  question: string;
  options: { id: string; label: string; votes: number }[];
}

export interface LearningPath {
  id: string;
  title: string;
  technology: string;
  level: string;
  modulesCount: number;
  estimatedHours: string;
  description: string;
  modules: { title: string; duration: string; summary: string; code?: string }[];
}
