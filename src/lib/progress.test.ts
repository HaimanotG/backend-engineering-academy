import { describe, expect, it } from "vitest";
import type {
  AssessmentAttempt,
  LessonSummary,
  Module,
  PersistedState,
  Stage,
} from "@/types/academy";
import {
  assessmentPassed,
  averageAssessmentScore,
  bestScorePercent,
  learningProgress,
  moduleStats,
  stageStats,
} from "@/lib/progress";
import { availableLessons, modules, stages } from "@/lib/content/loaders";

function makeState(overrides: Partial<PersistedState> = {}): PersistedState {
  return {
    version: 1,
    theme: "system",
    sidebarCollapsed: false,
    completedLessons: [],
    attempts: [],
    bookmarks: [],
    notes: [],
    reading: {},
    milestones: {},
    adrs: [],
    labSubmissions: {},
    activity: [],
    recentSearches: [],
    ...overrides,
  };
}

function makeModule(lessons: Array<Pick<LessonSummary, "id" | "status">>): Module {
  return { lessons } as unknown as Module;
}

function attempt(partial: Partial<AssessmentAttempt>): AssessmentAttempt {
  return {
    id: "attempt",
    assessmentId: "stage-1-assessment",
    startedAt: "2026-01-01T10:00:00Z",
    submittedAt: "2026-01-01T10:30:00Z",
    answers: {},
    scores: {},
    score: 0,
    maxScore: 0,
    passed: false,
    ...partial,
  };
}

describe("moduleStats", () => {
  it("ignores outline lessons when counting", () => {
    const module = makeModule([
      { id: "l1", status: "available" },
      { id: "l2", status: "outline" },
    ]);

    const stats = moduleStats(module, new Set());

    expect(stats.available).toBe(1);
    expect(stats.completed).toBe(0);
    expect(stats.percent).toBe(0);
    expect(stats.complete).toBe(false);
  });

  it("reports completion when every available lesson is done", () => {
    const module = makeModule([
      { id: "l1", status: "available" },
      { id: "l2", status: "available" },
      { id: "l3", status: "outline" },
    ]);

    const stats = moduleStats(module, new Set(["l1", "l2"]));

    expect(stats.completed).toBe(2);
    expect(stats.percent).toBe(100);
    expect(stats.complete).toBe(true);
  });

  it("returns a null percentage when nothing is available", () => {
    const stats = moduleStats(makeModule([{ id: "l1", status: "outline" }]), new Set());

    expect(stats.available).toBe(0);
    expect(stats.percent).toBeNull();
    expect(stats.complete).toBe(false);
  });
});

describe("stageStats", () => {
  it("counts available lessons across the stage", () => {
    const stage = stages.find((item) => item.slug === "foundations") as Stage;
    const expected = modules
      .filter((module) => module.stageSlug === stage.slug)
      .flatMap((module) => module.lessons)
      .filter((lesson) => lesson.status === "available");

    const stats = stageStats(stage, makeState());

    expect(stats.available).toBe(expected.length);
    expect(stats.completed).toBe(0);
    expect(stats.percent).toBe(0);
  });

  it("reaches one hundred percent when the stage is finished", () => {
    const stage = stages.find((item) => item.slug === "foundations") as Stage;
    const completed = availableLessons()
      .filter((entry) => entry.module.stageSlug === stage.slug)
      .map((entry) => entry.lesson.id);

    const stats = stageStats(stage, makeState({ completedLessons: completed }));

    expect(stats.completed).toBe(stats.available);
    expect(stats.percent).toBe(100);
  });
});

describe("bestScorePercent", () => {
  it("returns null when there are no attempts", () => {
    expect(bestScorePercent([], "stage-1-assessment")).toBeNull();
  });

  it("returns the best attempt as a percentage", () => {
    const attempts = [
      attempt({ id: "a1", score: 10, maxScore: 20 }),
      attempt({ id: "a2", score: 18, maxScore: 20 }),
      attempt({ id: "a3", assessmentId: "other", score: 20, maxScore: 20 }),
    ];

    expect(bestScorePercent(attempts, "stage-1-assessment")).toBe(90);
  });

  it("avoids dividing by zero", () => {
    expect(bestScorePercent([attempt({ score: 0, maxScore: 0 })], "stage-1-assessment")).toBe(0);
  });
});

describe("assessmentPassed", () => {
  it("is true when any attempt passed", () => {
    const state = makeState({
      attempts: [
        attempt({ id: "a1", passed: false }),
        attempt({ id: "a2", passed: true }),
      ],
    });

    expect(assessmentPassed(state, "stage-1-assessment")).toBe(true);
  });

  it("is false when no attempt passed", () => {
    const state = makeState({ attempts: [attempt({ passed: false })] });
    expect(assessmentPassed(state, "stage-1-assessment")).toBe(false);
  });
});

describe("averageAssessmentScore", () => {
  it("averages the best score for each available assessment", () => {
    const availableIds = new Set(
      // The only authored assessment in the fixture content.
      ["stage-1-assessment"],
    );
    const state = makeState({
      attempts: [attempt({ score: 18, maxScore: 20 })],
    });

    const average = averageAssessmentScore(state);

    if (availableIds.size > 0) {
      expect(average).toBe(90);
    }
  });

  it("returns null when nothing has been attempted", () => {
    expect(averageAssessmentScore(makeState())).toBeNull();
  });
});

describe("learningProgress", () => {
  it("reports zero progress for a fresh learner", () => {
    const progress = learningProgress(makeState());

    expect(progress.lessonsCompleted).toBe(0);
    expect(progress.coursePercent).toBe(0);
    expect(progress.lessonsAvailable).toBeGreaterThan(0);
    expect(progress.stageProgress).toHaveLength(stages.length);
  });

  it("reports completion when every available lesson is done", () => {
    const completed = availableLessons().map((entry) => entry.lesson.id);
    const progress = learningProgress(makeState({ completedLessons: completed }));

    expect(progress.lessonsCompleted).toBe(progress.lessonsAvailable);
    expect(progress.coursePercent).toBe(100);
  });

  it("counts completed milestones", () => {
    const progress = learningProgress(
      makeState({ milestones: { "project-bootstrap": "complete" } }),
    );

    expect(progress.milestonesCompleted).toBe(1);
    expect(progress.milestonesTotal).toBeGreaterThan(0);
  });
});
