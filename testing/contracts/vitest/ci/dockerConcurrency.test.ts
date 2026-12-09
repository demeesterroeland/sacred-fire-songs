import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { loadWorkflow } from '../../../support/workflowContract';

// Parallel image builds on the same branch race for the moving `:develop`
// tag: whichever run finishes last wins, so an older commit can end up on it.
describe('Docker image build concurrency', () => {
  const wf = loadWorkflow('docker.yml');
  const doc = parse(wf.raw) as { concurrency?: { group?: string; 'cancel-in-progress'?: unknown } };

  it('serialises image builds per ref (one group per branch or tag, not per run)', () => {
    expect(doc.concurrency?.group).toBe('docker-${{ github.ref }}');
  });

  it('cancels only an older develop push build; releases and manual builds are never cancelled', () => {
    expect(doc.concurrency?.['cancel-in-progress']).toBe(
      "${{ github.event_name == 'push' && github.ref == 'refs/heads/develop' }}",
    );
  });
});

// #933: e2e.yml now runs on a push to main, so a docker step that waited for it
// would make every main image wait for (and fail with) the sharded full suite.
// Image gating is redesigned in #699 (build once, promote).
describe('Docker image build does not wait for E2E', () => {
  const wf = loadWorkflow('docker.yml');

  it('has no step that polls or watches the e2e.yml workflow', () => {
    const steps = Object.values(wf.jobs).flatMap((job) => job.steps ?? []);
    for (const step of steps) {
      expect(step.run ?? '', step.name ?? 'unnamed step').not.toMatch(/e2e\.yml|gh run watch/);
    }
  });
});
