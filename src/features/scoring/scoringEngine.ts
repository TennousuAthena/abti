import type { AbtiConfig, Answer, DimensionKey, Personality, PersonalityId, ScoreResult } from '../../types/abti';

function createId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function emptyDimensionScores(config: AbtiConfig): Record<DimensionKey, number> {
  return Object.fromEntries(config.dimensions.map((dimension) => [dimension.id, 0]));
}

function emptyPersonalityScores(config: AbtiConfig): Record<PersonalityId, number> {
  return Object.fromEntries(config.personalities.map((personality) => [personality.id, 0]));
}

export function cosineSimilarity(a: Record<string, number>, b: Record<string, number>) {
  let dot = 0;
  let aMagnitude = 0;
  let bMagnitude = 0;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);

  for (const key of keys) {
    const av = a[key] ?? 0;
    const bv = b[key] ?? 0;
    dot += av * bv;
    aMagnitude += av * av;
    bMagnitude += bv * bv;
  }

  if (!aMagnitude || !bMagnitude) {
    return 0;
  }

  return dot / (Math.sqrt(aMagnitude) * Math.sqrt(bMagnitude));
}

export function normalizeDimensionScores(
  scores: Record<DimensionKey, number>,
  dimensions: AbtiConfig['dimensions'],
) {
  const values = Object.values(scores);
  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values);
  const span = max - min || 1;

  return Object.fromEntries(
    dimensions.map((dimension) => {
      const raw = scores[dimension.id] ?? 0;
      return [dimension.id, Number((((raw - min) / span) * 10).toFixed(1))];
    }),
  );
}

function findOption(config: AbtiConfig, answer: Answer) {
  const question = config.questions.find((item) => item.id === answer.questionId);
  return question?.options.find((option) => option.key === answer.optionKey);
}

function rankPersonalities(scores: Record<PersonalityId, number>) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1]);
}

function pickPrimaryBySimilarity(
  candidates: Personality[],
  dimensionScores: Record<DimensionKey, number>,
) {
  return candidates
    .map((personality) => ({
      id: personality.id,
      similarity: cosineSimilarity(dimensionScores, personality.dimensionProfile),
    }))
    .sort((a, b) => b.similarity - a.similarity)[0]?.id;
}

export function calculateAbtiResult(config: AbtiConfig, answers: Answer[]): ScoreResult {
  const dimensionScores = emptyDimensionScores(config);
  const personalityScores = emptyPersonalityScores(config);

  for (const answer of answers) {
    const option = findOption(config, answer);
    if (!option) {
      continue;
    }

    for (const [key, value] of Object.entries(option.dimensionDelta)) {
      dimensionScores[key] = (dimensionScores[key] ?? 0) + (value ?? 0);
    }

    for (const [key, value] of Object.entries(option.personalityDelta)) {
      personalityScores[key] = (personalityScores[key] ?? 0) + (value ?? 0);
    }
  }

  const ranked = rankPersonalities(personalityScores);
  const [first, second] = ranked;
  const clearMatchGap = config.scoring.thresholds?.clearMatchGap ?? 3;
  const similarCount = config.scoring.thresholds?.showSimilarTypesCount ?? 3;
  let primaryPersonalityId = first?.[0] ?? config.personalities[0]?.id ?? '';

  if (first && second && first[1] - second[1] < clearMatchGap) {
    const candidateIds = ranked.slice(0, Math.max(3, similarCount)).map(([id]) => id);
    const candidates = candidateIds
      .map((id) => config.personalities.find((personality) => personality.id === id))
      .filter((personality): personality is Personality => Boolean(personality));
    primaryPersonalityId = pickPrimaryBySimilarity(candidates, dimensionScores) ?? primaryPersonalityId;
  }

  return {
    id: createId('result'),
    primaryPersonalityId,
    similarPersonalityIds: ranked
      .map(([id]) => id)
      .filter((id) => id !== primaryPersonalityId)
      .slice(0, similarCount),
    dimensionScores,
    normalizedDimensionScores: normalizeDimensionScores(dimensionScores, config.dimensions),
    personalityScores,
    answers,
    createdAt: new Date().toISOString(),
  };
}
