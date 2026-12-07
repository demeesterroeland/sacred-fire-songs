import { describe, expect, it } from 'vitest';
import { loadWorkflow } from '../../../support/workflowContract';

// Chore 10.1.15 (#798): pr-lint.yml compares the PR's @e2e allowlist with the base branch's and only warns when it grew.
describe('pr-lint @e2e allowlist warning', () => {
  const steps = loadWorkflow('pr-lint.yml').jobs['pr-policy'].steps ?? [];
  const step = steps.find((s) => s.run?.includes('scripts/cicd/lib/e2eAllowlistWarning.mjs'));

  it('is a step of pr-policy that cannot fail the job', () => {
    expect(step, '@e2e allowlist step in pr-policy').toHaveProperty('run');
    expect(step!['continue-on-error']).toBe(true);
  });

  it('compares with the allowlist of the base branch, passed only through env', () => {
    expect(step!.env).toEqual({ BASE_REF: '${{ github.event.pull_request.base.ref }}' });
    expect(step!.run).not.toContain('${{');
    expect(step!.run).toContain('git fetch --depth=1 origin "$BASE_REF"');
    expect(step!.run).toContain('git show FETCH_HEAD:testing/bdd/e2e-unlinked.json');
  });
});
