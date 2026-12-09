import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createAdminClient } from '@/lib/supabase/admin';

const root = process.cwd();

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe('createAdminClient', () => {
  it('returns null without a secret key', () => {
    expect(createAdminClient({ NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321' })).toBeNull();
    expect(createAdminClient({ NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321', SUPABASE_SECRET_KEY: '  ' })).toBeNull();
  });

  it('returns null without a project URL', () => {
    expect(createAdminClient({ SUPABASE_SECRET_KEY: 'k' })).toBeNull();
  });

  it('uses the development URL in development', () => {
    expect(createAdminClient({ NODE_ENV: 'development', NEXT_PUBLIC_SUPABASE_URL: 'http://x', SUPABASE_SECRET_KEY: 'k' })).toBeNull();
    expect(createAdminClient({ NODE_ENV: 'development', NEXT_PUBLIC_SUPABASE_URL_DEV: 'http://127.0.0.1:54321', SUPABASE_SECRET_KEY: 'k' })).not.toBeNull();
  });

  it('is imported only by the share e-mail, the singer invitation, the user suspension and deletion, the recording clean-up, the admin user server actions and the admin user page', () => {
    // The secret key bypasses row-level security: every new caller needs a review.
    const importers = ['app', 'components', 'hooks', 'context', 'lib']
      .flatMap((d) => sourceFiles(join(root, d)))
      .filter((f) => /from\s+['"](@\/lib\/supabase\/admin|\.{1,2}\/(supabase\/)?admin)['"]/.test(readFileSync(f, 'utf8')))
      .map((f) => relative(root, f));
    expect(importers).toEqual([
      'app/actions/accountDeletion.ts',
      'app/actions/userSuspension.ts',
      'app/admin/users/[id]/page.tsx',
      'app/api/cron/account-deletions/route.ts',
      'app/api/cron/recording-cleanup/route.ts',
      'app/auth/update-password/submit/route.ts',
      'lib/actions/adminUsers.ts',
      'lib/actions/notifications.ts',
      'lib/actions/singerAttribution.ts',
      'lib/mcp/auth.ts',
    ]);
    const notServerActionModules = ['lib/mcp/auth.ts', 'app/admin/users/[id]/page.tsx', 'app/api/cron/account-deletions/route.ts', 'app/api/cron/recording-cleanup/route.ts', 'app/auth/update-password/submit/route.ts'];
    for (const f of importers.filter((f) => !notServerActionModules.includes(f))) {
      expect(readFileSync(join(root, f), 'utf8'), f).toMatch(/^'use server';/);
    }
  });

  it('the admin user page uses the secret key only to read the auth state of the invitation (Story 3.6.9, #714)', () => {
    const src = readFileSync(join(root, 'app/admin/users/[id]/page.tsx'), 'utf8');
    // A Server Component, after the admin check: never a client module, never a Server Action module.
    expect(src).not.toMatch(/^'use (server|client)';/m);
    expect(src.indexOf('checkAdminAccess()')).toBeLessThan(src.indexOf('createAdminClient()'));
    expect(src.match(/createAdminClient\(\)/g)).toHaveLength(1);
    expect(src).toContain('fetchInvitationPanelState(createAdminClient()');
  });

  it('lib/mcp/auth.ts uses the secret key only for the token lookup (Story 8.1.3, #709)', () => {
    const src = readFileSync(join(root, 'lib/mcp/auth.ts'), 'utf8');
    // Not a Server Action module: its exports must never be callable from the browser.
    expect(src).not.toMatch(/^'use (server|client)';/m);
    expect(src.match(/createAdminClient\(\)/g)).toHaveLength(1);
    expect(src.match(/\badmin\.\w+/g)).toEqual(['admin.rpc']);
    expect(src).toContain("admin.rpc('fn_resolve_pat'");
  });

  it('the password endpoint hands the secret-key client only to changePassword (Story 3.6.10, #719)', () => {
    const src = readFileSync(join(root, 'app/auth/update-password/submit/route.ts'), 'utf8');
    // A route handler, not a Server Action module: it exports POST only and takes no user id from the request.
    expect(src).not.toMatch(/^'use (server|client)';/m);
    expect(src.match(/createAdminClient\(\)/g)).toHaveLength(1);
    expect(src).toContain('admin: createAdminClient(),');
    expect(src.match(/^export (async )?function \w+/gm)).toEqual(['export async function POST']);
  });

  it('the secret key is never a public (NEXT_PUBLIC_) variable', () => {
    const src = readFileSync(join(root, 'lib/supabase/admin.ts'), 'utf8');
    expect(src).not.toMatch(/NEXT_PUBLIC_SUPABASE_SECRET|NEXT_PUBLIC_SUPABASE_SERVICE/);
  });
});
