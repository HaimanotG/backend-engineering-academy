import type {
  AssessmentAttempt,
  LearningProgress,
  Lesson,
  Module,
  PersistedState,
  Stage,
} from "@/types/academy";
import {
  allLessonEntries,
  assessments,
  availableLessons,
  courseMilestones,
  getLessonById,
  modules,
  modulesForStage,
  stages,
} from "./content/loaders";

export function completedSet(state: PersistedState) {
  return new Set(state.completedLessons);
}

export function isLessonComplete(state: PersistedState, lessonId: string) {
  return state.completedLessons.includes(lessonId);
}

export function moduleStats(module: Module, completed: Set<string>) {
  const available = module.lessons.filter((lesson) => lesson.status === "available");
  const done = available.filter((lesson) => completed.has(lesson.id)).length;
  return {
    available: available.length,
    completed: done,
    percent: available.length === 0 ? null : (done / available.length) * 100,
    complete: available.length > 0 && done === available.length,
  };
}

export function stageStats(stage: Stage, state: PersistedState) {
  const completed = completedSet(state);
  const stageModules = modulesForStage(stage.slug);
  const total = stageModules.reduce((sum, module) => sum + module.lessons.filter((l) => l.status === "available").length, 0);
  const done = stageModules.reduce(
    (sum, module) =>
      sum + module.lessons.filter((lesson) => lesson.status === "available" && completed.has(lesson.id)).length,
    0,
  );
  return {
    stage,
    completed: done,
    available: total,
    percent: total === 0 ? null : (done / total) * 100,
  };
}

export function bestScorePercent(attempts: AssessmentAttempt[], assessmentId: string) {
  const relevant = attempts.filter((attempt) => attempt.assessmentId === assessmentId);
  if (relevant.length === 0) return null;
  return Math.max(
    ...relevant.map((attempt) => (attempt.maxScore === 0 ? 0 : (attempt.score / attempt.maxScore) * 100)),
  );
}

export function assessmentPassed(state: PersistedState, assessmentId: string) {
  return state.attempts.some((attempt) => attempt.assessmentId === assessmentId && attempt.passed);
}

export function averageAssessmentScore(state: PersistedState) {
  const scores = assessments
    .filter((assessment) => assessment.status === "available")
    .map((assessment) => bestScorePercent(state.attempts, assessment.id))
    .filter((score): score is number => score !== null);
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
}

export function currentLesson(state: PersistedState): Lesson | undefined {
  if (state.currentLessonId) {
    const lesson = getLessonById(state.currentLessonId);
    if (lesson) return lesson;
  }
  const next = availableLessons().find((entry) => !state.completedLessons.includes(entry.lesson.id));
  if (next) return getLessonById(next.lesson.id);
  const last = allLessonEntries()
    .filter((entry) => entry.lesson.status === "available")
    .at(-1);
  return last ? getLessonById(last.lesson.id) : undefined;
}

export function learningProgress(state: PersistedState): LearningProgress {
  const completed = completedSet(state);
  const available = availableLessons();
  const done = available.filter((entry) => completed.has(entry.lesson.id));
  const availableModules = modules.filter((module) => module.lessons.some((lesson) => lesson.status === "available"));
  const modulesComplete = availableModules.filter((module) => {
    const stats = moduleStats(module, completed);
    return stats.complete;
  });
  const current = currentLesson(state);
  const milestones = Object.values(state.milestones);

  return {
    lessonsCompleted: done.length,
    lessonsAvailable: available.length,
    modulesCompleted: modulesComplete.length,
    modulesAvailable: availableModules.length,
    coursePercent: available.length === 0 ? 0 : (done.length / available.length) * 100,
    currentLesson: current,
    currentStage: current?.stage,
    averageScore: averageAssessmentScore(state),
    milestonesCompleted: milestones.filter((status) => status === "complete").length,
    milestonesTotal: courseMilestones.length,
    stageProgress: stages.map((stage) => stageStats(stage, state)),
  };
}

export function continueLesson(state: PersistedState) {
  const current = currentLesson(state);
  if (!current) return undefined;
  return {
    lesson: current,
    href: `/learn/${current.stage.slug}/${current.module.slug}/${current.slug}`,
  };
}
