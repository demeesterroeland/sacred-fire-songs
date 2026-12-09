// Story 8.1.2 (#708): the settings page offers the Access tokens tab only while MCP is on.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

let mcp = true;
const list = vi.fn();
const mcpSwitch = vi.fn();

vi.mock('@/lib/mcp/enabled', async () => {
  const { FEATURES } = await import('@/lib/features');
  return { effectiveFeatures: () => ({ ...FEATURES, mcp }) };
});
vi.mock('@/lib/tokens/serverQueries', () => ({
  listAccessTokens: (...a: unknown[]) => list(...a),
  fetchMcpSwitch: () => mcpSwitch(),
}));
vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'owner-1' } } }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  }),
}));
vi.mock('@/components/common/GuestGate', () => ({ default: () => null }));
vi.mock('@/components/account/settings/AccountSettings', () => ({ default: () => null }));

import SettingsPage from '@/app/account/settings/page';

async function props(tab = 'tokens') {
  const page = (await SettingsPage({ searchParams: Promise.resolve({ tab }) })) as ReactElement<{
    children: ReactElement<Record<string, unknown>>;
  }>;
  return page.props.children.props;
}

beforeEach(() => {
  vi.clearAllMocks();
  mcp = true;
  list.mockResolvedValue([{ id: 't1' }]);
  mcpSwitch.mockResolvedValue(true);
});

describe('settings page', () => {
  it('opens ?tab=tokens with the member\'s tokens while MCP is on', async () => {
    await expect(props()).resolves.toMatchObject({
      initialTab: 'tokens',
      mcpEnabled: true,
      tokens: [{ id: 't1' }],
    });
    expect(list).toHaveBeenCalledWith(expect.anything(), 'owner-1');
  });

  it('reads no tokens and opens Profile while MCP is off', async () => {
    mcp = false;
    await expect(props()).resolves.toMatchObject({ initialTab: 'profile', mcpEnabled: false });
    expect(list).not.toHaveBeenCalled();
  });

  it('still renders when the tokens cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    list.mockRejectedValue(new Error('boom'));
    await expect(props()).resolves.toMatchObject({ initialTab: 'tokens', tokens: null });
  });

  // Story 8.1.9 (#915): the page only says "off" when it knows; the database refuses a new token anyway.
  it.each([
    [true, false],
    [false, true],
    [null, false],
  ])('with the global switch read as %s says switched off: %s', async (read, switchedOff) => {
    mcpSwitch.mockResolvedValue(read);
    await expect(props()).resolves.toMatchObject({ mcpSwitchedOff: switchedOff });
  });

  it.each([
    ['offers', 'x'.repeat(32), true],
    ['does not offer', '', false],
  ])('%s to delete the account when the scheduler secret is "%s"', async (_, secret, enabled) => {
    vi.stubEnv('CRON_SECRET', secret);
    vi.stubEnv('SUPABASE_SECRET_KEY', 'test-key');
    await expect(props()).resolves.toMatchObject({ deletionEnabled: enabled });
    vi.unstubAllEnvs();
  });
});
