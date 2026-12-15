import { describe, expect, it } from 'vitest';
import { loadWorkflow, readRepoJson } from '../../../support/workflowContract';

// Chore 10.1.16 (#799): the burn-down is over, so every Cucumber profile CI
// executes is strict and its baseline is empty. The shrink-only ratchet still
// runs after the profiles that have a baseline entry (unit, seed).

interface Profile {
  format?: string[];
  strict?: boolean;
}

const profiles = readRepoJson<Record<string, Profile>>('cucumber.json');
const steps = Object.entries(loadWorkflow('ci.yml').jobs).flatMap(([job, { steps = [] }]) =>
  steps.map((step, index) => ({ job, index, run: step.run ?? '', step })),
);
const bddRuns = steps.flatMap(({ job, index, run }) =>
  [...run.matchAll(/npm run test:bdd:([\w-]+)/g)].map(([, profile]) => ({ job, index, profile })),
);
const baseline = readRepoJson<Record<string, { count: number; scenarios: string[] }>>(
  'testing/bdd/pending-baseline.json',
);
const ratcheted = bddRuns.filter(({ profile }) => profile in baseline);

describe('CI pending-scenario ratchet', () => {
  it('runs only strict Cucumber profiles', () => {
    expect(bddRuns.filter(({ profile }) => profiles[profile]?.strict !== true)).toEqual([]);
  });

  it('covers the unit profile (bdd job) and the seed profile (db job)', () => {
    expect(ratcheted.map(({ job, profile }) => `${job}:${profile}`).sort()).toEqual(['bdd:unit', 'db:seed']);
  });

  it.each(ratcheted)('$profile writes the JSON report the ratchet reads', ({ profile }) => {
    expect(profiles[profile].format).toContain(`json:reports/cucumber/${profile}.json`);
  });

  it.each(ratcheted)('$job runs the ratchet for $profile after its scenarios', ({ job, index, profile }) => {
    const ratchet = steps.find(
      (s) => s.job === job && s.run.trim() === `node scripts/cicd/lib/bddPendingRatchet.mjs ${profile}`,
    );

    expect(ratchet, `ratchet step for ${profile} in job ${job}`).toHaveProperty('step');
    expect(ratchet!.index).toBeGreaterThan(index);
    expect(ratchet!.step['continue-on-error']).toBeUndefined();
    // #934: the db job may skip it on a docs-only or draft pull request, with all its other heavy steps.
    expect([undefined, "steps.scope.outputs.heavy != 'false'"]).toContain(ratchet!.step.if);
  });

  it.each(ratcheted)('$profile has an empty committed baseline entry', ({ profile }) => {
    expect(baseline[profile]).toEqual({ count: 0, scenarios: [] });
  });
});

describe('CI runs the ratchet acceptance scenario', () => {
  it('includes @story-10.1.16 in the strict ci-gate profile of the pipeline job', () => {
    expect((profiles['ci-gate'] as { tags?: string }).tags).toContain('@story-10.1.16');
  });
});

describe('CI keeps the reports the ratchet read', () => {
  it('uploads the seed reports from the db job, also when the ratchet fails', () => {
    const upload = steps.find(
      (s) => s.job === 'db' && s.step.uses?.startsWith('actions/upload-artifact@') && String(s.step.with?.path).includes('reports/cucumber/'),
    );

    expect(upload, 'upload step in job db').toHaveProperty('step');
    // #934: not when the job skipped its heavy steps (docs-only or draft pull request): there is no report.
    expect(upload!.step.if).toMatch(/^always\(\)( && steps\.scope\.outputs\.heavy != 'false')?$/);
  });
});
