import { z } from 'zod';

const numberRecordSchema = z.record(z.number());
const optionalNumberRecordSchema = z.record(z.number()).optional().default({});

export const dimensionSchema = z.object({
  id: z.string().min(1),
  short: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  highScoreBehavior: z.string().optional(),
  lowScoreBehavior: z.string().optional(),
});

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  themeColor: z.string().min(1),
});

export const personalitySchema = z.object({
  id: z.string().min(1),
  code: z.string().regex(/^ABTI-[A-Za-z][A-Za-z0-9]*$/),
  displayName: z.string().min(1),
  sourceFile: z.string().min(1),
  typeName: z.string().min(1),
  categoryId: z.string().min(1),
  rarity: z.string().optional(),
  slogan: z.string().min(1),
  summary: z.string().min(1),
  tags: z.array(z.string()),
  keywords: z.array(z.string()),
  strengths: z.array(z.string()),
  growthAdvice: z.array(z.string()),
  universityLife: z.array(z.string()),
  majorDirections: z.array(z.string()),
  dimensionProfile: numberRecordSchema,
  radar: numberRecordSchema,
  assets: z.record(z.string()).optional(),
});

export const questionOptionSchema = z.object({
  key: z.enum(['A', 'B', 'C', 'D']),
  text: z.string().min(1),
  description: z.string().optional(),
  dimensionDelta: optionalNumberRecordSchema,
  personalityDelta: optionalNumberRecordSchema,
});

export const questionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('single_choice'),
  scene: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  options: z.array(questionOptionSchema).length(4),
});

export const abtiConfigSchema = z.object({
  meta: z.record(z.unknown()),
  product: z.object({
    name: z.string(),
    systemName: z.string(),
    fullName: z.string(),
    positioning: z.string(),
    coreCopy: z.string(),
  }),
  styleGuide: z.object({
    colors: z.record(z.string()),
  }),
  dimensions: z.array(dimensionSchema).min(1),
  categories: z.array(categorySchema).min(1),
  personalities: z.array(personalitySchema).min(1),
  questions: z.array(questionSchema).min(1),
  scoring: z.object({
    thresholds: z
      .object({
        clearMatchGap: z.number().optional(),
        showSimilarTypesCount: z.number().optional(),
      })
      .optional(),
  }),
  resultTemplate: z.record(z.unknown()).optional(),
  ui: z.object({
    routes: z.array(
      z.object({
        path: z.string(),
        name: z.string(),
        component: z.string(),
      }),
    ),
    pages: z.record(z.unknown()),
  }),
});
