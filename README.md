# ABTI 前端开发交接文档：Bun + SolidJS 技术栈

项目：**测测你的大学人格 / ABTI 抽象人格类型测试**  
文档版本：**v1.0.0-solid-bun**  
生成日期：**2026-05-11**  
交接对象：前端开发团队、UI 工程师、动效/3D 工程师、后续全栈接口开发同学

> 产品一句话：ABTI 是一个面向高中生/准大学生的娱乐化人格测试产品，用 18 种互联网抽象人格包装测试结果，并输出人格卡、能力雷达、大学生活解读和高考专业方向建议。  
> 定位边界：它是娱乐化自我探索与专业方向启发工具，**不构成心理诊断，不构成正式志愿填报结论**。

---

## 0. 本次交接文件

建议将本文件放入仓库根目录：

```txt
/docs/ABTI_Bun_SolidJS_前端开发交接文档.md
```

当前已有配置文件：

```txt
/public/config/abti_frontend_config_v1.json
/public/config/abti_frontend_config_v1.min.json
```

前端第一阶段必须做到：

1. 使用 `abti_frontend_config_v1.json` 数据驱动页面，不把人格、题目、维度写死在组件里。
2. 完成从首页到答题、计分、结果页、图鉴页、分享入口的完整闭环。
3. 移动端优先，桌面端增强。
4. 结果页小人动画可以预留 Three.js，但首版必须有 2D 静态 fallback。

---

## 1. 推荐技术栈

### 1.1 主栈结论

| 层级 | 推荐方案 | 用途 |
|---|---|---|
| Runtime / 包管理 | **Bun** | 依赖安装、运行脚本、后续 workspace 管理 |
| 构建工具 | **Vite** | Solid 项目的开发服务器、生产构建、环境变量 |
| UI 框架 | **SolidJS + TypeScript** | 高性能细粒度响应式 UI，适合测试页实时状态和图鉴大量卡片 |
| 路由 | **@solidjs/router** | 首页、测试页、图鉴页、结果页、专业页 |
| 状态 | **Solid Signals + createStore** | 本地答题状态、计分状态、结果页状态 |
| 服务端状态 | **@tanstack/solid-query** | 后续接 API 时负责缓存、请求、刷新；MVP 可暂不启用 |
| 持久化 | **@solid-primitives/storage** 或自写 localStorage 封装 | 保存答题进度、历史结果、最近人格 |
| 样式 | **Tailwind CSS + CSS Variables** | 黑底、酸绿、紫色、卡片、响应式布局 |
| 可访问组件基座 | **Kobalte** | Dialog、Popover、Tabs、Tooltip、Select 等无样式可访问组件 |
| 动效 | **solid-motionone / CSS 动效** | 页面入场、答题切换、卡片 hover、结果揭晓 |
| 图表 | **自定义 SVG Radar** | 能力雷达图、维度条，避免引入重图表库 |
| 3D 增强 | **Three.js 原生封装 Solid 组件** | 结果页小人 GLB 模型动画，可选增强，不进首屏主包 |
| 配置校验 | **Zod** | 校验 ABTI JSON 配置与结果 payload |
| 单测 | **Vitest + @solidjs/testing-library** | 计分算法、组件状态、答题流程 |
| E2E | **Playwright** | 首页→测试→结果页→分享完整链路 |
| 代码质量 | **ESLint + Prettier** | 统一代码风格和提交质量 |

### 1.2 为什么选 Bun + SolidJS

- Bun 适合做现代前端项目的包管理与脚本入口，MVP 阶段可只用 `bun install` / `bun run`，后续也能扩展 workspace。
- SolidJS 的细粒度响应式适合 ABTI 的场景：答题页需要实时更新进度、分数预览、雷达图；图鉴页有大量人物卡片；结果页有高频小交互。
- Vite 作为 Solid 项目最稳妥的开发与构建工具，适合静态部署、CDN 部署，也便于后续接 Bun server 或其他后端。
- Three.js 不建议首版强依赖；结果页 3D 小人应作为渐进增强，低端机和弱网默认走 2D PNG/WebP。

---

## 2. 初始化项目

### 2.1 单应用 MVP 结构

适合 1-3 名前端快速开发：

```bash
bun create vite abti-web --template solid-ts
cd abti-web
bun install
```

安装运行依赖：

```bash
bun add @solidjs/router @tanstack/solid-query zod clsx tailwind-merge
bun add @solid-primitives/storage @kobalte/core solid-motionone
bun add three
```

安装开发依赖：

```bash
bun add -d tailwindcss @tailwindcss/vite
bun add -d vitest jsdom @solidjs/testing-library @testing-library/user-event @testing-library/jest-dom
bun add -d playwright typescript eslint prettier vite-plugin-solid
bunx playwright install
```

### 2.2 推荐 monorepo 结构

适合后续多人开发、独立维护计分核心与 UI 组件：

```txt
abti/
  apps/
    web/                         # SolidJS 前端应用
      public/
        config/
          abti_frontend_config_v1.json
        assets/
          characters/
      src/
  packages/
    abti-core/                   # 类型、计分算法、配置校验
    ui/                          # 复用 UI 组件与设计 token
    assets/                      # 人物资产生成与压缩脚本
  docs/
  package.json
  bun.lock
```

根目录 `package.json`：

```json
{
  "name": "abti",
  "private": true,
  "type": "module",
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "bun --filter web dev",
    "build": "bun --filter web build",
    "typecheck": "bun --filter web typecheck",
    "test": "bun --filter '*' test",
    "format": "prettier --write ."
  }
}
```

