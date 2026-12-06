import { describe, expect, it } from 'vitest';
import { loadWorkflow, readRepoJson, repoFileExists } from '../../../support/workflowContract';

// Chore 10.1.16 (#799): CI runs the shrink-only pending-scenario ratchet after
// every non-strict Cucumber profile it executes. Strict profiles (ci-gate)
// already fail on a pending or undefined step by themselves.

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
const ratcheted = bddRuns.filter(({ profile }) => profiles[profile]?.strict !== true);

describe('CI pending-scenario ratchet', () => {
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
    expect(ratchet!.step.if).toBeUndefined();
  });

  it.each(ratcheted)('$profile has a committed baseline entry', ({ profile }) => {
    expect(repoFileExists('testing/bdd/pending-baseline.json')).toBe(true);
    const entry = readRepoJson<Record<string, { count: number; scenarios: string[] }>>(
      'testing/bdd/pending-baseline.json',
    )[profile];

    expect(entry.scenarios).toHaveLength(entry.count);
    expect(entry.scenarios).toEqual([...entry.scenarios].sort());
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
    expect(upload!.step.if).toBe('always()');
  });
});
