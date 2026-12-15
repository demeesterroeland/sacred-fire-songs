import { describe, expect, it } from 'vitest';
import { jobNames, loadWorkflow, readRepoJson } from '../../../support/workflowContract';

// Branch rulesets as code (Epic 5.1, Story 5.1.4). The JSON files are applied with
//   gh api -X PUT  repos/<owner>/<repo>/rulesets/<id> --input .github/rulesets/main.json
//   gh api -X POST repos/<owner>/<repo>/rulesets       --input .github/rulesets/develop.json
// These tests keep the required checks in sync with the workflow job ids.

type Rule = { type: string; parameters?: Record<string, unknown> };
type Ruleset = {
  enforcement: string;
  bypass_actors: unknown[];
  conditions: { ref_name: { include: string[] } };
  rules: Rule[];
};

const load = (name: string) => readRepoJson<Ruleset>(`.github/rulesets/${name}.json`);
const rule = (rs: Ruleset, type: string) => rs.rules.find((r) => r.type === type);
const requiredCheckEntries = (rs: Ruleset) =>
  (rule(rs, 'required_status_checks')?.parameters?.required_status_checks ?? []) as {
    context: string;
    integration_id?: number;
  }[];
const requiredChecks = (rs: Ruleset) => requiredCheckEntries(rs).map((c) => c.context);
const mergeMethods = (rs: Ruleset) => rule(rs, 'pull_request')?.parameters?.allowed_merge_methods as string[];

describe.each([
  ['main', 'refs/heads/main'],
  ['develop', 'refs/heads/develop'],
])('%s ruleset', (name, ref) => {
  const rs = load(name);

  it(`targets ${ref}, is active and has no bypass actors`, () => {
    expect(rs.conditions.ref_name.include).toEqual([ref]);
    expect(rs.enforcement).toBe('active');
    expect(rs.bypass_actors).toEqual([]);
  });

  it('blocks force pushes and deletion, requires a PR with resolved threads', () => {
    expect(rule(rs, 'non_fast_forward')).toMatchObject({ type: 'non_fast_forward' });
    expect(rule(rs, 'deletion')).toMatchObject({ type: 'deletion' });
    expect(rule(rs, 'pull_request')?.parameters?.required_review_thread_resolution).toBe(true);
  });

  it('requires every ci.yml job plus pr-policy and e2e (main also e2e-release)', () => {
    const expected = [...jobNames(loadWorkflow('ci.yml')), ...jobNames(loadWorkflow('pr-lint.yml')), 'e2e'];
    // #944 review S2: only main requires e2e-release, which only a ready pull request into main reports.
    if (name === 'main') expected.push('e2e-release');
    expect(requiredChecks(rs).sort()).toEqual(expected.sort());
  });

  it('requires every check from GitHub Actions', () => {
    for (const entry of requiredCheckEntries(rs)) expect(entry, entry.context).toEqual({ context: entry.context, integration_id: 15368 });
  });

  it('requires the db check from GitHub Actions', () => {
    expect(requiredCheckEntries(rs)).toContainEqual({
      context: 'db',
      integration_id: 15368,
    });
  });

  it('never allows rebase merges', () => {
    expect(mergeMethods(rs)).not.toContain('rebase');
  });
});

describe('merge methods (Gitflow)', () => {
  it('main allows a merge commit for develop → main and squash for hotfixes', () => {
    expect(mergeMethods(load('main')).sort()).toEqual(['merge', 'squash']);
  });

  it('develop allows squash for work branches and a merge commit for the main → develop back-merge', () => {
    expect(mergeMethods(load('develop')).sort()).toEqual(['merge', 'squash']);
  });
});
