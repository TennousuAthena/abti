import { render, screen, waitFor } from '@solidjs/testing-library';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { SharePoster } from '../src/features/result/SharePoster';
import type { ScoreResult } from '../src/types/abti';
import { abtiConfig } from './fixtures';

vi.mock('qrcode', () => ({
  toDataURL: vi.fn(async () => 'data:image/png;base64,stub'),
}));

function mockFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => abtiConfig,
    })),
  );
}

describe('ABTI app flow', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
    window.localStorage.clear();
    mockFetch();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.clear();
  });

  it('renders the home CTA and navigates into the test', async () => {
    render(() => <App />);
    expect(await screen.findByRole('link', { name: '开始测试' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: '开始测试' }));
    expect(await screen.findByText(abtiConfig.questions[0].title)).toBeInTheDocument();
  });

  it('auto advances after selecting an answer', async () => {
    render(() => <App />);
    await userEvent.click(await screen.findByRole('link', { name: '开始测试' }));
    const next = await screen.findByRole('button', { name: '下一题' });
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /先定目标/ }));
    await waitFor(() => expect(screen.getByText(abtiConfig.questions[1].title)).toBeInTheDocument());
  });

  it('filters the personality library by search text', async () => {
    window.history.pushState({}, '', '/personalities');
    render(() => <App />);
    await screen.findByText('18 种抽象人格图鉴');
    await userEvent.type(screen.getByLabelText('搜索人格'), '老大');
    await waitFor(() => expect(screen.getByText('胜负执念型')).toBeInTheDocument());
  });

  it('redirects legacy focused library links to the short personality route', async () => {
    window.history.pushState({}, '', '/personalities?focus=liangzi');
    render(() => <App />);
    await waitFor(() => expect(window.location.pathname).toBe('/p/liangzi'));
    expect(await screen.findByText('胃袋承压型')).toBeInTheDocument();
  });

  it('uses short personality links in the majors page', async () => {
    window.history.pushState({}, '', '/majors');
    render(() => <App />);
    expect(await screen.findByRole('link', { name: '查看乌鲁鲁介绍' })).toHaveAttribute('href', '/p/uluru');
    expect(screen.getAllByRole('link', { name: '查看专属介绍' })[0]).toHaveAttribute('href', '/p/uluru');
  });

  it('toggles the reserved sound switch', async () => {
    render(() => <App />);
    expect(await screen.findByText('开启音效音乐')).toBeInTheDocument();
    const toggle = await screen.findByRole('button', { name: '开启音效' });
    await userEvent.click(toggle);
    expect(window.localStorage.getItem('abti:v1:sound-enabled')).toBe('true');
    expect(window.localStorage.getItem('abti:v1:sound-prompt-seen')).toBe('true');
    expect(screen.getByRole('button', { name: '关闭音效' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('dismisses the sound prompt once', async () => {
    render(() => <App />);
    await userEvent.click(await screen.findByRole('button', { name: '关闭音效提示' }));
    expect(window.localStorage.getItem('abti:v1:sound-prompt-seen')).toBe('true');
    await waitFor(() => expect(screen.queryByText('开启音效音乐')).not.toBeInTheDocument());
  });

  it('renders reactive character wrappers on personality detail pages', async () => {
    window.history.pushState({}, '', '/p/liangzi');
    render(() => <App />);
    expect(await screen.findByText('胃袋承压型')).toBeInTheDocument();
    expect(document.querySelector('.audio-reactive-character')).toBeInTheDocument();
  });

  it('renders the share card verdict and mini radar', async () => {
    const result: ScoreResult = {
      id: 'test-result',
      primaryPersonalityId: 'uluru',
      similarPersonalityIds: [],
      dimensionScores: {},
      normalizedDimensionScores: {},
      personalityScores: {},
      answers: [],
      createdAt: new Date().toISOString(),
    };

    render(() => (
      <SharePoster personality={abtiConfig.personalities[0]} result={result} dimensions={abtiConfig.dimensions} />
    ));

    expect(screen.getByText('我的抽象人格鉴定为')).toBeInTheDocument();
    expect(document.querySelector('.poster-radar')).toBeInTheDocument();
  });
});
