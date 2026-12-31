// Story 4.3.7 (#363): offline the app is read-only. A list of every write entry point (lib/offline/writeEntryPoints.ts)
// says where the app saves something; each of them has to ask useOfflineReadOnly() or useOfflineMode(), directly or through a helper.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUDITED_NOT_WRITES, READ_ONLY_HELPERS, WRITE_ENTRY_POINTS } from '@/lib/offline/writeEntryPoints';

const ROOT = path.resolve(__dirname, '../../../..');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');

// A silent write (no button, no hint) reads the state straight from the context.
const callsHook = (source: string) => /\buse(OfflineReadOnly|OfflineMode)\s*\(/.test(source);
const usesHelper = (source: string) =>
  READ_ONLY_HELPERS.some((helper) => new RegExp(`from ['"]@/${helper.replace(/\.tsx?$/, '')}['"]`).test(source));

describe('the list of write entry points', () => {
  it('lists each file once, and each file exists', () => {
    const files = WRITE_ENTRY_POINTS.map((entry) => entry.file);
    expect(files.filter((file, index) => files.indexOf(file) !== index)).toEqual([]);
    expect(files.filter((file) => !existsSync(path.join(ROOT, file)))).toEqual([]);
  });

  it('gives every entry a description of what it writes', () => {
    expect(WRITE_ENTRY_POINTS.filter((entry) => entry.writes.trim() === '').map((entry) => entry.file)).toEqual([]);
  });

  it('has helpers that ask the hook themselves', () => {
    expect(READ_ONLY_HELPERS.filter((helper) => !callsHook(read(helper)))).toEqual([]);
  });

  it('has every registered entry point ask useOfflineReadOnly() or useOfflineMode(), directly or through a helper', () => {
    const silent = WRITE_ENTRY_POINTS.filter((entry) => {
      const source = read(entry.file);
      return !callsHook(source) && !usesHelper(source);
    });
    expect(silent.map((entry) => entry.file)).toEqual([]);
  });
});

describe('the app layout', () => {
  it('provides the connection state and shows the banner', () => {
    const layout = read('app/layout.tsx');
    expect(layout).toContain('<OfflineModeProvider shell={offlineShell}>');
    expect(layout).toContain('<OfflineBanner />');
  });
});

// ---- discovery: a client file that writes must be registered ------------------------------------------------------

const ROOTS = ['app', 'components', 'hooks', 'lib', 'context'];

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...sourceFiles(rel));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.d.ts')) out.push(rel);
  }
  return out;
}

const directive = (source: string, name: 'use client' | 'use server') =>
  new RegExp(`^\\s*(//[^\\n]*\\n|/\\*[\\s\\S]*?\\*/\\s*)*['"]${name}['"]`).test(source);
const DIRECT_WRITE = /\.rpc\(|\.storage\b|auth\.(updateUser|signOut|resetPasswordForEmail|signUp|admin)/;
const writesToServer = (source: string) =>
  DIRECT_WRITE.test(source) || (source.includes('.from(') && /\.(insert|update|upsert|delete)\(/.test(source));
// Server-side code that is never a client entry point, whatever it writes.
const SERVER_SIDE = /serverQueries|\/mcp\/|^app\/api|route\.ts$|^lib\/admin|lib\/supabase\/server|^app\/.*\/(page|layout)\.tsx$/;

const importsValueFrom = (source: string, modulePath: string) => {
  const pattern = new RegExp(`import\\s+(type\\s+)?(\\{[^}]*\\}|[\\w*\\s,]+)\\s+from\\s+['"]${modulePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`, 'g');
  for (const match of source.matchAll(pattern)) {
    if (match[1]) continue;
    const names = match[2].replace(/[{}]/g, '').split(',').map((name) => name.trim()).filter(Boolean);
    if (names.some((name) => !name.startsWith('type '))) return true;
  }
  return false;
};

function findWriters(): Map<string, string[]> {
  const files = ROOTS.flatMap(sourceFiles);
  const sources = new Map(files.map((file) => [file, read(file)]));
  const serverActions = files.filter((file) => directive(sources.get(file)!, 'use server'));
  const writeModules = files.filter((file) => {
    const source = sources.get(file)!;
    return (
      writesToServer(source) && !directive(source, 'use client') && !directive(source, 'use server') &&
      !source.includes('server-only') && !SERVER_SIDE.test(file)
    );
  });
  const writerModules = [...new Set([...serverActions, ...writeModules])];
  const writers = new Map<string, string[]>();
  for (const file of files) {
    const source = sources.get(file)!;
    if (!directive(source, 'use client')) continue;
    const why: string[] = [];
    if (writesToServer(source)) why.push('writes directly');
    for (const writer of writerModules) {
      if (writer !== file && importsValueFrom(source, `@/${writer.replace(/\.tsx?$/, '')}`)) why.push(`uses ${writer}`);
    }
    if (why.length) writers.set(file, why);
  }
  return writers;
}

describe('discovery of write entry points', () => {
  const writers = findWriters();
  const registered = new Set(WRITE_ENTRY_POINTS.map((entry) => entry.file));

  it('finds no client file that writes and is neither registered nor audited as no write', () => {
    const missing = [...writers].filter(([file]) => !registered.has(file) && !(file in AUDITED_NOT_WRITES));
    expect(missing.map(([file, why]) => `${file} (${why.join(', ')})`)).toEqual([]);
  });

  it('keeps no audited file that the scan does not find any more, or that is registered as well', () => {
    const stale = Object.keys(AUDITED_NOT_WRITES).filter((file) => !writers.has(file) || registered.has(file));
    expect(stale).toEqual([]);
  });

  it('gives every audited file a reason', () => {
    expect(Object.entries(AUDITED_NOT_WRITES).filter(([, reason]) => reason.trim() === '').map(([file]) => file)).toEqual([]);
  });

  it('finds the known writers, so the scan itself is not silently empty', () => {
    expect([...writers.keys()]).toEqual(expect.arrayContaining([
      'components/account/settings/ProfileSettings.tsx',
      'components/admin/AdminUserRoleControl.tsx',
      'components/home/UpdateLastSeen.tsx',
    ]));
  });
});