`apps/web/package.json`：

```json
{
  "name": "web",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test",
    "lint": "eslint .",
    "format": "prettier --write .",
    "validate:config": "bun scripts/validate-abti-config.ts"
  }
}
```

---

## 3. 环境变量

`.env.example`：

```bash
VITE_APP_NAME=ABTI
VITE_ABTI_CONFIG_URL=/config/abti_frontend_config_v1.json
VITE_ASSET_BASE_URL=/assets/characters
VITE_ENABLE_3D=false
VITE_ENABLE_SHARE_POSTER=true
VITE_ENABLE_ANALYTICS=false
VITE_API_BASE_URL=
```

注意：

- 只有 `VITE_` 前缀的变量会暴露给浏览器。
- 不要把密钥、私有 API token、管理后台密码放入 `VITE_*`。
- 使用 Bun 跑 Vite 时，注意 Bun 会提前加载 `.env`，环境变量冲突时以进程环境优先。

`src/env.d.ts`：

```ts
interface ImportMetaEnv {
  readonly VITE_APP_NAME: string;
  readonly VITE_ABTI_CONFIG_URL: string;
  readonly VITE_ASSET_BASE_URL: string;
  readonly VITE_ENABLE_3D: string;
  readonly VITE_ENABLE_SHARE_POSTER: string;
  readonly VITE_ENABLE_ANALYTICS: string;
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

---

## 4. 目录结构建议

```txt
apps/web/src/
  app/
    App.tsx
    main.tsx
    routes.tsx
    providers.tsx
  pages/
    HomePage.tsx
    TestPage.tsx
    PersonalityLibraryPage.tsx
    PersonalityDetailPage.tsx
    ResultPage.tsx
    MajorRecommendationPage.tsx
    NotFoundPage.tsx
  features/
    abti-config/
      configLoader.ts
      configSchema.ts
      useAbtiConfig.ts
    scoring/
      scoringEngine.ts
      scoringEngine.test.ts
      resultMapper.ts
    test-flow/
      testStore.ts
      AnswerOptionCard.tsx
      QuestionCard.tsx
      ProgressHeader.tsx
    result/
      ResultHero.tsx
      ResultMascot2D.tsx
      ResultMascot3D.tsx
      RadarChart.tsx
      MajorRecommendationCard.tsx
    library/
      PersonalityCard.tsx
      PersonalityFilters.tsx
      PersonalityGrid.tsx
    share/
      SharePoster.tsx
      usePosterExport.ts
  components/
    ui/
      Button.tsx
      Card.tsx
      Badge.tsx
      Tabs.tsx
      Dialog.tsx
      Skeleton.tsx
    layout/
      AppHeader.tsx
      AppFooter.tsx
      MobileTabBar.tsx
  styles/
    global.css
    tokens.css
  types/
    abti.ts
  utils/
    cn.ts
    storage.ts
    device.ts
```

---

## 5. 路由规划

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | 首页 | 品牌首屏、人物群像、开始测试 CTA、人格图鉴预览 |
| `/test` | 答题页 | 20 题单选流程，支持进度保存 |
| `/personalities` | 人格图鉴 | 18 个角色卡片、分类筛选、搜索 |
| `/personalities/:id` | 人格详情 | 单个人格的介绍、专业方向、相似人格 |
| `/result/:resultId` | 结果页 | 本地或服务端结果详情；MVP 可用 `latest` |
| `/majors` | 专业推荐 | 按人格展示推荐专业方向；后续接分数/省份 |
| `/about` | 关于 | 免责声明、风控说明、玩法解释 |

`routes.tsx` 示例：

```tsx
import { Route, Router } from '@solidjs/router';
import { lazy } from 'solid-js';

const HomePage = lazy(() => import('../pages/HomePage'));
const TestPage = lazy(() => import('../pages/TestPage'));
const ResultPage = lazy(() => import('../pages/ResultPage'));
const PersonalityLibraryPage = lazy(() => import('../pages/PersonalityLibraryPage'));

