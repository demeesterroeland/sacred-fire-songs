// @vitest-environment jsdom
// Story 4.3.7 (#363): offline "keep my account" is greyed out with the hint and does nothing (L3).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES } from '@/lib/i18n';
import { OfflineModeProvider, type ConnectionState } from '@/context/OfflineModeContext';

const dict = DICTIONARIES.en as Record<string, string>;
const keepAccountAction = vi.hoisted(() => vi.fn(async () => ({ ok: true })));
vi.mock('@/context/LocaleContext', () => ({ useLocale: () => ({ locale: 'en', t: (k: string) => dict[k] ?? k }) }));
vi.mock('@/app/actions/accountDeletion', () => ({ keepAccountAction }));
vi.mock('@/components/ui/app-link', () => ({ AppLink: ({ children, ...p }: React.ComponentProps<'a'>) => <a {...p}>{children}</a> }));

import KeepAccount from '@/components/auth/KeepAccount';

const mount = (forced: ConnectionState) =>
  render(<OfflineModeProvider forced={forced}><KeepAccount account="a1" token="t1" /></OfflineModeProvider>);
afterEach(() => {
  cleanup();
  keepAccountAction.mockClear();
});

describe('keep my account', () => {
  it('keeps the account online', async () => {
    mount('online');
    fireEvent.click(screen.getByRole('button', { name: dict['email.accountDeletion.keep'] }));
    await waitFor(() => expect(keepAccountAction).toHaveBeenCalledTimes(1));
  });

  it.each<ConnectionState>(['offline', 'server-unreachable'])('is greyed out and does nothing when %s', (forced) => {
    mount(forced);
    const keep = screen.getByRole('button', { name: dict['email.accountDeletion.keep'] }) as HTMLButtonElement;
    expect(keep.disabled).toBe(true);
    expect(keep.getAttribute('title')).toBe('Not available offline');
    fireEvent.click(keep);
    expect(keepAccountAction).not.toHaveBeenCalled();
  });
});
