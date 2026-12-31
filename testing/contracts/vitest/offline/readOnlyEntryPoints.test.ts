// Story 4.3.7 (#363): offline the app is read-only. A list of every write entry point (lib/offline/writeEntryPoints.ts)
// says where the app saves something; each of them has to ask useOfflineReadOnly() or useOfflineMode(), directly or through a helper.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { READ_ONLY_HELPERS, WRITE_ENTRY_POINTS } from '@/lib/offline/writeEntryPoints';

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
    expect(layout).toContain('<OfflineModeProvider>');
    expect(layout).toContain('<OfflineBanner />');
  });
});