export function AppRoutes() {
  return (
    <Router>
      <Route path="/" component={HomePage} />
      <Route path="/test" component={TestPage} />
      <Route path="/personalities" component={PersonalityLibraryPage} />
      <Route path="/result/:resultId" component={ResultPage} />
    </Router>
  );
}
```

---

## 6. ABTI 配置数据契约

### 6.1 当前配置规模

| 项 | 数量 |
|---|---:|
| 人格 | 18 |
| 题目 | 20 |
| 核心维度 | 8 |
| 分类 | 6 |

### 6.2 人格列表

| 编号 | ID | 显示名 | 类型名 | 分类 | 源立绘 |
|---|---|---|---|---|---|
| ABTI-01 | `uluru` | 乌鲁鲁 | 封锁工程型 | `technical_exploration` | 乌鲁鲁.svg |
| ABTI-02 | `laoda` | 老大 | 胜负执念型 | `strategic_command` | 老大.svg |
| ABTI-03 | `jiangping` | 江平 | 数学幻想型 | `technical_exploration` | 江平.svg |
| ABTI-04 | `lili` | 丽丽 | 拷打输出型 | `social_expression` | 丽丽.svg |
| ABTI-05 | `liangzi` | 良子 | 胃袋承压型 | `life_healing` | 良子.svg |
| ABTI-06 | `huzi` | 户子 | 现实拷问型 | `reality_observation` | 户子.svg |
| ABTI-07 | `nailong` | 奶蛙 | 呆萌治愈型 | `life_healing` | 奶蛙.svg |
| ABTI-08 | `dingzhen` | 丁真 | 自然纯真型 | `life_healing` | 丁真.svg |
| ABTI-09 | `xianbei` | 先辈 | 禁区代码型 | `abstract_meme` | 先辈.svg |
| ABTI-10 | `jiangjun` | 将军 | 宏大指令型 | `strategic_command` | 将军.svg |
| ABTI-11 | `wawa` | 瓦瓦 | 打瓦活跃型 | `social_expression` | 瓦瓦.svg |
| ABTI-12 | `yujie` | 雨姐 | 烟火组织型 | `life_healing` | 雨姐.svg |
| ABTI-13 | `diangun` | 电棍 | 电流嘴炮型 | `social_expression` | 电棍.svg |
| ABTI-14 | `penguin` | 企鹅 | 咕嘎合群型 | `life_healing` | 企鹅.svg |
| ABTI-15 | `jiahao` | 嘉豪 | 尴尬舞台型 | `social_expression` | 嘉豪.svg |
| ABTI-16 | `maodie` | 耄耋 | 暴躁猫皇型 | `abstract_meme` | 耄耋.svg |
| ABTI-17 | `klee` | 可莉 | 爆破童心型 | `life_healing` | 可莉.svg |
| ABTI-18 | `xiaochuan` | 咲川 | 抽象背锅型 | `abstract_meme` | 咲川.svg |

### 6.3 维度列表

| Key | 维度 | 短名 | 色值 | 说明 |
|---|---|---|---|---|
| `leadership` | 领导力 | 领导 | `#B8FF2C` | 是否喜欢掌控局面、承担决策、带队推进。 |
| `expression` | 表达欲 | 表达 | `#C77DFF` | 是否喜欢输出观点、舞台表现、被看见和制造氛围。 |
| `exploration` | 探索欲 | 探索 | `#3DE6A8` | 是否喜欢新鲜、未知、自然、冒险和外部世界。 |
| `technical` | 技术理性 | 理性 | `#4FA3FF` | 是否偏向逻辑、系统、公式、操作和复杂问题拆解。 |
| `empathy` | 共情力 | 共情 | `#FFB86B` | 是否关注他人感受、关系维护、陪伴感和生活氛围。 |
| `abstractness` | 抽象度 | 抽象 | `#FF5C8A` | 是否喜欢梗、反差、无厘头、二创和非典型表达。 |
| `order` | 秩序感 | 秩序 | `#EDEDED` | 是否重视规则、计划、流程、组织结构和统一口径。 |
| `resilience` | 抗压值 | 抗压 | `#FFD84A` | 是否能承受冲突、高强度、长期训练和外界评价。 |

### 6.4 分类列表

| Key | 分类名 | 说明 |
|---|---|---|
| `strategic_command` | 战略指挥 | 目标、掌控、执行、竞争、规则。 |
| `technical_exploration` | 技术探索 | 技术、逻辑、分析、工程、操作。 |
| `social_expression` | 社交表达 | 舞台、互动、直播、输出、氛围。 |
| `life_healing` | 生活治愈 | 烟火气、自然、可爱、陪伴、日常。 |
| `reality_observation` | 现实观察 | 社会观察、质疑、辩论、边缘故事。 |
| `abstract_meme` | 抽象模因 | 反讽、背锅、禁区、无厘头、亚文化。 |

### 6.5 题库概览

| 题号 | 场景 | 题目 | 选项数 |
|---|---|---|---:|
| Q01 | 小组项目 | 当你和同学合作完成一个重要大学项目时，你更倾向于？ | 4 |
| Q02 | 宿舍关系 | 如果宿舍里出现矛盾，你通常会怎么做？ | 4 |
| Q03 | 社团招新 | 社团招新时，你最可能扮演什么角色？ | 4 |
| Q04 | 期末复习 | 临近期末，你的复习状态最像哪一种？ | 4 |
| Q05 | 课堂点名 | 老师突然点你回答问题，你会？ | 4 |
| Q06 | 专业选择 | 选专业时，你最看重什么？ | 4 |
| Q07 | 团队协作 | 小组里有人一直拖后腿，你会？ | 4 |
| Q08 | 活动预算 | 你负责一次校园活动预算，你会怎么做？ | 4 |
| Q09 | 集体出游 | 大学第一次集体出游，你更想选？ | 4 |
| Q10 | 社交动态 | 你最可能发什么朋友圈？ | 4 |
| Q11 | 规则冲突 | 面对学校里一条你觉得不合理的规则，你会？ | 4 |
| Q12 | 公开演讲 | 如果必须上台做一次演讲，你会怎么开场？ | 4 |
| Q13 | 能力质疑 | 被别人质疑能力时，你最接近哪种反应？ | 4 |
| Q14 | 压力恢复 | 压力最大的时候，你通常会？ | 4 |
| Q15 | 课堂位置 | 你在教室里最喜欢坐哪里？ | 4 |
| Q16 | 志愿信息 | 你查高考志愿信息时，最先看什么？ | 4 |
| Q17 | 学习动力 | 你的学习动力通常来自哪里？ | 4 |
| Q18 | 周末生活 | 一个没有安排的周末，你最可能？ | 4 |
| Q19 | 社交恢复 | 你社交能量耗尽时，会怎么恢复？ | 4 |
| Q20 | 大学愿景 | 你想象中的理想大学四年，更像？ | 4 |

