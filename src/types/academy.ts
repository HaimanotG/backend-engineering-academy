import type { ComponentType } from "react";

/* ---------------------------------- Course --------------------------------- */

export type ContentStatus = "available" | "outline" | "planned";
export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Course {
  title: string;
  subtitle: string;
  description: string;
  projectName: string;
  projectTagline: string;
  stages: Stage[];
  totalEstimatedHours: number;
}

export interface Stage {
  number: number;
  slug: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  outcomes: string[];
  estimatedWeeks: number;
  moduleSlugs: string[];
}

export interface ModuleFile {
  code: string;
  number: number;
  stageSlug: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  level: Difficulty;
  estimatedHours: number;
  status: ContentStatus;
  prerequisites: string[];
  requiredAssessmentId?: string;
  objectives: string[];
  topics: string[];
  lessons: LessonSummary[];
  labIds: string[];
  assessmentId?: string;
  milestoneIds: string[];
}

export interface Module extends ModuleFile {
  stage: Stage;
}

export interface LessonSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  durationMinutes: number;
  status: "available" | "outline";
  type: "lesson" | "lab";
  objectives: string[];
  topics?: string[];
  relatedConcepts?: string[];
  references?: ReferenceLink[];
  file?: string;
}

export interface Lesson extends LessonSummary {
  module: Module;
  stage: Stage;
  body?: ComponentType<Record<string, unknown>>;
  sections: LessonSection[];
  prev?: LessonPointer;
  next?: LessonPointer;
}

export interface SearchDocument {
  id: string;
  type: "lesson" | "module" | "lab" | "reference" | "glossary" | "cheatsheet";
  title: string;
  summary: string;
  body: string;
  url: string;
  stage?: string;
  tags?: string[];
}

export interface LessonPointer {
  title: string;
  href: string;
  moduleTitle: string;
}

export interface LessonSection {
  id: string;
  title: string;
  kind:
    | "introduction"
    | "objectives"
    | "problem"
    | "concepts"
    | "internals"
    | "laravel"
    | "comparison"
    | "implementation"
    | "code"
    | "tradeoffs"
    | "mistakes"
    | "testing"
    | "challenge"
    | "knowledge-check"
    | "summary"
    | "references";
}

export interface ReferenceLink {
  label: string;
  url: string;
}

/* ----------------------------------- Labs ---------------------------------- */

export interface PracticalLab {
  id: string;
  order: number;
  slug: string;
  title: string;
  summary: string;
  stageSlug: string;
  moduleSlugs: string[];
  difficulty: Difficulty;
  estimatedMinutes: number;
  skills: string[];
  status: ContentStatus;
  file: string;
}

/* ------------------------------- Assessments ------------------------------- */

export type QuestionType =
  | "multiple-choice"
  | "short-answer"
  | "code-reading"
  | "debugging"
  | "architecture"
  | "practical";

export interface QuestionOption {
  id: string;
  text: string;
  rationale?: string;
}

interface QuestionBase {
  id: string;
  type: QuestionType;
  prompt: string;
  points: number;
  explanation: string;
  code?: string;
  language?: string;
}

export interface ObjectiveQuestion extends QuestionBase {
  type: "multiple-choice" | "code-reading" | "debugging";
  options: QuestionOption[];
  correctOptionId: string;
}

export interface SelfAssessedQuestion extends QuestionBase {
  type: "short-answer" | "architecture" | "practical";
  modelAnswer: string;
  rubric: string[];
  options?: QuestionOption[];
}

export type Question = ObjectiveQuestion | SelfAssessedQuestion;

export interface Assessment {
  id: string;
  slug: string;
  title: string;
  stageSlug: string;
  summary: string;
  description: string;
  status: ContentStatus;
  durationMinutes: number;
  passScore: number;
  questions: Question[];
  blueprint?: string[];
}

export interface ExamAnswer {
  value: string;
  selfScore?: number;
}

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  startedAt: string;
  submittedAt: string;
  answers: Record<string, ExamAnswer>;
  scores: Record<string, number>;
  score: number;
  maxScore: number;
  passed: boolean;
}

/* --------------------------------- Project --------------------------------- */

export type MilestoneStatus = "not-started" | "in-progress" | "complete";

export interface ProjectMilestone {
  id: string;
  order: number;
  title: string;
  summary: string;
  description: string;
  stageSlug: string;
  moduleSlugs: string[];
  acceptanceCriteria: string[];
  deliverables: string[];
}

export interface ADRStatus {
  value: "proposed" | "accepted" | "superseded" | "rejected";
}

export interface ADR {
  id: string;
  title: string;
  status: "proposed" | "accepted" | "superseded" | "rejected";
  date: string;
  context: string;
  decision: string;
  consequences: string;
  alternatives: string;
}

export interface ADRTemplate {
  id: string;
  title: string;
  question: string;
  contextHint: string;
  decisionHint: string;
  consequencesHint: string;
  alternativesHint: string;
}

export interface ProjectArchitectureLayer {
  name: string;
  description: string;
  components: string[];
}

/* -------------------------------- Reference -------------------------------- */

export interface Handbook {
  id: string;
  slug: string;
  title: string;
  description: string;
  order: number;
}

export interface ReferenceEntry {
  id: string;
  handbookSlug: string;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  order: number;
  readingMinutes: number;
}

export interface CheatSheet {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  order: number;
  file: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  category: "PHP" | "Laravel" | "Database" | "Architecture" | "Operations";
  related?: string[];
}

/* ------------------------------ Personal data ------------------------------ */

export interface Bookmark {
  id: string;
  refType: "lesson" | "lab" | "reference" | "cheatsheet";
  refId: string;
  title: string;
  subtitle?: string;
  url: string;
  createdAt: string;
}

export interface Note {
  id: string;
  lessonId: string;
  lessonTitle: string;
  lessonUrl: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityKind =
  | "lesson-completed"
  | "lesson-reopened"
  | "bookmark-added"
  | "note-saved"
  | "assessment-passed"
  | "assessment-attempted"
  | "milestone-updated"
  | "adr-saved"
  | "lab-updated";

export interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  label: string;
  href?: string;
  at: string;
}

export type LabSubmissionStatus = "not-started" | "in-progress" | "submitted" | "reviewed";

export interface LabSubmission {
  status: LabSubmissionStatus;
  repoUrl?: string;
  notes?: string;
  updatedAt: string;
}

export type ThemePreference = "light" | "dark" | "system";

export interface PersistedState {
  version: number;
  theme: ThemePreference;
  sidebarCollapsed: boolean;
  completedLessons: string[];
  attempts: AssessmentAttempt[];
  bookmarks: Bookmark[];
  notes: Note[];
  currentLessonId?: string;
  reading: Record<string, number>;
  milestones: Record<string, MilestoneStatus>;
  adrs: ADR[];
  labSubmissions: Record<string, LabSubmission>;
  activity: ActivityEvent[];
  recentSearches: string[];
}

export interface LearningProgress {
  lessonsCompleted: number;
  lessonsAvailable: number;
  modulesCompleted: number;
  modulesAvailable: number;
  coursePercent: number;
  currentLesson?: Lesson;
  currentStage?: Stage;
  averageScore: number | null;
  milestonesCompleted: number;
  milestonesTotal: number;
  stageProgress: Array<{
    stage: Stage;
    completed: number;
    available: number;
    percent: number | null;
  }>;
}
