// @vitest-environment jsdom
// Story 4.3.7 (#363): offline the suggestion queue is greyed out: no review, withdraw or reopen (L3).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DICTIONARIES, interpolate } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';
import type { LinkSuggestion } from '@/lib/songs/linkSuggestion';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => interpolate((DICTIONARIES.en as Record<string, string>)[k] ?? k, p),
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
const actions = vi.hoisted(() => ({
  previewSuggestion: vi.fn(),
  acceptSuggestion: vi.fn(),
  declineSuggestion: vi.fn(),
  withdrawSuggestion: vi.fn(),
  reopenSuggestion: vi.fn(),
}));
vi.mock('@/app/actions/linkSuggestion', () => actions);

import { SuggestionsView } from '@/components/suggestions/SuggestionsView';

const HINT = 'Not available offline';
const row = (over: Partial<LinkSuggestion>): LinkSuggestion => ({
  id: 'r1', source_id: 's1', target_id: 't1', source_title: 'Siento la medica', target_title: 'Siento la medicina',
  suggested_by: 'anna', suggester_name: 'Anna', note: null, status: 'open', decision_note: null, reviewed_by: null,
  reviewer_name: null, reviewed_at: null, reopened_at: null, created_at: '2026-11-20T10:00:00Z', ...over,
});
const mount = (forced: ConnectionState, rows: LinkSuggestion[], user: { id: string; role: string }) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <OfflineModeProvider forced={forced}><SuggestionsView rows={rows} user={user} /></OfflineModeProvider>
    </QueryClientProvider>,
  );

beforeEach(() => {
  Object.values(actions).forEach((fn) => fn.mockReset());
  actions.previewSuggestion.mockResolvedValue({ ok: true, summary: {} });
  actions.withdrawSuggestion.mockResolvedValue({ ok: true });
  actions.reopenSuggestion.mockResolvedValue({ ok: true });
});
afterEach(cleanup);

describe('suggestions offline', () => {
  it.each<ConnectionState>(['offline', 'server-unreachable'])('greys out reviewing an open suggestion when %s', (forced) => {
    mount(forced, [row({})], { id: 'dana', role: 'gatekeeper' });
    const review = screen.getByRole('button', { name: /Review the suggestion/ }) as HTMLButtonElement;
    expect(review.disabled).toBe(true);
    expect(review.getAttribute('title')).toBe(HINT);
    expect(review.className).toContain('disabled:opacity-50');
    fireEvent.click(review);
    expect(actions.previewSuggestion).not.toHaveBeenCalled();
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('greys out withdraw, and does not withdraw, when %s', (forced) => {
    mount(forced, [row({ suggested_by: 'anna' })], { id: 'anna', role: 'member' });
    const withdraw = screen.getByRole('button', { name: 'Withdraw' }) as HTMLButtonElement;
    expect(withdraw.disabled).toBe(true);
    expect(withdraw.getAttribute('title')).toBe(HINT);
    expect(withdraw.className).toContain('disabled:opacity-50');
    fireEvent.click(withdraw);
    expect(actions.withdrawSuggestion).not.toHaveBeenCalled();
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('greys out reopen, and does not reopen, when %s', (forced) => {
    const declined = row({ status: 'declined', reviewed_at: '2026-11-09T10:00:00Z', reviewer_name: 'Dana' });
    mount(forced, [declined], { id: 'dana', role: 'admin' });
    fireEvent.click(screen.getByRole('radio', { name: 'Reviewed' }));
    const reopen = screen.getByRole('button', { name: 'Reopen' }) as HTMLButtonElement;
    expect(reopen.disabled).toBe(true);
    expect(reopen.getAttribute('title')).toBe(HINT);
    expect(reopen.className).toContain('disabled:opacity-50');
    fireEvent.click(reopen);
    expect(actions.reopenSuggestion).not.toHaveBeenCalled();
  });
});
