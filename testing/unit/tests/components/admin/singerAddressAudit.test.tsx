// @vitest-environment jsdom
// Story 3.6.13 (#887): the history of the member who invited says that an admin looked at an address.
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { DICTIONARIES, translateFrom } from '@/lib/i18n';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({
    locale: 'en',
    t: (k: string, p?: Record<string, string | number>) => translateFrom(DICTIONARIES.en, DICTIONARIES.en, k, p),
  }),
}));
import AdminUserAuditLog from '@/components/admin/AdminUserAuditLog';

afterEach(cleanup);

it('describes a viewed singer address', () => {
  render(
    <AdminUserAuditLog
      entries={[
        {
          id: 'e1', action: 'singer_invitation_address_viewed', actor_id: 'a1', actor_name: 'Ada',
          details: { invitation_id: 'i1' }, created_at: '2026-12-07T10:00:00Z',
        },
      ]}
    />,
  );
  expect(screen.getByText('Ada viewed the e-mail address of a singer this member invited')).toBeTruthy();
});
