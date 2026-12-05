import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getActivityStatus } from '@/lib/admin/userOverview';
import { ASSIGNABLE_ROLES } from '@/lib/admin/types';
import { resolveSiteOrigin } from '@/lib/admin/siteOrigin';
import { SUPPORTED_LOCALES, tWithLocale } from '@/lib/i18n';

/** Story 3.6.2 (#275): wiring rules that keep the secret key on the server. */
const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

function walk(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    return statSync(join(root, rel)).isDirectory() ? walk(rel) : /\.(ts|tsx)$/.test(name) ? [rel] : [];
  });
}

describe('invited status', () => {
  it('an invited account that was never used is "Invited"', () => {
    expect(getActivityStatus(null, new Date(), '2026-12-05T12:00:00Z')).toBe('invited');
  });
  it('turns into the normal activity status once the person has been seen', () => {
    const now = new Date('2026-12-06T00:00:00Z');
    expect(getActivityStatus('2026-12-05T13:00:00Z', now, '2026-12-05T12:00:00Z')).toBe('active');
  });
  it('an account nobody invited and nobody used stays "Never active"', () => {
    expect(getActivityStatus(null, new Date(), null)).toBe('never');
  });
});

describe('server-only secret key', () => {
  it('no client component imports the admin client or the invite core', () => {
    const offenders = [...walk('components'), ...walk('app'), ...walk('hooks'), ...walk('context')]
      .filter((f) => /^\s*['"]use client['"]/.test(read(f)))
      .filter((f) => /@\/lib\/supabase\/admin|@\/lib\/admin\/inviteUser['"]|lib\/actions\/adminUsers/.test(read(f).replace(/import\s*\{[^}]*\}\s*from\s*'@\/lib\/actions\/adminUsers';?/g, '')));
    expect(offenders).toEqual([]);
  });

  it('the server actions re-check the admin role and use the secret-key client', () => {
    const src = read('lib/actions/adminUsers.ts');
    expect(src).toMatch(/^'use server';/);
    expect(src).toContain('checkAdminAccess');
    expect(src).toContain('createAdminClient()');
    // The request headers are read lazily (`redirectTo` resolver), only after the admin check in the core.
    expect(src).toMatch(/redirectTo\s*\}/);
    expect(src).not.toMatch(/NEXT_PUBLIC_[A-Z_]*(SECRET|SERVICE)/);
  });

  it('the invite core never trusts the client for the role', () => {
    const src = read('lib/admin/inviteUser.ts');
    expect(src.indexOf('deps.access()')).toBeLessThan(src.indexOf('.inviteUserByEmail('));
    expect(ASSIGNABLE_ROLES).not.toContain('musician');
  });
});

describe('site origin of the invitation link', () => {
  const hdrs = (h: Record<string, string>) => ({ get: (k: string) => h[k.toLowerCase()] ?? null });

  it('uses SITE_URL without a trailing slash', () => {
    expect(resolveSiteOrigin({ siteUrl: 'https://songs.example//', nodeEnv: 'production', headers: hdrs({}) })).toBe('https://songs.example');
  });

  it('in production without SITE_URL there is no origin (the host header is attacker-controlled)', () => {
    expect(resolveSiteOrigin({ siteUrl: ' ', nodeEnv: 'production', headers: hdrs({ host: 'evil.example' }) })).toBeNull();
    expect(resolveSiteOrigin({ siteUrl: undefined, nodeEnv: 'test', headers: hdrs({ 'x-forwarded-host': 'evil.example' }) })).toBeNull();
  });

  it('in development falls back to the request host', () => {
    expect(resolveSiteOrigin({ siteUrl: undefined, nodeEnv: 'development', headers: hdrs({ host: 'localhost:3275' }) })).toBe('http://localhost:3275');
    expect(resolveSiteOrigin({ siteUrl: undefined, nodeEnv: 'development', headers: hdrs({}) })).toBe('http://localhost:3000');
  });
});

describe('invite copy', () => {
  it.each(SUPPORTED_LOCALES)('%s has every invite message, translated per locale', (locale) => {
    for (const key of ['admin.invite.button', 'admin.create.button', 'admin.status.invited', 'admin.invite.error.duplicate', 'admin.create.passwordHint'] as const) {
      const text = tWithLocale(locale, key, { email: 'a@b.example' });
      expect(text, `${locale} ${key}`).not.toBe(key);
      expect(text.length).toBeGreaterThan(3);
    }
  });
});