### 6.6 前端核心类型

```ts
export type DimensionKey =
  | 'leadership'
  | 'expression'
  | 'exploration'
  | 'technical'
  | 'empathy'
  | 'abstractness'
  | 'order'
  | 'resilience';

export type PersonalityId =
  | 'uluru'
  | 'laoda'
  | 'jiangping'
  | 'lili'
  | 'liangzi'
  | 'huzi'
  | 'nailong'
  | 'dingzhen'
  | 'xianbei'
  | 'jiangjun'
  | 'wawa'
  | 'yujie'
  | 'diangun'
  | 'penguin'
  | 'jiahao'
  | 'maodie'
  | 'klee'
  | 'xiaochuan';

export interface Dimension {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
}

export interface Personality {
  id: PersonalityId;
  code: string;
  displayName: string;
  typeName: string;
  category: string;
  sourceFile: string;
  tags: string[];
  coreTraits: string[];
  personalitySummary: string;
  strengths: string[];
  growthAdvice: string[];
  universityLife: string[];
  majorDirections: string[];
  dimensionVector: Record<DimensionKey, number>;
  designBrief?: Record<string, unknown>;
  risk?: Record<string, unknown>;
}

export interface QuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  text: string;
  dimensionDelta: Partial<Record<DimensionKey, number>>;
  personalityDelta: Partial<Record<PersonalityId, number>>;
}

export interface Question {
  id: string;
  title: string;
  scene: string;
  type: 'single_choice';
  options: QuestionOption[];
}

export interface AbtiConfig {
  meta: Record<string, unknown>;
  uiCopy: Record<string, string | string[]>;
  dimensions: Dimension[];
  categories: Array<{ key: string; label: string; description: string }>;
  personalities: Personality[];
  questions: Question[];
  scoring: Record<string, unknown>;
  assetManifest: Record<string, unknown>;
  riskPolicy: Record<string, string>;
}
```

### 6.7 Zod 校验建议

```ts
import { z } from 'zod';

export const DimensionKeySchema = z.enum([
  'leadership', 'expression', 'exploration', 'technical',
  'empathy', 'abstractness', 'order', 'resilience',
]);

export const QuestionOptionSchema = z.object({
  key: z.enum(['A', 'B', 'C', 'D']),
  text: z.string().min(1),
  dimensionDelta: z.record(DimensionKeySchema, z.number()).partial(),
  personalityDelta: z.record(z.string(), z.number()).partial(),
});

export const QuestionSchema = z.object({
  id: z.string(),
  title: z.string(),
  scene: z.string(),
  type: z.literal('single_choice'),
  options: z.array(QuestionOptionSchema).length(4),
});
```

---

## 7. 配置加载策略

### 7.1 MVP 静态加载

```ts
export async function loadAbtiConfig(): Promise<AbtiConfig> {
  const url = import.meta.env.VITE_ABTI_CONFIG_URL || '/config/abti_frontend_config_v1.json';
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to load ABTI config: ${res.status}`);
  return res.json();
}
```

### 7.2 Solid hook

```tsx
import { createResource } from 'solid-js';
import { loadAbtiConfig } from './configLoader';

export function useAbtiConfig() {
  const [config] = createResource(loadAbtiConfig);
  return {
    config,
    loading: () => config.loading,
    error: () => config.error,
  };
}
```

### 7.3 后续 API 化

当后端准备好以后，静态配置可以替换为：

```txt
GET /api/abti/config
GET /api/abti/personalities
GET /api/abti/questions
POST /api/abti/results
GET /api/abti/results/:id
POST /api/abti/share-posters
```

---

## 8. 计分算法

### 8.1 规则摘要

1. 用户每选择一个选项，就累加 `dimensionDelta` 和 `personalityDelta`。
2. 先按 `personalityScore` 排序。
3. 如果第一名和第二名分差 `>= 3`，直接输出第一名。
4. 如果分差 `< 3`，使用用户维度向量与候选人格的 `dimensionVector` 做余弦相似度修正。
5. 结果页展示主类型 + 相似类型列表。
6. 如果 `abstractness` 很高，且咲川/先辈/企鹅进入前三，可触发抽象彩蛋提示。

### 8.2 计分代码示例

```ts
export interface Answer {
  questionId: string;
  optionKey: 'A' | 'B' | 'C' | 'D';
}

export interface ScoreResult {
  primaryPersonalityId: PersonalityId;
  dimensionScores: Record<DimensionKey, number>;
  personalityScores: Record<PersonalityId, number>;
  similarPersonalities: PersonalityId[];
}

function emptyDimensionScores(dimensions: Dimension[]): Record<DimensionKey, number> {
  return Object.fromEntries(dimensions.map((d) => [d.key, 0])) as Record<DimensionKey, number>;
}

function emptyPersonalityScores(personalities: Personality[]): Record<PersonalityId, number> {
  return Object.fromEntries(personalities.map((p) => [p.id, 0])) as Record<PersonalityId, number>;
}

function cosineSimilarity(a: Record<string, number>, b: Record<string, number>) {
  let dot = 0;
  let a2 = 0;
  let b2 = 0;
  for (const key of Object.keys(a)) {
    const av = a[key] ?? 0;
    const bv = b[key] ?? 0;
    dot += av * bv;
    a2 += av * av;
    b2 += bv * bv;
  }
  if (!a2 || !b2) return 0;
  return dot / (Math.sqrt(a2) * Math.sqrt(b2));
}

