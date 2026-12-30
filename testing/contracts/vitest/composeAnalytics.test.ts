// Issue #967: the self-host stack passes the optional analytics settings to the app, empty (= off) by default.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const compose = readFileSync('docker-compose.yml', 'utf8');
const envExample = readFileSync('.env.example', 'utf8');

describe('analytics settings are optional and off by default', () => {
  it.each(['ANALYTICS_SCRIPT_URL', 'ANALYTICS_SITE_ID', 'ANALYTICS_SITE_ATTR'])('docker-compose.yml passes %s through, empty by default', (name) => {
    expect(compose).toContain(`- ${name}=\${${name}:-}`);
  });

  it('.env.example documents the settings, commented out so nothing is switched on', () => {
    for (const name of ['ANALYTICS_SCRIPT_URL', 'ANALYTICS_SITE_ID', 'ANALYTICS_SITE_ATTR']) {
      expect(envExample).toMatch(new RegExp(`^# ${name}=`, 'm'));
      expect(envExample).not.toMatch(new RegExp(`^${name}=`, 'm'));
    }
    expect(envExample).not.toMatch(/NEXT_PUBLIC_ANALYTICS/);
  });
});
