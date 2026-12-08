import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { checkTraceability } from '../../../support/e2eTraceability';
import { REPO_ROOT, readRepoFile, readRepoJson, repoFileExists } from '../../../support/workflowContract';

// Chore 10.1.15 (#798): every `@e2e` scenario names a stable id (`@scenario:<id>`) and a Playwright test
// proves it by repeating that id in its `tag` option. Specification:
// testing/bdd/features/cicd/e2e-traceability.feature.

const roots: string[] = [];
afterAll(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

/** A throwaway repository with the given feature files and Playwright specs (path -> source). */
function repo(files: { features?: Record<string, string>; specs?: Record<string, string> }): string {
  const root = mkdtempSync(path.join(tmpdir(), 'e2e-traceability-'));
  roots.push(root);
  const write = (dir: string, entries: Record<string, string> = {}) => {
    for (const [name, source] of Object.entries(entries)) {
      const file = path.join(root, dir, name);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, source);
    }
  };
  write('testing/bdd/features', files.features);
  write('testing/e2e/tests', files.specs);
  return root;
}

const feature = (...scenarios: string[]) => `Feature: Demo\n\n${scenarios.join('\n\n')}\n`;

describe('an @e2e scenario without a Playwright test', () => {
  const unlinked = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');

  it('fails the contract and names the scenario when it is not on the allowlist', () => {
    const root = repo({ features: { 'demo.feature': unlinked } });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('demo.feature');
    expect(violations[0]).toContain('The demo opens');
    expect(violations[0]).toContain('@scenario:demo-opens');
  });
});

const SPEC_HEAD = "import { test } from '@playwright/test';\n";

describe('an @e2e scenario with a Playwright test that links to it', () => {
  const scenario = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');

  it('passes when the test names the id in its tag option', () => {
    const root = repo({
      features: { 'demo.feature': scenario },
      specs: {
        'demo/demo.spec.ts': `${SPEC_HEAD}test('the demo opens', { tag: '@scenario:demo-opens' }, async ({ page }) => {});\n`,
      },
    });

    expect(checkTraceability(root, [])).toEqual([]);
  });

  it('passes when the id is one of several tags, or on the enclosing describe', () => {
    const root = repo({
      features: {
        'demo.feature': feature(
          '  @e2e @scenario:in-array\n  Scenario: In an array\n    Then x',
          '  @e2e @scenario:in-describe\n  Scenario: In a describe\n    Then x',
        ),
      },
      specs: {
        'demo/demo.spec.ts': `${SPEC_HEAD}
test('array', { tag: ['@smoke', '@scenario:in-array'] }, async () => {});
test.describe('group', { tag: '@scenario:in-describe' }, () => {
  test('inner', async () => {});
});
`,
      },
    });

    expect(checkTraceability(root, [])).toEqual([]);
  });
});

describe('a Playwright link that points at nothing', () => {
  it('fails the contract and names the test and the unknown id', () => {
    const root = repo({
      features: { 'demo.feature': feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens') },
      specs: {
        'demo/demo.spec.ts': `${SPEC_HEAD}
test('opens', { tag: '@scenario:demo-opens' }, async () => {});

test('renamed scenario', { tag: '@scenario:demo-was-renamed' }, async () => {});
`,
      },
    });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('testing/e2e/tests/demo/demo.spec.ts:5');
    expect(violations[0]).toContain('@scenario:demo-was-renamed');
  });
});

describe('two scenarios with the same id', () => {
  it('fail the contract and name both scenarios, even when a test links to the id', () => {
    const root = repo({
      features: {
        'one.feature': feature('  @e2e @scenario:same-id\n  Scenario: First\n    Then x'),
        'two.feature': feature('  @e2e @scenario:same-id\n  Scenario: Second\n    Then x'),
      },
      specs: { 'demo.spec.ts': `${SPEC_HEAD}test('t', { tag: '@scenario:same-id' }, async () => {});\n` },
    });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('@scenario:same-id');
    expect(violations[0]).toContain('one.feature:');
    expect(violations[0]).toContain('two.feature:');
  });
});

describe('an @e2e scenario without an id tag', () => {
  it('fails the contract and asks for @scenario:<id>, whatever the allowlist says', () => {
    const root = repo({ features: { 'demo.feature': feature('  @e2e\n  Scenario: No id yet\n    Then x') } });

    const violations = checkTraceability(root, ['no-id-yet']).filter((violation) => violation.includes('No id yet'));

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('@scenario:<id>');
  });
});

describe('the allowlist of unlinked scenarios', () => {
  const scenario = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');
  const link = `${SPEC_HEAD}test('opens', { tag: '@scenario:demo-opens' }, async () => {});\n`;

  it('lets a listed scenario stay unlinked', () => {
    const root = repo({ features: { 'demo.feature': scenario } });

    expect(checkTraceability(root, ['demo-opens'])).toEqual([]);
  });

  it('fails when a listed scenario is now linked, until it is removed from the list', () => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': link } });

    const violations = checkTraceability(root, ['demo-opens']);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('demo-opens');
    expect(violations[0]).toMatch(/linked.*remove/i);
    expect(checkTraceability(root, [])).toEqual([]);
  });

  it('fails when a listed id belongs to no @e2e scenario any more', () => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': link } });

    const violations = checkTraceability(root, ['demo-opens', 'deleted-scenario']);

    expect(violations.join('\n')).toMatch(/deleted-scenario.*no @e2e scenario/);
  });
});

