import type { AbtiSessionState, Answer, ScoreResult } from '../../types/abti';

function createId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function createNewSession(): AbtiSessionState {
  const now = new Date().toISOString();
  return {
    sessionId: createId('session'),
    startedAt: now,
    updatedAt: now,
    currentQuestionIndex: 0,
    answers: [],
  };
}

export function upsertAnswer(answers: Answer[], answer: Answer) {
  const next = answers.filter((item) => item.questionId !== answer.questionId);
  return [...next, answer];
}

export function withUpdatedSession(
  session: AbtiSessionState,
  updates: Partial<AbtiSessionState> & { result?: ScoreResult },
): AbtiSessionState {
  return {
    ...session,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
}
