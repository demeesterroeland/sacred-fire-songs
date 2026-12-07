// @vitest-environment jsdom
// Story 3.6.12 (#847): an admin is told when a reactivation could not link the credited recordings.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DICTIONARIES, SUPPORTED_LOCALES } from '@/lib/i18n';

const dict = DICTIONARIES.en as Record<string, string>;
vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => (dict[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => String(p?.[n] ?? '')),
  }),
}));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
const reactivate = vi.fn();
vi.mock('@/app/actions/userSuspension', () => ({
  reactivateUserAction: (id: string) => reactivate(id),
  suspendUserAction: vi.fn(),
}));

import AdminUserSuspension from '@/components/admin/AdminUserSuspension';

afterEach(cleanup);

async function reactivateFromPanel() {
  render(
    <AdminUserSuspension userId="u-1" displayName="Ana" status="suspended" suspendedAt={null} suspensionReason={null} isSelf={false} />,
  );
  fireEvent.click(screen.getByTestId('admin-reactivate'));
  fireEvent.click(await screen.findByTestId('admin-suspend-confirm'));
  await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/\S/));
  return screen.getByRole('status').textContent;
}

describe('reactivating an account', () => {
  it('reports plain success', async () => {
    reactivate.mockResolvedValue({ ok: true });
    expect(await reactivateFromPanel()).toBe('Account reactivated.');
  });

  it('says that the recordings were not linked, and how to try again', async () => {
    reactivate.mockResolvedValue({ ok: true, recordingsNotLinked: true });
    expect(await reactivateFromPanel()).toBe(
      'Account reactivated, but the recordings that name this e-mail address could not be linked. To try again, suspend the account and reactivate it.',
    );
  });

  it('has that message in every language', () => {
    const missing = SUPPORTED_LOCALES.filter(
      (locale) => !(DICTIONARIES[locale] as Record<string, string>)['admin.suspend.reactivatedNotLinked'],
    );
    expect(missing).toEqual([]);
  });
});
