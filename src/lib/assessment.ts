import type {
  Assessment,
  AssessmentAttempt,
  ExamAnswer,
  ObjectiveQuestion,
  Question,
  SelfAssessedQuestion,
} from "@/types/academy";

export function isObjectiveQuestion(question: Question): question is ObjectiveQuestion {
  return (
    question.type === "multiple-choice" ||
    question.type === "code-reading" ||
    question.type === "debugging"
  );
}

export function isSelfAssessed(question: Question): question is SelfAssessedQuestion {
  return !isObjectiveQuestion(question);
}

export function scoreObjective(question: Question, answer: ExamAnswer | undefined) {
  if (!isObjectiveQuestion(question)) return 0;
  if (!answer) return 0;
  return answer.value === question.correctOptionId ? question.points : 0;
}

export function scoreAttempt(
  assessment: Assessment,
  answers: Record<string, ExamAnswer>,
): { scores: Record<string, number>; score: number; maxScore: number; passed: boolean } {
  const scores: Record<string, number> = {};
  let score = 0;
  let maxScore = 0;

  for (const question of assessment.questions) {
    maxScore += question.points;
    const answer = answers[question.id];
    let awarded = 0;
    if (isObjectiveQuestion(question)) {
      awarded = scoreObjective(question, answer);
    } else {
      const self = answer?.selfScore ?? 0;
      awarded = Math.round((Math.max(0, Math.min(1, self)) * question.points * 100) / 100);
    }
    scores[question.id] = awarded;
    score += awarded;
  }

  const percent = maxScore === 0 ? 0 : (score / maxScore) * 100;
  return { scores, score, maxScore, passed: percent >= assessment.passScore };
}

export function buildAttempt(
  assessment: Assessment,
  answers: Record<string, ExamAnswer>,
  startedAt: string,
): AssessmentAttempt {
  const { scores, score, maxScore, passed } = scoreAttempt(assessment, answers);
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    assessmentId: assessment.id,
    startedAt,
    submittedAt: new Date().toISOString(),
    answers,
    scores,
    score,
    maxScore,
    passed,
  };
}

export function attemptPercent(attempt: AssessmentAttempt) {
  return attempt.maxScore === 0 ? 0 : Math.round((attempt.score / attempt.maxScore) * 100);
}

export function sectionScores(assessment: Assessment, attempt: AssessmentAttempt) {
  const byType = new Map<string, { earned: number; max: number }>();
  for (const question of assessment.questions) {
    const bucket = byType.get(question.type) ?? { earned: 0, max: 0 };
    bucket.earned += attempt.scores[question.id] ?? 0;
    bucket.max += question.points;
    byType.set(question.type, bucket);
  }
  return Array.from(byType.entries()).map(([type, value]) => ({ type, ...value }));
}
