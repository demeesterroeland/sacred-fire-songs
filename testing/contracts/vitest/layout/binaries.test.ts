// Chore 10.1.4 (#724): keep screenshots and other large binaries out of plain git.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = resolve(__dirname, '../../../..');

/** Maximum size for a non-LFS tracked file outside `public/`. */
export const MAX_PLAIN_GIT_BINARY_BYTES = 500 * 1024; // 500 KiB

/** Maximum total size for the pruned `docs/ux-research/screenshots/` reference archive. */
export const MAX_UX_SCREENSHOTS_TOTAL_BYTES = 25 * 1024 * 1024; // 25 MiB

/**
 * Pre-existing tracked binaries outside `public/` larger than 500 KiB that are
 * intentionally retained without Git LFS (ADR 0008 / #724). No new entries may
 * be added without an explicit ADR decision or Git LFS tracking.
 */
export const GRANDFATHERED_LARGE_FILES = new Set<string>([
  'supabase/seeds/audio/heartbeat-of-the-earth.mp3', // ~2.1 MB seed audio fixture
  'docs/screenshots/pwa_install_android.jpg', // ~603 KiB end-user PWA install guide image
  'docs/screenshots/pwa_install_ios.jpg', // ~561 KiB end-user PWA install guide image
  'docs/ux-research/screenshots/ux-v2/386/after-light/mobile/member/02-songs-search.webp', // ~540 KiB referenced in ux-v2-validation.md
  'docs/ux-research/screenshots/ux-v2/387/after-light/mobile/member/02-songs-search.webp', // ~541 KiB referenced in ux-v2-validation.md
]);

export interface TrackedFileEntry {
  path: string;
  sizeBytes: number;
  isLfs: boolean;
}

export function findLargeBinaryViolations(
  entries: TrackedFileEntry[],
  maxBytes: number = MAX_PLAIN_GIT_BINARY_BYTES,
): TrackedFileEntry[] {
  return entries.filter((entry) => {
    if (entry.path.startsWith('public/')) return false;
    // The npm lockfile is plain text that grows with every dependency, not a binary.
    if (entry.path === 'package-lock.json') return false;
    if (entry.isLfs) return false;
    if (GRANDFATHERED_LARGE_FILES.has(entry.path)) return false;
    return entry.sizeBytes > maxBytes;
  });
}

/**
 * Parses `git check-attr -z filter --stdin` output (`<path>\0filter\0<value>\0` triples).
 */
export function parseGitCheckAttrFilter(raw: string): Map<string, boolean> {
  const result = new Map<string, boolean>();
  const tokens = raw.split('\0');
  for (let i = 0; i + 2 < tokens.length; i += 3) {
    const filePath = tokens[i];
    const attrName = tokens[i + 1];
    const attrValue = tokens[i + 2];
    if (attrName === 'filter') {
      result.set(filePath, attrValue === 'lfs');
    }
  }
  return result;
}

