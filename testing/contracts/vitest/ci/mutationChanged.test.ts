import { describe, expect, it } from 'vitest';
import { inScope } from '../../../../scripts/cicd/lib/mutationChanged.mjs';
import { readRepoJson } from '../../../support/workflowContract';

/**
 * Warning-only mutation check of the lines a pull request changes (Story 9.1.12, #694).
 * The nightly full run (mutation.test.ts) stays as it is.
 */
const { mutate } = readRepoJson<{ mutate: string[] }>('stryker.config.json');

describe('mutation check on changed lines: scope', () => {
  it.each(['lib/chordUtils.ts', 'lib/chordProParsing.ts', 'lib/songs/stanzas.ts', 'lib/songs/deep/er.ts', 'lib/i18n/index.ts'])(
    'takes %s, as the nightly run does (stryker.config.json is the only list)',
    (file) => {
      expect(inScope(file, mutate)).toBe(true);
    },
  );

  it.each(['lib/songs/serverQueries.ts', 'lib/songs/fetchSong.ts', 'lib/i18n/server.ts'])('honours the `!` exclusion of %s', (file) => {
    expect(inScope(file, mutate)).toBe(false);
  });

  it.each(['lib/auth/redirect.ts', 'lib/songs/README.md', 'testing/unit/tests/lib/songs/stanzas.test.ts', 'app/page.tsx'])(
    'leaves out %s',
    (file) => {
      expect(inScope(file, mutate)).toBe(false);
    },
  );

  it('applies the patterns in order, like Stryker', () => {
    expect(inScope('lib/a.ts', ['!lib/a.ts', 'lib/*.ts'])).toBe(true);
    expect(inScope('lib/a.ts', ['lib/*.ts', '!lib/a.ts'])).toBe(false);
  });
});