export function calculateAbtiResult(config: AbtiConfig, answers: Answer[]): ScoreResult {
  const dimensionScores = emptyDimensionScores(config.dimensions);
  const personalityScores = emptyPersonalityScores(config.personalities);

  const questionMap = new Map(config.questions.map((q) => [q.id, q]));

  for (const answer of answers) {
    const question = questionMap.get(answer.questionId);
    const option = question?.options.find((o) => o.key === answer.optionKey);
    if (!option) continue;

    for (const [key, value] of Object.entries(option.dimensionDelta)) {
      dimensionScores[key as DimensionKey] += value ?? 0;
    }

    for (const [key, value] of Object.entries(option.personalityDelta)) {
      personalityScores[key as PersonalityId] += value ?? 0;
    }
  }

  const ranked = Object.entries(personalityScores)
    .sort((a, b) => b[1] - a[1]) as Array<[PersonalityId, number]>;

  const [first, second] = ranked;
  let primaryPersonalityId = first[0];

  if (second && first[1] - second[1] < 3) {
    const candidates = ranked.slice(0, 3).map(([id]) => id);
    primaryPersonalityId = candidates
      .map((id) => {
        const p = config.personalities.find((item) => item.id === id)!;
        return { id, similarity: cosineSimilarity(dimensionScores, p.dimensionVector) };
      })
      .sort((a, b) => b.similarity - a.similarity)[0].id;
  }

  return {
    primaryPersonalityId,
    dimensionScores,
    personalityScores,
    similarPersonalities: ranked
      .map(([id]) => id)
      .filter((id) => id !== primaryPersonalityId)
      .slice(0, 3),
  };
}
```

### 8.3 本地持久化结构

```ts
export interface AbtiSessionState {
  sessionId: string;
  startedAt: string;
  updatedAt: string;
  currentQuestionIndex: number;
  answers: Answer[];
  result?: ScoreResult;
}
```

建议 localStorage key：

```txt
abti:v1:session
abti:v1:last-result
abti:v1:result-history
```

---

## 9. 页面开发说明

### 9.1 首页 `/`

目标：在 5 秒内让用户理解产品并点击开始测试。

必备模块：

- Header：ABTI Logo、首页、人格图鉴、专业推荐、关于我们、我的报告。
- Hero：标题“测测你的大学人格”，副标题“这不是 MBTI，这是抽象版的你”。
- CTA：开始测试、查看人格图鉴。
- 人物群像：优先用静态 WebP/PNG；不要首屏加载 18 个大 SVG。
- 亮点卡：18 种抽象人格、20 道题、专业方向分析、结果海报。
- 图鉴预览：展示 6-8 个热门人格卡。

移动端：

- Hero 标题占首屏上半部，CTA 固定在首屏中下方。
- 人物群像压缩为单张合成图。
- 图鉴卡横向滑动。

### 9.2 答题页 `/test`

必备状态：

- 当前题号 `currentQuestionIndex`
- 答案列表 `answers`
- 当前维度预览 `dimensionScores`
- 当前人格候选 `topPersonalities`
- 题目进度 `progress = answered / total`

交互要求：

- 选中选项后允许点击“下一题”。
- 支持返回上一题修改。
- 用户刷新页面后继续作答。
- 第 20 题提交后立即计算结果并跳转。

错误/边界：

- 配置加载失败：展示重试按钮。
- 答题未完成：不允许进入结果页。
- 用户直接访问 `/result/latest` 但无结果：引导去 `/test`。

### 9.3 人格图鉴 `/personalities`

必备功能：

- 分类筛选：战略指挥、技术探索、社交表达、生活治愈、现实观察、抽象模因。
- 搜索：按 displayName、typeName、tags、majorDirections。
- 卡片：人物图、编号、类型名、标签、专业方向。
- 点击卡片进入详情页。

性能要求：

- 18 张卡首版不用虚拟列表，但图片必须 lazy loading。
- 卡片图建议使用 `card_cover.webp`，透明 PNG 作为 fallback。

### 9.4 结果页 `/result/:resultId`

必备模块：

- 人格编号、名称、类型名、标签。
- 人物主视觉：2D fallback + 可选 3D。
- 金句/判词。
- 能力雷达图。
- 人格解析、优势特质、成长建议。
- 适合专业方向。
- 相似人格。
- CTA：生成完整报告、生成分享海报、重新测试。

结果页优先级：

1. 文案和结果先展示。
2. 2D 人物图立即显示。
3. 3D 模型延迟加载，失败不影响页面。
4. 分享海报导出可以延迟到用户点击后再加载依赖。

### 9.5 专业推荐页 `/majors`

MVP 可以先是人格关联专业的展示页，不做真实填报算法。

后续增强字段：

- 省份
- 选科
- 分数
- 位次
- 城市偏好
- 院校类型偏好
- 学费接受度

---

## 10. 组件拆分建议

| 组件 | Props | 说明 |
|---|---|---|
| `AbtiButton` | `variant`, `size`, `loading` | 主按钮、次按钮、幽灵按钮 |
| `PersonalityCard` | `personality`, `variant` | 图鉴卡、相似人格卡、结果页卡 |
| `QuestionCard` | `question`, `selectedKey`, `onSelect` | 答题页核心组件 |
| `AnswerOptionCard` | `option`, `selected`, `disabled` | A/B/C/D 选项卡 |
| `ProgressHeader` | `current`, `total` | 题号与进度条 |
| `RadarChart` | `scores`, `dimensions` | 自定义 SVG 雷达图 |
| `ResultHero` | `personality`, `enable3D` | 2D/3D 人物展示入口 |
| `MajorDirectionList` | `majors` | 专业方向卡片 |
| `SharePoster` | `result` | 分享海报渲染模板 |
| `RiskDisclaimer` | `compact` | 娱乐与志愿建议免责声明 |

### 10.1 `ResultHero` 结构

```tsx
export function ResultHero(props: { personality: Personality; enable3D?: boolean }) {
  const show3D = () => props.enable3D && import.meta.env.VITE_ENABLE_3D === 'true';

  return (
    <section class="result-hero">
      <Show
        when={show3D()}
        fallback={<ResultMascot2D personality={props.personality} />}
      >
        <ResultMascot3D
          modelUrl={getCharacterAsset(props.personality.id, 'model.glb')}
          posterUrl={getCharacterAsset(props.personality.id, 'transparent.png')}
          label={props.personality.displayName}
        />
      </Show>
    </section>
  );
}
```

---

## 11. 视觉与样式规范

### 11.1 品牌基调

```txt
黑色高级感 + 酸绿主色 + 紫色数据感 + 游戏化 UI + 干净 MBTI 小人
```

### 11.2 CSS Token 建议

```css
:root {
  --abti-bg: #06070a;
  --abti-surface: #10121a;
  --abti-surface-2: #171a24;
  --abti-border: rgba(255, 255, 255, 0.1);
  --abti-text: #f4f6fb;
  --abti-muted: #8f96aa;
  --abti-lime: #b8ff2c;
  --abti-purple: #8c5cff;
  --abti-pink: #ff5c8a;
  --abti-cyan: #4fa3ff;
  --abti-radius-card: 24px;
  --abti-radius-button: 999px;
}
```

### 11.3 Tailwind 主题建议

```ts
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import solid from 'vite-plugin-solid';

