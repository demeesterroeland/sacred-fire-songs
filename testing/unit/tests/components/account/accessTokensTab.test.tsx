// @vitest-environment jsdom
// Story 8.1.2 (#708): the tab itself, inside Account Settings.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { DICTIONARIES } from '@/lib/i18n';

vi.mock('@/context/LocaleContext', () => ({
  useLocale: () => ({ locale: 'en', t: (k: string) => (DICTIONARIES.en as Record<string, string>)[k] ?? k }),
}));
vi.mock('@/components/account/settings/ProfileSettings', () => ({ default: () => <p>profile body</p> }));
vi.mock('@/components/account/settings/SecuritySettings', () => ({ default: () => null }));
vi.mock('@/components/account/settings/PrivacySettings', () => ({ default: () => null }));
vi.mock('@/components/account/settings/PreferencesSettings', () => ({ default: () => null }));
vi.mock('@/components/account/settings/AccessTokensSettings', () => ({
  default: ({ tokens }: { tokens: unknown[] | null }) => <p>tokens body {tokens?.length}</p>,
}));

import AccountSettings from '@/components/account/settings/AccountSettings';

const user = { id: 'owner-1' } as User;
afterEach(cleanup);

describe('Access tokens tab', () => {
  it('opens the token settings while MCP is on', () => {
    render(<AccountSettings user={user} profile={null} mcpEnabled tokens={[]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Access tokens' }));
    expect(screen.getByText('tokens body 0')).toBeTruthy();
  });

  it('is absent while MCP is off', () => {
    render(<AccountSettings user={user} profile={null} />);
    expect(screen.queryByRole('button', { name: 'Access tokens' })).toBeNull();
  });
});
