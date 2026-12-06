// Story 8.1.2 (#708): MCP is off unless both the product switch and the env switch are on.
import { describe, expect, it } from 'vitest';
import { FEATURES } from '@/lib/features';
import { parseSettingsTab, visibleSettingsTabs } from '@/lib/account/settingsTabs';

const built = { ...FEATURES, mcp: true };

async function loadSwitch() {
  const path = '@/lib/mcp/enabled';
  const mod = await import(path).catch(() => null);
  expect(mod?.effectiveFeatures, 'lib/mcp/enabled must export effectiveFeatures').toBeTypeOf('function');
  return mod!.effectiveFeatures as typeof import('@/lib/mcp/enabled').effectiveFeatures;
}

describe('MCP switch', () => {
  it('shows the Access tokens tab only with the product switch and MCP_ENABLED=true', async () => {
    const effectiveFeatures = await loadSwitch();
    const features = effectiveFeatures(built, { MCP_ENABLED: 'true' });
    expect(visibleSettingsTabs(features)).toEqual(['profile', 'account', 'preferences', 'tokens']);
    expect(parseSettingsTab('tokens', features)).toBe('tokens');
  });

  it.each([
    ['no env switch', built, {}],
    ['env switch not "true"', built, { MCP_ENABLED: '1' }],
    ['product switch off', { ...FEATURES, mcp: false }, { MCP_ENABLED: 'true' }],
  ])('hides the tab with %s', async (_name, features, env) => {
    const effectiveFeatures = await loadSwitch();
    const result = effectiveFeatures(features, env);
    expect(result.mcp).toBe(false);
    expect(visibleSettingsTabs(result)).not.toContain('tokens');
    expect(parseSettingsTab('tokens', result)).toBe('profile');
  });
});
