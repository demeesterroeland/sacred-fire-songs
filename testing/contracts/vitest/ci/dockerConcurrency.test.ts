import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { loadWorkflow } from '../../../support/workflowContract';

// Parallel image builds on the same branch race for the moving `:develop`
// tag: whichever run finishes last wins, so an older commit can end up on it.
describe('Docker image build concurrency', () => {
  const wf = loadWorkflow('docker.yml');
  const doc = parse(wf.raw) as { concurrency?: { group?: string; 'cancel-in-progress'?: unknown } };

  it('groups image builds per ref', () => {
    expect(doc.concurrency?.group).toContain('github.ref');
  });

  it('cancels an older develop build but never a release build', () => {
    const cancel = String(doc.concurrency?.['cancel-in-progress'] ?? '');
    expect(cancel).toContain("github.ref == 'refs/heads/develop'");
  });
});