export default defineConfig({
  plugins: [solid(), tailwindcss()],
});
```

`global.css`：

```css
@import "tailwindcss";
@import "./tokens.css";

body {
  margin: 0;
  background:
    radial-gradient(circle at 20% 0%, rgba(184, 255, 44, 0.12), transparent 30%),
    radial-gradient(circle at 80% 20%, rgba(140, 92, 255, 0.18), transparent 28%),
    var(--abti-bg);
  color: var(--abti-text);
  font-family: Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
}
```

---

## 12. 人物资产规范

### 12.1 当前源文件

| 人格 ID | 源文件 | MVP 路径 |
|---|---|---|
| `uluru` | 乌鲁鲁.svg | `/assets/characters/乌鲁鲁.svg` |
| `laoda` | 老大.svg | `/assets/characters/老大.svg` |
| `jiangping` | 江平.svg | `/assets/characters/江平.svg` |
| `lili` | 丽丽.svg | `/assets/characters/丽丽.svg` |
| `liangzi` | 良子.svg | `/assets/characters/良子.svg` |
| `huzi` | 户子.svg | `/assets/characters/户子.svg` |
| `nailong` | 奶蛙.svg | `/assets/characters/奶蛙.svg` |
| `dingzhen` | 丁真.svg | `/assets/characters/丁真.svg` |
| `xianbei` | 先辈.svg | `/assets/characters/先辈.svg` |
| `jiangjun` | 将军.svg | `/assets/characters/将军.svg` |
| `wawa` | 瓦瓦.svg | `/assets/characters/瓦瓦.svg` |
| `yujie` | 雨姐.svg | `/assets/characters/雨姐.svg` |
| `diangun` | 电棍.svg | `/assets/characters/电棍.svg` |
| `penguin` | 企鹅.svg | `/assets/characters/企鹅.svg` |
| `jiahao` | 嘉豪.svg | `/assets/characters/嘉豪.svg` |
| `maodie` | 耄耋.svg | `/assets/characters/耄耋.svg` |
| `klee` | 可莉.svg | `/assets/characters/可莉.svg` |
| `xiaochuan` | 咲川.svg | `/assets/characters/咲川.svg` |

### 12.2 推荐资产路径

每个角色统一目录：

```txt
/public/assets/characters/{personalityId}/
  source.svg                  # 原始立绘
  transparent.png             # 透明背景完整人物，结果页 fallback
  card-cover.webp             # 图鉴卡封面
  avatar.webp                 # 头像裁切
  option-icon.webp            # 答题选项小图
  poster.webp                 # 3D 模型加载前 poster
  model.glb                   # 可选 3D 模型
```

### 12.3 图片规格

| 资产 | 建议尺寸 | 格式 | 用途 |
|---|---:|---|---|
| `source.svg` | 矢量 | SVG | 源文件，可编辑 |
| `transparent.png` | 1200x1500 | PNG/WebP | 结果页大图，透明背景 |
| `card-cover.webp` | 800x1000 | WebP | 图鉴卡封面 |
| `avatar.webp` | 512x512 | WebP | 用户历史、相似人格 |
| `option-icon.webp` | 256x256 | WebP | 答题选项 |
| `model.glb` | <= 3MB mobile | GLB | 结果页 3D |

### 12.4 画风约束

沿用当前生成规范：

- 干净、轻量、几何化。
- 参考 MBTI 小人，但不复制具体商业素材。
- 低多边形 / flat-vector / faceted shading。
- 不油腻、不厚涂、不强电影光。
- 透明背景、无文字、无边框、无装饰粒子。
- 真实人物和版权角色必须符号化，不复刻肖像或官方标识。

---

## 13. Three.js 小人模型动画方案

你提到“结果部分要不要把小人做成模型，再用 three.js 跑动画”。建议结论是：

> **可以做，但不要放进 MVP 首屏关键路径。** 先用 2D 透明立绘上线；3D 从一个角色 Demo 开始验证性能，再决定是否全量化。

### 13.1 推荐渐进增强策略

```mermaid
flowchart TD
  A[进入结果页] --> B[立即展示 2D 透明立绘]
  B --> C{是否开启 VITE_ENABLE_3D}
  C -->|否| D[保持 2D]
  C -->|是| E{设备是否支持}
  E -->|否| D
  E -->|是| F[懒加载 Three.js 与 GLB]
  F --> G{加载是否成功}
  G -->|成功| H[播放 reveal / idle 动画]
  G -->|失败| D
