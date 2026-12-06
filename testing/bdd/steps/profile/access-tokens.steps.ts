// Story 8.1.2 (#708) — testing/bdd/features/profile/access-tokens.feature
import { Given, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { FEATURES, type Features } from '../../../../lib/features';
import { effectiveFeatures } from '../../../../lib/mcp/enabled';
import { parseSettingsTab, visibleSettingsTabs, type SettingsTab } from '../../../../lib/account/settingsTabs';
import { tokenStatus } from '../../../../lib/tokens/status';
import type { AccessToken } from '../../../../lib/tokens/types';

interface State {
  features?: Features;
  token?: AccessToken;
}
const states = new WeakMap<object, State>();
const st = (w: object): State => {
  let s = states.get(w);
  if (!s) states.set(w, (s = {}));
  return s;
};

Given('the MCP product switch is on and the server has MCP_ENABLED {string}', function (this: object, value: string) {
  st(this).features = effectiveFeatures({ ...FEATURES, mcp: true }, { MCP_ENABLED: value });
});

Given('a fresh install without MCP configuration', function (this: object) {
  st(this).features = effectiveFeatures(FEATURES, {});
});

Then('the Settings tabs include {string}', function (this: object, tab: string) {
  assert.ok(visibleSettingsTabs(st(this).features).includes(tab as SettingsTab));
});

Then('the Settings tabs do not include {string}', function (this: object, tab: string) {
  assert.equal(visibleSettingsTabs(st(this).features).includes(tab as SettingsTab), false);
});

Then('the Settings tab for {string} opens Profile', function (this: object, tab: string) {
  assert.equal(parseSettingsTab(tab, st(this).features), 'profile');
});

Given('an access token that was revoked', function (this: object) {
  st(this).token = {
    id: 't1',
    name: 'Claude Code',
    prefix: 'sfs_pat_abcdefgh',
    scopes: ['songs:read'],
    createdAt: '2026-12-01T10:00:00Z',
    expiresAt: '2999-01-01T10:00:00Z',
    lastUsedAt: null,
    revokedAt: '2026-12-02T10:00:00Z',
  };
});

Then('the token status is {string}', function (this: object, status: string) {
  assert.equal(tokenStatus(st(this).token!), status);
});
