/**
 * Hooks for testing/bdd/features/offline/offline-library.feature (Epic 4.3, #357).
 *
 * Scenarios tagged @wip have no step code yet: every one of their steps is
 * registered below as a pending step, so Cucumber reports them as pending, never
 * as passed (and never as undefined, which would fail the run). When a story is
 * built, it adds real step definitions test-first and replaces @wip and the planned
 * tag of its scenarios by @unit or @e2e; the pending stand-ins then disappear.
 * Step texts are story specific on purpose: they must not collide with the
 * steps of the other feature files (all steps share one global registry).
 */
import { Before, After, Given } from '@cucumber/cucumber';
import { readFileSync } from 'node:fs';
import { AstBuilder, GherkinClassicTokenMatcher, Parser, compile } from '@cucumber/gherkin';
import { IdGenerator } from '@cucumber/messages';
import type { World } from '@cucumber/cucumber';
import type { IDBFactory } from 'fake-indexeddb';
import { installFreshIndexedDb } from '../../support/offlineLibraryHarness';

export interface OfflineLibraryState {
  idb: IDBFactory;
}
export type OfflineLibraryWorld = World & { offlineLibrary: OfflineLibraryState };

Before({ tags: '@offline-library' }, function (this: OfflineLibraryWorld) {
  this.offlineLibrary = { idb: installFreshIndexedDb() };
});

After({ tags: '@offline-library' }, function () {
  delete (globalThis as { indexedDB?: unknown }).indexedDB;
});

const FEATURE_PATH = 'testing/bdd/features/offline/offline-library.feature';

/**
 * Unique step texts of the @wip scenarios, with Scenario Outline examples expanded. A text that a built scenario uses
 * too already has its real step, so it gets no stand-in.
 */
function wipStepTexts(): string[] {
  const ids = IdGenerator.uuid();
  const parser = new Parser(new AstBuilder(ids), new GherkinClassicTokenMatcher());
  const doc = parser.parse(readFileSync(FEATURE_PATH, 'utf8'));
  const pickles = compile(doc, FEATURE_PATH, ids);
  const planned = new Set<string>();
  const built = new Set<string>();
  for (const pickle of pickles) {
    const texts = pickle.tags.some((tag) => tag.name === '@wip') ? planned : built;
    for (const step of pickle.steps) texts.add(step.text);
  }
  return [...planned].filter((text) => !built.has(text));
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Step texts that another feature's steps already define for real (develop's
 * steps/auth/guest-draft.steps.ts owns "I sign out"). Registering a pending stand-in
 * for them too makes the step ambiguous, so they are left out here. The @wip
 * scenarios stay pending through their other, story specific steps.
 * Story 4.3.4 (library wipe on identity change): when it removes @wip, "I sign
 * out" binds to develop's step, which only checks the song draft cleanup. Then
 * either extend that shared step with the library wipe or give the Examples row
 * an offline specific text, and drop the entry here.
 */
const DEFINED_ELSEWHERE = new Set(['I sign out']);

for (const text of wipStepTexts().filter((t) => !DEFINED_ELSEWHERE.has(t))) {
  // Given/When/Then are interchangeable keywords in Cucumber's registry.
  Given(new RegExp(`^${escapeRegExp(text)}$`), function () {
    return 'pending';
  });
}
