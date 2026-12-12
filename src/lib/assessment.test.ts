import { describe, expect, it } from "vitest";
import type { Assessment, AssessmentAttempt, ExamAnswer, Question } from "@/types/academy";
import {
  attemptPercent,
  buildAttempt,
  isObjectiveQuestion,
  isSelfAssessed,
  scoreAttempt,
  scoreObjective,
  sectionScores,
} from "@/lib/assessment";

const objectiveQuestion: Question = {
  id: "q1",
  type: "multiple-choice",
  prompt: "Which isolation level prevents lost updates by default?",
  points: 10,
  explanation: "It does not; you need a lock or a conditional update.",
  options: [
    { id: "a", text: "READ COMMITTED" },
    { id: "b", text: "SERIALIZABLE" },
  ],
  correctOptionId: "a",
};

const selfAssessedQuestion: Question = {
  id: "q2",
  type: "short-answer",
  prompt: "Explain why a queue handler must be idempotent.",
  points: 20,
  explanation: "Because delivery is at-least-once.",
  modelAnswer: "A worker can crash after doing the work but before acknowledging it.",
  rubric: ["Mentions at-least-once delivery", "Mentions redelivery after a crash"],
};

function makeAssessment(): Assessment {
  return {
    id: "assessment-test",
    slug: "assessment-test",
    title: "Test assessment",
    stageSlug: "foundations",
    summary: "Fixture",
    description: "Fixture",
    status: "available",
    durationMinutes: 30,
    passScore: 70,
    questions: [objectiveQuestion, selfAssessedQuestion],
  };
}

describe("question classification", () => {
  it("identifies objective question types", () => {
    expect(isObjectiveQuestion(objectiveQuestion)).toBe(true);
    expect(isObjectiveQuestion(selfAssessedQuestion)).toBe(false);
  });

  it("identifies self-assessed questions", () => {
    expect(isSelfAssessed(selfAssessedQuestion)).toBe(true);
    expect(isSelfAssessed(objectiveQuestion)).toBe(false);
  });
});

describe("scoreObjective", () => {
  it("awards points for the correct option", () => {
    expect(scoreObjective(objectiveQuestion, { value: "a" })).toBe(10);
  });

  it("awards nothing for a wrong or missing answer", () => {
    expect(scoreObjective(objectiveQuestion, { value: "b" })).toBe(0);
    expect(scoreObjective(objectiveQuestion, undefined)).toBe(0);
  });

  it("returns zero for self-assessed questions", () => {
    expect(scoreObjective(selfAssessedQuestion, { value: "anything" })).toBe(0);
  });
});

describe("scoreAttempt", () => {
  it("combines objective and self-assessed scores", () => {
    const answers: Record<string, ExamAnswer> = {
      q1: { value: "a" },
      q2: { value: "because queues retry", selfScore: 0.5 },
    };

    const result = scoreAttempt(makeAssessment(), answers);

    expect(result.score).toBe(20);
    expect(result.maxScore).toBe(30);
    expect(result.passed).toBe(false);
    expect(result.scores.q1).toBe(10);
    expect(result.scores.q2).toBe(10);
  });

  it("passes at or above the threshold", () => {
    const answers: Record<string, ExamAnswer> = {
      q1: { value: "a" },
      q2: { value: "full", selfScore: 1 },
    };

    const result = scoreAttempt(makeAssessment(), answers);

    expect(result.score).toBe(30);
    expect(result.passed).toBe(true);
  });

  it("clamps self scores to the 0–1 range", () => {
    const answers: Record<string, ExamAnswer> = {
      q1: { value: "b" },
      q2: { value: "over", selfScore: 5 },
    };

    const result = scoreAttempt(makeAssessment(), answers);
    expect(result.scores.q2).toBe(20);
  });
});

describe("buildAttempt", () => {
  it("creates a submitted attempt with a generated id", () => {
    const attempt = buildAttempt(makeAssessment(), { q1: { value: "a" } }, "2026-01-01T10:00:00Z");

    expect(attempt.id).toBeTruthy();
    expect(attempt.assessmentId).toBe("assessment-test");
    expect(attempt.startedAt).toBe("2026-01-01T10:00:00Z");
    expect(attempt.submittedAt).toBeTruthy();
    expect(attempt.score).toBe(10);
    expect(attempt.maxScore).toBe(30);
    expect(attempt.passed).toBe(false);
  });
});

describe("attemptPercent", () => {
  it("rounds the percentage", () => {
    const attempt = { score: 2, maxScore: 3 } as AssessmentAttempt;
    expect(attemptPercent(attempt)).toBe(67);
  });

  it("returns zero when there is no maximum", () => {
    expect(attemptPercent({ score: 0, maxScore: 0 } as AssessmentAttempt)).toBe(0);
  });
});

describe("sectionScores", () => {
  it("groups earned and maximum points by question type", () => {
    const attempt = buildAttempt(
      makeAssessment(),
      { q1: { value: "a" }, q2: { value: "x", selfScore: 0.5 } },
      "2026-01-01T10:00:00Z",
    );

    const sections = sectionScores(makeAssessment(), attempt);
    const multipleChoice = sections.find((section) => section.type === "multiple-choice");
    const shortAnswer = sections.find((section) => section.type === "short-answer");

    expect(multipleChoice).toEqual({ type: "multiple-choice", earned: 10, max: 10 });
    expect(shortAnswer).toEqual({ type: "short-answer", earned: 10, max: 20 });
  });
});