// Characterisation of the parser: these cases already held when the contract was written.
describe('which scenarios the contract covers', () => {
  const ids = (root: string) => checkTraceability(root, []).map((violation) => /@scenario:([\w.-]+)/.exec(violation)?.[1]);

  it('covers every scenario under a Feature or a Rule tagged @e2e, and only those', () => {
    const root = repo({
      features: {
        'feature.feature': `@e2e\nFeature: All e2e\n\n  @scenario:from-feature\n  Scenario: Inherits from the feature\n    Then x\n`,
        'rule.feature': `Feature: Some e2e

  Rule: Browser rule
    @e2e
    Scenario: Own tag
      Then x

  Rule: Unit rule
    @unit @scenario:not-e2e
    Scenario: Not covered
      Then x

  @e2e
  Rule: Tagged rule
    @scenario:from-rule
    Scenario: Inherits from the rule
      Then x
`,
      },
    });

    const violations = checkTraceability(root, []);

    expect(violations.some((violation) => violation.includes('Own tag') && violation.includes('<id>'))).toBe(true);
    expect(ids(root)).toEqual(expect.arrayContaining(['from-feature', 'from-rule']));
    expect(violations.join('\n')).not.toContain('not-e2e');
  });

  it('asks one link for a scenario outline, however many example rows it has', () => {
    const outline = `Feature: Outline

  @e2e @scenario:roles-see-notice
  Scenario Outline: A <role> sees the notice
    Then the <role> sees it

    Examples:
      | role      |
      | member    |
      | musician  |
      | guest     |
`;
    const unlinked = repo({ features: { 'outline.feature': outline } });
    const linked = repo({
      features: { 'outline.feature': outline },
      specs: {
        'roles.spec.ts': `${SPEC_HEAD}
for (const role of ['member', 'musician', 'guest']) {
  test(\`\${role} sees the notice\`, { tag: '@scenario:roles-see-notice' }, async () => {});
}
`,
      },
    });

    expect(ids(unlinked)).toEqual(['roles-see-notice']);
    expect(checkTraceability(linked, [])).toEqual([]);
  });

  it('covers an outline whose Examples block carries the @e2e tag', () => {
    const root = repo({
      features: {
        'examples.feature': `Feature: Examples\n\n  @scenario:examples-tagged\n  Scenario Outline: Tagged on its examples\n    Then <x>\n\n    @e2e\n    Examples:\n      | x |\n      | 1 |\n`,
      },
    });

    expect(ids(root)).toEqual(['examples-tagged']);
  });
});

describe('a tag the contract cannot read', () => {
  it('fails when a test builds its tag at run time instead of writing a string literal', () => {
    const root = repo({
      specs: {
        'demo.spec.ts': `${SPEC_HEAD}
const TAG = '@scenario:demo-opens';
for (const theme of ['light', 'dark']) {
  test(\`opens (\${theme})\`, { tag: \`@scenario:demo-\${theme}\` }, async () => {});
}
test('constant', { tag: TAG }, async () => {});
`,
      },
    });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(2);
    expect(violations[0]).toContain('testing/e2e/tests/demo.spec.ts:5');
    expect(violations[1]).toContain('testing/e2e/tests/demo.spec.ts:7');
    expect(violations.join('\n')).toMatch(/string literal/);
  });
});

