import type {
  CertificationExam, ChapterItem, EbookItem, EventItem, InterviewQuestion,
  JobItem, LearningPath, SkillChallenge, SpeakerItem, StoryItem,
} from '../types/portal';

// Catalogs should contain only verified entries ready for publication.
export const EBOOKS: EbookItem[] = [];
export const EVENTS: EventItem[] = [];
export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [];
export const JOBS: JobItem[] = [];
export const CERTIFICATIONS: CertificationExam[] = [];
export const CHALLENGES: SkillChallenge[] = [];
export const STORIES: StoryItem[] = [];
export const CHAPTERS: ChapterItem[] = [];
export const SPEAKERS: SpeakerItem[] = [];
export const LEARNING_PATHS: LearningPath[] = [];
