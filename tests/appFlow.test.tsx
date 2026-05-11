import { render, screen, waitFor } from '@solidjs/testing-library';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { abtiConfig } from './fixtures';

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

  it('allows answering a question and enabling next', async () => {
    render(() => <App />);
    await userEvent.click(await screen.findByRole('link', { name: '开始测试' }));
    const next = await screen.findByRole('button', { name: '下一题' });
    expect(next).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /先定目标/ }));
    expect(next).toBeEnabled();
  });

  it('filters the personality library by search text', async () => {
    window.history.pushState({}, '', '/personalities');
    render(() => <App />);
    await screen.findByText('18 种抽象人格图鉴');
    await userEvent.type(screen.getByLabelText('搜索人格'), '老大');
    await waitFor(() => expect(screen.getByText('胜负执念型')).toBeInTheDocument());
  });
});