// Playwright takes the body as argument 2 or 3 and ignores the rest: with the options written twice it calls the second
// options object as the body, so the real body (and a `test.fixme` in it) never runs. `--list` and lint accept the call.
describe('a call that passes its body after the third argument', () => {
  it.each([
    ['test', "test('opens', { tag: '@scenario:demo-opens' }, { tag: '@scenario:demo-opens' }, async () => {});"],
    [
      'test.describe',
      "test.describe('group', { tag: '@scenario:demo-opens' }, {}, () => {\n  test('opens', async () => {});\n});",
    ],
  ])('fails the contract and names the %s call', (callee, declaration) => {
    const root = repo({
      features: { 'demo.feature': feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens') },
      specs: { 'demo.spec.ts': `${SPEC_HEAD}${declaration}\n` },
    });

    const violations = checkTraceability(root, []).filter((violation) => violation.includes('argument 4'));

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain(`testing/e2e/tests/demo.spec.ts:2 passes the body of ${callee}(...)`);
  });
});

// A test under `test.fixme(true, '#<issue>: …')` is a known app bug (#811, #812): the test is skipped, so
// it proves nothing yet. Its link stays in place, and the scenario stays on the allowlist until the quarantine goes.
describe('a quarantined Playwright test', () => {
  const scenario = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');
  const quarantined = `${SPEC_HEAD}
test('opens', { tag: '@scenario:demo-opens' }, async () => {
  test.fixme(true, '#811: the demo does not open');
});
`;

  it('does not prove its scenario: the scenario must be on the allowlist, and the issue is named', () => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': quarantined } });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('The demo opens');
    expect(violations[0]).toMatch(/quarantined.*#811/);
  });

  it('lets the scenario stay on the allowlist while the quarantine lasts', () => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': quarantined } });

    expect(checkTraceability(root, ['demo-opens'])).toEqual([]);
  });
});

// A `test.fixme(true, '#<issue>: …')` outside every test and describe (or in a file-level hook) skips the whole file.
describe('a quarantine at the top of a spec file', () => {
  const scenario = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');

  it.each([
    ["test.fixme(true, '#811: the whole file');\ntest('opens', { tag: '@scenario:demo-opens' }, async () => {});", 'file level'],
    ["test.beforeEach(async () => {\n  test.fixme(true, '#811: the whole file');\n});\ntest('opens', { tag: '@scenario:demo-opens' }, async () => {});", 'file-level hook'],
    ["test.describe('group', () => {\n  test.beforeEach(async () => {\n    test.fixme(true, '#811: the group');\n  });\n  test('opens', { tag: '@scenario:demo-opens' }, async () => {});\n});", 'describe-level hook'],
  ])('proves nothing, as a quarantine inside the test does (%#: %s)', (declaration) => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': `${SPEC_HEAD}${declaration}\n` } });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatch(/quarantined.*#811/);
  });

  it('does not reach tests that carry no link, and a condition that is not literally true quarantines nothing', () => {
    const root = repo({
      features: { 'demo.feature': scenario },
      specs: {
        'demo.spec.ts': `${SPEC_HEAD}
test.fixme(process.env.CI === 'x', '#811: sometimes');
test('opens', { tag: '@scenario:demo-opens' }, async () => {});
`,
      },
    });

    expect(checkTraceability(root, [])).toEqual([]);
  });
});

describe('a test declared as skipped', () => {
  const scenario = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');

  it.each([
    ["test.fixme('opens', { tag: '@scenario:demo-opens' }, async () => {});", 'test.fixme'],
    ["test.skip('opens', { tag: '@scenario:demo-opens' }, async () => {});", 'test.skip'],
    ["test.describe.skip('group', { tag: '@scenario:demo-opens' }, () => {\n  test('opens', async () => {});\n});", 'test.describe.skip'],
    ["test.describe('group', { tag: '@scenario:demo-opens' }, () => {\n  test.fixme(true, '#812: whole group');\n  test('opens', async () => {});\n});", '#812'],
  ])('proves nothing: %s', (declaration, reason) => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': `${SPEC_HEAD}${declaration}\n` } });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain(reason);
  });

  it('is outweighed by a second test that runs and carries the same id', () => {
    const root = repo({
      features: { 'demo.feature': scenario },
      specs: {
        'demo.spec.ts': `${SPEC_HEAD}
test.fixme('narrow', { tag: '@scenario:demo-opens' }, async () => {});
test('wide', { tag: '@scenario:demo-opens' }, async () => {});
`,
      },
    });

    expect(checkTraceability(root, [])).toEqual([]);
  });

  it('does not count a tagged describe without tests as a link', () => {
    const root = repo({
      features: { 'demo.feature': scenario },
      specs: { 'demo.spec.ts': `${SPEC_HEAD}test.describe('empty', { tag: '@scenario:demo-opens' }, () => {});\n` },
    });

    expect(checkTraceability(root, [])).toHaveLength(1);
  });
});

