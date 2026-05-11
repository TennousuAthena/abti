import { describe, expect, it } from 'vitest';
import { abtiConfigSchema } from '../src/features/abti-config/configSchema';
import { abtiConfig } from './fixtures';

describe('abtiConfigSchema', () => {
  it('validates the bundled frontend config', () => {
    const parsed = abtiConfigSchema.parse(abtiConfig);
    expect(parsed.dimensions).toHaveLength(10);
    expect(parsed.personalities).toHaveLength(18);
    expect(parsed.questions).toHaveLength(20);
    expect(parsed.personalities.some((personality) => personality.id === 'sakugawa')).toBe(true);
    expect(parsed.personalities.find((personality) => personality.id === 'liangzi')?.code).toBe('ABTI-Liangzi');
    expect(parsed.personalities.every((personality) => personality.assets?.sound?.startsWith('/assets/sound/'))).toBe(
      true,
    );
    expect(parsed.personalities.find((personality) => personality.id === 'jiangping')?.assets?.sound).toBe(
      '/assets/sound/姜萍.mp3',
    );
  });

  it('rejects questions without four options', () => {
    const broken = structuredClone(abtiConfig);
    broken.questions[0].options = broken.questions[0].options.slice(0, 3);
    expect(() => abtiConfigSchema.parse(broken)).toThrow();
  });
});