function listTrackedFiles(): string[] {
  const out = execFileSync('git', ['ls-files', '-z'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return out.split('\0').filter(Boolean);
}

function getLfsTrackedMap(paths: string[]): Map<string, boolean> {
  if (paths.length === 0) return new Map();
  const out = execFileSync('git', ['check-attr', '-z', 'filter', '--stdin'], {
    cwd: REPO_ROOT,
    input: `${paths.join('\0')}\0`,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return parseGitCheckAttrFilter(out);
}

function collectTrackedEntries(): TrackedFileEntry[] {
  const paths = listTrackedFiles();
  const candidates = paths.filter((p) => {
    const full = join(REPO_ROOT, p);
    return existsSync(full) && statSync(full).isFile();
  });
  const lfsMap = getLfsTrackedMap(candidates);
  return candidates.map((p) => ({
    path: p,
    sizeBytes: statSync(join(REPO_ROOT, p)).size,
    isLfs: lfsMap.get(p) ?? false,
  }));
}

/**
 * Resolves explicit and shorthand screenshot paths cited in `docs/ux-research/*.md`,
 * `docs/manual/README.md`, and `docs/guides/user-guide.md`.
 */
function collectReferencedDocImages(): string[] {
  const refs = new Set<string>();

  // 1. docs/guides/user-guide.md: relative markdown image links `../screenshots/...`
  const userGuide = readFileSync(join(REPO_ROOT, 'docs/guides/user-guide.md'), 'utf8');
  for (const m of userGuide.matchAll(/!\[[^\]]*\]\((\.\.\/screenshots\/[^)]+)\)/g)) {
    refs.add(join('docs/screenshots', m[1].replace('../screenshots/', '')));
  }

  // 2. docs/ux-research/2026-11-04-ux-research.md: `references/font-size-control.png`
  const research = readFileSync(join(REPO_ROOT, 'docs/ux-research/2026-11-04-ux-research.md'), 'utf8');
  for (const m of research.matchAll(/`(references\/[^`]+\.(?:png|webp|jpe?g))`/g)) {
    refs.add(join('docs/ux-research', m[1]));
  }

  // 3. docs/manual/README.md: relative to `docs/ux-research/screenshots/mobile/`
  const manual = readFileSync(join(REPO_ROOT, 'docs/manual/README.md'), 'utf8');
  for (const m of manual.matchAll(/`((?:guest|member|admin|gatekeeper)\/[^`]+\.webp)`/g)) {
    refs.add(join('docs/ux-research/screenshots/mobile', m[1]));
  }

  // 4. docs/ux-research/ux-v2-validation.md: full paths and `…/` shorthands
  const valLines = readFileSync(join(REPO_ROOT, 'docs/ux-research/ux-v2-validation.md'), 'utf8').split('\n');
  let sectionIssue: string | null = null;
  for (let i = 0; i < valLines.length; i++) {
    const line = valLines[i];
    const hm = /^### #(\d+)\b/.exec(line);
    if (hm) sectionIssue = hm[1];
    if (/^### Validation round 1/.test(line)) sectionIssue = 'validation-1';
    if (/^### Validation round 2/.test(line)) sectionIssue = 'validation-2';
    if (i < 55) continue;

    const spans = [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
    let lineCtx: { issue: string; rest: string } | null = null;
    for (const s of spans) {
      if (s.startsWith('docs/ux-research/screenshots/ux-v2/') && s.endsWith('.webp')) {
        const rest = s.replace('docs/ux-research/screenshots/ux-v2/', '');
        const m = /^([^/]+)\/(.+)$/.exec(rest);
        if (s === 'docs/ux-research/screenshots/ux-v2/385/after-dark-01-home.webp') {
          refs.add('docs/ux-research/screenshots/ux-v2/385/after-dark/mobile/guest/01-home.webp');
        } else {
          refs.add(s);
          if (m) lineCtx = { issue: m[1], rest: m[2] };
        }
      } else if (s.startsWith('…/') && s.endsWith('.webp')) {
        const tail = s.slice(2);
        const first = tail.split('/')[0];
        if (/^(\d+|validation-\d+)$/.test(first)) {
          const rest = tail.slice(first.length + 1);
          if (first === '385' && rest === 'after-light-01-home.webp') {
            refs.add('docs/ux-research/screenshots/ux-v2/385/after-light/mobile/guest/01-home.webp');
          } else if (first === '410' && !rest.includes('/')) {
            const slug = rest.replace('after-light-', '').replace('08-song-edit-other.webp', '08-song-edit.webp');
            refs.add(`docs/ux-research/screenshots/ux-v2/410/after-light/mobile/guest/${slug}`);
          } else if (rest.includes('…/')) {
            const [pre, post] = rest.split('…/');
            // All before/after-light paths in #404 and #405 live under mobile/member/
            refs.add(`docs/ux-research/screenshots/ux-v2/${first}/${pre}mobile/member/${post}`);
          } else {
            refs.add(`docs/ux-research/screenshots/ux-v2/${tail}`);
            lineCtx = { issue: first, rest };
          }
        } else if (/^(after|before)-(light|dark)\//.test(tail)) {
          const issue = lineCtx?.issue ?? sectionIssue;
          if (issue) {
            refs.add(`docs/ux-research/screenshots/ux-v2/${issue}/${tail}`);
            lineCtx = { issue, rest: tail };
          }
        } else if (tail.startsWith('after-<light|dark>/') || tail.startsWith('before-<light|dark>/')) {
          if (sectionIssue) {
            for (const scheme of ['light', 'dark']) {
              refs.add(`docs/ux-research/screenshots/ux-v2/${sectionIssue}/${tail.replace('<light|dark>', scheme)}`);
            }
          }
        }
      } else if (s === '03-song-detail.webp' && lineCtx) {
        refs.add(join('docs/ux-research/screenshots/ux-v2', lineCtx.issue, dirname(lineCtx.rest), s));
      }
    }
  }

  return [...refs].sort();
}

describe('large binaries & screenshot contract (#724)', () => {
  it('flags a 2 MB PNG added under docs/ unless LFS-tracked', () => {
    const twoMbPng: TrackedFileEntry = {
      path: 'docs/ux-research/screenshots/untracked-2mb.png',
      sizeBytes: 2 * 1024 * 1024,
      isLfs: false,
    };
    expect(findLargeBinaryViolations([twoMbPng])).toEqual([twoMbPng]);

    const twoMbPngLfs: TrackedFileEntry = { ...twoMbPng, isLfs: true };
    expect(findLargeBinaryViolations([twoMbPngLfs])).toEqual([]);

    const twoMbPublicAsset: TrackedFileEntry = {
      path: 'public/images/large-banner.png',
      sizeBytes: 2 * 1024 * 1024,
      isLfs: false,
    };
    expect(findLargeBinaryViolations([twoMbPublicAsset])).toEqual([]);
  });

  it('does not count the text lockfile as a binary, however many dependencies it locks (#694)', () => {
    const lockfile: TrackedFileEntry = { path: 'package-lock.json', sizeBytes: 600 * 1024, isLfs: false };
    expect(findLargeBinaryViolations([lockfile])).toEqual([]);

    const nestedLookalike: TrackedFileEntry = { path: 'docs/package-lock.json', sizeBytes: 600 * 1024, isLfs: false };
    expect(findLargeBinaryViolations([nestedLookalike])).toEqual([nestedLookalike]);
  });

  it('parses git check-attr filter output for LFS status', () => {
    const raw = [
      'docs/a.png', 'filter', 'lfs',
      'docs/b.png', 'filter', 'unspecified',
      'docs/c.png', 'filter', 'unset',
      '',
    ].join('\0');
    const parsed = parseGitCheckAttrFilter(raw);
    expect(parsed.get('docs/a.png')).toBe(true);
    expect(parsed.get('docs/b.png')).toBe(false);
    expect(parsed.get('docs/c.png')).toBe(false);
  });

  it('keeps every grandfathered allowlist entry backed by a tracked file', () => {
    const tracked = new Set(listTrackedFiles());
    const missing = [...GRANDFATHERED_LARGE_FILES].filter((p) => !tracked.has(p));
    expect(missing).toEqual([]);
  });

  it('has no tracked non-LFS binary outside public/ larger than 500 KiB', () => {
    const violations = findLargeBinaryViolations(collectTrackedEntries());
    expect(
      violations.map((v) => `${(v.sizeBytes / 1024).toFixed(1)} KiB ${v.path}`),
    ).toEqual([]);
  });

  it('keeps docs/ux-research/screenshots/ pruned within the 25 MiB budget', () => {
    const screenshotBytes = collectTrackedEntries()
      .filter((e) => e.path.startsWith('docs/ux-research/screenshots/'))
      .reduce((sum, e) => sum + e.sizeBytes, 0);
    expect(screenshotBytes).toBeLessThanOrEqual(MAX_UX_SCREENSHOTS_TOTAL_BYTES);
  });

  it('resolves every referenced screenshot path in docs/', () => {
    const referenced = collectReferencedDocImages();
    expect(referenced.length).toBeGreaterThan(50);
    const missing = referenced.filter((relPath) => !existsSync(join(REPO_ROOT, relPath)));
    expect(missing).toEqual([]);
  });
});
