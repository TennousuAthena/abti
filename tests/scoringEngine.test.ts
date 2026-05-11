import { describe, expect, it } from 'vitest';
import { calculateAbtiResult, cosineSimilarity } from '../src/features/scoring/scoringEngine';
import type { AbtiConfig, Answer } from '../src/types/abti';
import { abtiConfig } from './fixtures';

function answersByOption(optionKey: Answer['optionKey']): Answer[] {
  return abtiConfig.questions.map((question) => ({ questionId: question.id, optionKey }));
}

describe('calculateAbtiResult', () => {
  it('returns a stable primary personality for a complete answer set', () => {
    const result = calculateAbtiResult(abtiConfig, answersByOption('A'));
    expect(result.primaryPersonalityId).toBeTruthy();
    expect(result.answers).toHaveLength(20);
    expect(Object.keys(result.normalizedDimensionScores)).toHaveLength(10);
  });

  it('ignores illegal question ids and option keys without crashing', () => {
    const result = calculateAbtiResult(abtiConfig, [
      { questionId: 'missing', optionKey: 'A' },
      { questionId: abtiConfig.questions[0].id, optionKey: 'D' },
    ]);
    expect(result.primaryPersonalityId).toBeTruthy();
    expect(result.dimensionScores.empathy).toBeGreaterThan(0);
  });

  it('uses dimension similarity when top personality scores are close', () => {
    const tinyConfig: AbtiConfig = {
      ...abtiConfig,
      dimensions: [
        { id: 'technical', short: 'T', name: '技术理性', description: '技术' },
        { id: 'empathy', short: 'C', name: '共情力', description: '共情' },
      ],
      personalities: [
        {
          id: 'logic',
          code: 'ABTI-Logic',
          displayName: '逻辑人',
          sourceFile: '江平.svg',
          typeName: '理性型',
          categoryId: 'technical_exploration',
          slogan: '逻辑优先',
          summary: '逻辑优先',
          tags: [],
          keywords: [],
          strengths: [],
          growthAdvice: [],
          universityLife: [],
          majorDirections: [],
          dimensionProfile: { technical: 10, empathy: 0 },
          radar: { technical: 10, empathy: 0 },
        },
        {
          id: 'care',
          code: 'ABTI-Care',
          displayName: '共情人',
          sourceFile: '奶蛙.svg',
          typeName: '共情型',
          categoryId: 'life_healing',
          slogan: '照顾氛围',
          summary: '照顾氛围',
          tags: [],
          keywords: [],
          strengths: [],
          growthAdvice: [],
          universityLife: [],
          majorDirections: [],
          dimensionProfile: { technical: 0, empathy: 10 },
          radar: { technical: 0, empathy: 10 },
        },
      ],
      questions: [
        {
          id: 'QX',
          type: 'single_choice',
          scene: '场景',
          title: '题目',
          options: [
            {
              key: 'A',
              text: '技术',
              dimensionDelta: { technical: 5 },
              personalityDelta: { logic: 2, care: 2 },
            },
            { key: 'B', text: '共情', dimensionDelta: { empathy: 5 }, personalityDelta: { logic: 2, care: 2 } },
            { key: 'C', text: '空', dimensionDelta: {}, personalityDelta: {} },
            { key: 'D', text: '空', dimensionDelta: {}, personalityDelta: {} },
          ],
        },
      ],
      scoring: { thresholds: { clearMatchGap: 3, showSimilarTypesCount: 1 } },
    };

    expect(calculateAbtiResult(tinyConfig, [{ questionId: 'QX', optionKey: 'A' }]).primaryPersonalityId).toBe(
      'logic',
    );
  });
});

describe('cosineSimilarity', () => {
  it('returns zero for empty vectors', () => {
    expect(cosineSimilarity({}, { a: 1 })).toBe(0);
  });
});