```

### 13.2 模型格式

推荐交付：

```txt
model.glb
```

原因：

- GLB 是 glTF 的二进制格式，适合 Web 运行时传输。
- 可以包含 mesh、材质、贴图、骨骼、morph、动画。
- three.js 对 glTF/GLB 支持成熟。

### 13.3 动画状态约定

| 动画名 | 触发 | 说明 |
|---|---|---|
| `idle` | 默认循环 | 呼吸、轻微摇摆、待机 |
| `reveal` | 结果揭晓 | 1-2 秒入场动作 |
| `tap` | 用户点击 | 轻触反馈 |
| `hover` | 桌面 hover | 可选 |
| `share` | 点击分享 | 生成海报前的小动作 |

### 13.4 Solid + Three.js 组件示例

```tsx
import { onCleanup, onMount } from 'solid-js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface ResultMascot3DProps {
  modelUrl: string;
  posterUrl: string;
  label: string;
}

export function ResultMascot3D(props: ResultMascot3DProps) {
  let host!: HTMLDivElement;

  onMount(() => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 1.2, 4.2);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x222244, 2.2));
    const keyLight = new THREE.DirectionalLight(0xb8ff2c, 2.5);
    keyLight.position.set(2, 3, 4);
    scene.add(keyLight);

    let mixer: THREE.AnimationMixer | undefined;
    const clock = new THREE.Clock();
    let raf = 0;

    const loader = new GLTFLoader();
    loader.load(
      props.modelUrl,
      (gltf) => {
        const model = gltf.scene;
        model.position.set(0, -1.1, 0);
        model.scale.setScalar(1.35);
        scene.add(model);

        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(model);
          const idle = gltf.animations.find((clip) => clip.name === 'idle') ?? gltf.animations[0];
          mixer.clipAction(idle).play();
        }
      },
      undefined,
      (error) => {
        console.warn('Failed to load mascot model', error);
      },
    );

    const resize = () => {
      const width = host.clientWidth || 320;
      const height = host.clientHeight || 420;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      mixer?.update(clock.getDelta());
      renderer.render(scene, camera);
    };

    resize();
    tick();
    window.addEventListener('resize', resize);

    onCleanup(() => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      host.replaceChildren();
    });
  });

  return (
    <div
      ref={host}
      class="h-[420px] w-full overflow-hidden rounded-[32px]"
      role="img"
      aria-label={props.label}
    />
  );
}
```

### 13.5 性能预算

| 项目 | 移动端 | 桌面端 |
|---|---:|---:|
| GLB 文件 | <= 3 MB | <= 5 MB |
| 三角面 | <= 30k | <= 60k |
| 纹理 | 1024px | 2048px |
| DPR | 1 - 1.5 | 1 - 2 |
| FPS | >= 45 | >= 55 |
| 加载方式 | 用户进入结果页后懒加载 | 懒加载 |

### 13.6 3D 上线阶段

| 阶段 | 范围 | 验收 |
|---|---|---|
| Phase 1 | 全量 2D 透明立绘 | 测试闭环上线 |
| Phase 2 | 单角色 3D Demo，比如嘉豪或老大 | 移动端不卡，失败可回退 2D |
| Phase 3 | 热门 5 个角色 3D 化 | 有统一视角、灯光、材质、动画命名 |
| Phase 4 | 全量 3D 图鉴 | 需要 CDN、压缩、预加载策略 |

---

## 14. 分享海报方案

MVP 推荐使用 DOM 截图导出，而不是从 0 画 Canvas。

可选方案：

- `html-to-image`：简单，适合结果页分享卡。
- `satori + resvg`：更适合服务端生成 OG 图，但前端首版不用。
- 手写 Canvas：适合完全定制，但维护成本较高。

分享海报内容：

```txt
ABTI-05 嘉豪
尴尬舞台型
#信念感 #舞台感 #电音校园
能力雷达小图
适合专业 TOP3
二维码 / 测试入口
免责声明小字
```

---

## 15. 风控与文案边界

必须遵守：

1. 真实公众人物：只做符号化人格，不复刻真人肖像，不写侮辱性文案。
2. 版权角色：做原创替代形象，保留人格气质，不复制官方造型、logo、名称体系。
3. 政治人物：只抽象成“规则/权威/宏大指令”人格，不输出政治立场。
4. 成人/低俗梗：只保留安全的抽象符号，不展示原始出处和成人语境。
5. 身体/吃播相关：不做身体羞辱，强调压力、自我照顾和边界。
6. 高考/专业推荐：必须写明“仅供参考，不构成正式志愿填报建议”。

前端必须在页脚、结果页、专业推荐页展示轻量免责声明：

```txt
ABTI 结果仅用于娱乐化自我探索与专业方向启发，不构成心理诊断或正式志愿填报建议。
```

---

## 16. 测试计划

### 16.1 单元测试

必须覆盖：

- `calculateAbtiResult` 输出最高人格。
- 分差 `< 3` 时触发维度相似度修正。
- 空答案、非法题号、非法选项不崩溃。
- 20 题答完后生成 result payload。
- 配置文件缺字段时 Zod 校验失败。

### 16.2 组件测试

- 首页 CTA 跳转 `/test`。
- 答题页选中选项后按钮可用。
- 上一题可修改答案。
- 图鉴筛选和搜索正确。
- 结果页无 3D 时展示 2D fallback。

### 16.3 E2E 测试

```txt
首页 -> 点击开始测试 -> 完成 20 题 -> 跳转结果页 -> 展示人格 -> 点击重新测试
```

Playwright 视口：

| 名称 | 尺寸 |
|---|---|
| iPhone SE | 375x667 |
| iPhone 15 | 393x852 |
| Android 中端机 | 360x800 |
| Desktop | 1440x900 |

### 16.4 性能验收

| 指标 | 目标 |
|---|---:|
| 首屏 JS gzip | <= 180 KB，3D 不算入首屏 |
| 首页 LCP | <= 2.5s |
| 答题选项点击反馈 | <= 100ms |
| 结果页 2D 首屏 | <= 2.5s |
| 图片 lazy-load | 必须 |
| 3D 加载失败回退 | 必须 |

---

## 17. 部署方案

### 17.1 静态部署

适合 MVP：

```bash
bun run build
```

产物：

```txt
apps/web/dist/
```

可部署到：

- Vercel 静态站点
- Cloudflare Pages
- Netlify
- Nginx 静态服务器
- 对象存储 + CDN

### 17.2 CDN 缓存策略

| 路径 | 缓存 |
|---|---|
| `/assets/**` | 长缓存，文件名带 hash 更好 |
| `/config/abti_frontend_config_v1.json` | 短缓存，建议 5-10 分钟 |
| `/index.html` | 不长缓存 |
| `/model.glb` | 长缓存，按版本命名 |

### 17.3 SEO 与分享

纯 SPA 的 SEO 不如 SSR。首版重点是移动端传播，可先做：

- `index.html` 基础 title/description。
- Open Graph 默认图。
- 分享海报图导出。

如果结果页需要被搜索引擎或社交平台抓取专属标题，后续可升级为：

- 轻量 SSR 服务。
- 静态预渲染热门人格页。
- 服务端生成 OG 图。

---

## 18. 开发里程碑

| 阶段 | 工期建议 | 交付物 |
|---|---:|---|
| P0 初始化 | 0.5 天 | Bun + Vite + Solid 项目、路由、Tailwind、目录结构 |
| P1 数据接入 | 1 天 | 配置加载、Zod 校验、人格/题目类型 |
| P2 计分核心 | 1 天 | 计分算法、测试、localStorage 会话 |
| P3 页面 MVP | 3-5 天 | 首页、答题页、结果页、图鉴页移动端适配 |
| P4 视觉还原 | 2-4 天 | 黑绿紫 UI、人物卡、动效、响应式 |
| P5 分享与埋点 | 1-2 天 | 分享海报、基础事件埋点 |
| P6 3D Demo | 2-5 天 | 单角色 GLB 加载、idle 动画、fallback |
| P7 QA 上线 | 1-2 天 | E2E、性能检查、部署配置 |

---

## 19. 交付清单

前端团队交付时需要包含：

- [ ] 可运行代码仓库。
- [ ] `README.md`：安装、开发、构建、部署命令。
- [ ] `abti_frontend_config_v1.json` 接入。
- [ ] 18 个人格图鉴正常展示。
- [ ] 20 道题可完整答完。
- [ ] 结果页可以正确匹配人格。
- [ ] 移动端页面通过验收。
- [ ] 结果页 2D fallback 永远可用。
- [ ] 3D 功能如启用，必须可关闭且失败不影响主流程。
- [ ] 风控免责声明展示。
- [ ] 单元测试和 E2E 关键流程通过。

---

## 20. 参考资料

技术选型参考：

- Bun Docs: https://bun.com/docs
- Bun Workspaces: https://bun.com/docs/pm/workspaces
- SolidJS Docs: https://docs.solidjs.com
- Solid Stores: https://docs.solidjs.com/concepts/stores
- Solid Router: https://docs.solidjs.com/solid-router
- Vite Env Variables: https://vite.dev/guide/env-and-mode
- Tailwind CSS with Vite: https://tailwindcss.com/docs/guides/vite
- Kobalte: https://kobalte.dev/docs/core/overview/introduction/
- Solid Testing: https://docs.solidjs.com/guides/testing
- Vitest: https://vitest.dev/guide/
- Playwright: https://playwright.dev/
- Three.js glTF Loading: https://threejs.org/manual/en/loading-3d-models.html

---

## 21. 给开发团队的最终建议

第一版请按这个优先级推进：

```txt
数据结构稳定 > 计分准确 > 移动端顺滑 > 视觉统一 > 分享传播 > 3D 增强
```

3D 小人可以作为结果页亮点，但不要一开始全量投入。建议先把全部角色的 2D 干净立绘、结果页文案和测试闭环做好，然后选择 1 个最适合传播的角色做 GLB Demo。Demo 验证通过后，再决定是否把热门人格逐步 3D 化。