describe('a scenario with two @scenario tags', () => {
  it('fails the contract instead of ignoring the second id', () => {
    const root = repo({
      features: { 'demo.feature': feature('  @e2e @scenario:first-id @scenario:second-id\n  Scenario: Two ids\n    Then x') },
      specs: { 'demo.spec.ts': `${SPEC_HEAD}test('t', { tag: '@scenario:first-id' }, async () => {});\n` },
    });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('Two ids');
    expect(violations[0]).toMatch(/2 @scenario tags.*first-id.*second-id/);
  });
});

// The full-suite job runs only the two headless projects (`grepInvert: /@headed/`), and the pull request job runs
// `--grep @smoke` in every project. So a `@headed` test without `@smoke` runs in no CI job and proves nothing (#798 review).
describe('a test that only the @headed projects run', () => {
  const scenario = feature('  @e2e @scenario:demo-opens\n  Scenario: The demo opens\n    Then it opens');

  it.each([
    ["test('opens @headed', { tag: '@scenario:demo-opens' }, async () => {});", 'in its title'],
    ["test('opens', { tag: ['@headed', '@scenario:demo-opens'] }, async () => {});", 'in its tag list'],
    ["test.describe('Recording @headed', () => {\n  test('opens', { tag: '@scenario:demo-opens' }, async () => {});\n});", 'in the title of its describe'],
    ["test.describe('Recording', { tag: '@headed' }, () => {\n  test('opens', { tag: '@scenario:demo-opens' }, async () => {});\n});", 'in the tag of its describe'],
  ])('proves nothing, and the contract names the project filter (%#: %s)', (declaration) => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': `${SPEC_HEAD}${declaration}\n` } });

    const violations = checkTraceability(root, []);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain('The demo opens');
    expect(violations[0]).toMatch(/@headed.*no CI job/);
  });

  it.each([
    ["test('opens @smoke @headed', { tag: '@scenario:demo-opens' }, async () => {});"],
    ["test('opens', { tag: ['@headed', '@smoke', '@scenario:demo-opens'] }, async () => {});"],
    ["test.describe('Recording @headed', () => {\n  test('opens @smoke', { tag: '@scenario:demo-opens' }, async () => {});\n});"],
    ["test.describe('Recording @smoke', () => {\n  test('opens @headed', { tag: '@scenario:demo-opens' }, async () => {});\n});"],
  ])('counts when it is also @smoke: the pull request job runs it in the headed projects (%#)', (declaration) => {
    const root = repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': `${SPEC_HEAD}${declaration}\n` } });

    expect(checkTraceability(root, [])).toEqual([]);
  });

  it('lets the scenario stay on the allowlist, and is outweighed by a headless test with the same id', () => {
    const headed = `${SPEC_HEAD}test('opens @headed', { tag: '@scenario:demo-opens' }, async () => {});\n`;
    const both = `${headed}test('opens headless', { tag: '@scenario:demo-opens' }, async () => {});\n`;

    expect(checkTraceability(repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': headed } }), ['demo-opens'])).toEqual([]);
    expect(checkTraceability(repo({ features: { 'demo.feature': scenario }, specs: { 'demo.spec.ts': both } }), [])).toEqual([]);
  });
});

// Playwright filters tests by regular expression over title and tags (`--grep @smoke`, `grepInvert: /@headed/`).
// An id without a second `@` can never match them, so a link never changes which tests run where.
describe('the shape of a scenario id', () => {
  it.each(['Capital', 'with_underscore', 'a:b', 'ends-Upper', '-leading-dash'])('rejects %s', (id) => {
    const root = repo({ features: { 'demo.feature': feature(`  @e2e @scenario:${id}\n  Scenario: Odd id\n    Then x`) } });

    expect(checkTraceability(root, [id]).filter((violation) => violation.includes('not a valid'))).toHaveLength(1);
  });

  it.each(['6.1.24-bottom-bar', 'bug-623-magic-link', 'i18n-01-english'])('accepts %s', (id) => {
    const root = repo({ features: { 'demo.feature': feature(`  @e2e @scenario:${id}\n  Scenario: Fine id\n    Then x`) } });

    expect(checkTraceability(root, [id])).toEqual([]);
  });
});

// The repository itself. testing/bdd/e2e-unlinked.json lists the @e2e scenarios that no Playwright test proves
// yet. It can only shrink: link a spec (and delete the entry) or write the missing spec; never add an entry.
describe('the repository: every @e2e scenario is proven by a Playwright test', () => {
  const ALLOWLIST = 'testing/bdd/e2e-unlinked.json';
  const allowlist: { count: number; scenarios: string[]; reasons?: Record<string, string> } = JSON.parse(readRepoFile(ALLOWLIST));

  it('lists each unlinked scenario once, sorted, with a count that matches', () => {
    expect(allowlist.scenarios).toEqual([...new Set(allowlist.scenarios)].sort());
    expect(allowlist.count).toBe(allowlist.scenarios.length);
  });

  // #798: "the test fails when the list grows". The list can only be edited by hand, so the number it may not exceed
  // is written here as well: growing the list takes a visible change to this constant, which review can refuse, and
  // the `pr-policy` job warns about it (scripts/cicd/lib/e2eAllowlistWarning.mjs). Shrinking lowers it again.
  // 25 when the list was first written; the review of #823 moved 7 scenarios whose links were false or partial to it.
  const CEILING = 1;

  it('does not grow: the list is exactly as long as the ceiling above', () => {
    expect(allowlist.scenarios.length, 'the allowlist grew: write the test instead of listing the scenario').toBeLessThanOrEqual(CEILING);
    expect(CEILING, 'the allowlist shrank: lower CEILING to its new length').toBeLessThanOrEqual(allowlist.scenarios.length);
  });

  // The reason says what is missing, so the next PR writes the missing assertion and not a spec that exists.
  it('gives each listed scenario a reason, and no reason to an unlisted scenario', () => {
    const reasons = allowlist.reasons ?? {};

    expect(Object.keys(reasons).sort()).toEqual(allowlist.scenarios);
    for (const [id, reason] of Object.entries(reasons)) expect(reason.trim().length, id).toBeGreaterThan(30);
  });

  it('has no unlinked scenario outside the allowlist, no dangling link and no stale entry', () => {
    expect(checkTraceability(REPO_ROOT, allowlist.scenarios)).toEqual([]);
  });
});

// The two acceptance scenarios of the issue run in the strict ci-gate profile, so a change to the contract that
// breaks the behaviour they describe fails the pipeline job and not only this file.
describe('the acceptance scenarios run in the ci-gate profile', () => {
  const FEATURE = 'testing/bdd/features/cicd/e2e-traceability.feature';
  const feature = () => (repoFileExists(FEATURE) ? readRepoFile(FEATURE) : '');
  const tagged = (name: string) =>
    new RegExp(`@story-10\\.1\\.15 @ci-contract\\n\\s*Scenario: ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\n`);

  it('includes @story-10.1.15 in the strict ci-gate profile', () => {
    const profiles = readRepoJson<Record<string, { tags?: string; strict?: boolean }>>('cucumber.json');

    expect(profiles['ci-gate'].strict).toBe(true);
    expect(profiles['ci-gate'].tags).toContain('@story-10.1.15');
  });

  it('specifies "An @e2e scenario without a Playwright test fails the build"', () => {
    expect(feature()).toMatch(tagged('An @e2e scenario without a Playwright test fails the build'));
  });

  it('specifies "The allowlist only shrinks"', () => {
    expect(feature()).toMatch(tagged('The allowlist only shrinks'));
  });

  // Chore 10.1.17 (#838): the acceptance scenarios of the gaps found in the review of #823.
  it.each([
    'A file-level quarantine proves nothing',
    'A scenario with two ids fails the build',
    'A pull request that grows the allowlist is reported',
  ])(
    'specifies "%s" in the ci-gate profile',
    (name) => {
      const profiles = readRepoJson<Record<string, { tags?: string }>>('cucumber.json');

      expect(profiles['ci-gate'].tags).toContain('@story-10.1.17');
      expect(feature()).toContain(`@story-10.1.17 @ci-contract\n  Scenario: ${name}\n`);
    },
  );
});
