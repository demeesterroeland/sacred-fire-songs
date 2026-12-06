const NOT_IMPLEMENTED = new Set(['pending', 'undefined']);

/**
 * Pending and undefined scenarios of a Cucumber JSON report. The id has no line
 * number, so editing a feature file above a scenario does not "add" one.
 *
 * @returns {{ id: string, location: string }[]}
 */
export function pendingScenarios(report) {
  return report.flatMap((feature) =>
    (feature.elements ?? [])
      .filter((s) => (s.steps ?? []).some((step) => NOT_IMPLEMENTED.has(step.result?.status)))
      .map((s) => ({ id: `${feature.uri} :: ${s.name}`, location: `${feature.uri}:${s.line}` })),
  );
}

function groupById(pending) {
  const byId = new Map();
  for (const { id, location } of pending) byId.set(id, [...(byId.get(id) ?? []), location]);
  return byId;
}

const countOf = (list, id) => list.filter((item) => item === id).length;

const BASELINE_FILE = 'testing/bdd/pending-baseline.json';

/**
 * Fails on a pending scenario that is not in the baseline, and on a baseline
 * entry that is no longer pending, so the baseline can only shrink.
 *
 * @param {string} profile cucumber.json profile
 * @param {{ count: number, scenarios: string[] }} baseline entry of the profile
 * @param {{ id: string, location: string }[]} pending
 */
export function checkRatchet(profile, baseline, pending) {
  const current = groupById(pending);
  const ids = pending.map((p) => p.id).sort();
  const added = [...current].filter(([id, locations]) => locations.length > countOf(baseline.scenarios, id));
  const removed = [...new Set(baseline.scenarios)].filter((id) => countOf(baseline.scenarios, id) > countOf(ids, id));
  const consistent = baseline.count === baseline.scenarios.length;

  const lines = [`BDD pending ratchet "${profile}": ${pending.length} pending or undefined scenarios, baseline ${baseline.count}`];
  for (const [id, locations] of added) lines.push(`  new pending: ${id} (${locations.join(', ')})`);
  for (const id of removed) lines.push(`  no longer pending: ${id}`);
  if (!consistent) lines.push(`  broken baseline: "count" is ${baseline.count} but "scenarios" lists ${baseline.scenarios.length}`);

  if (added.length > 0) {
    lines.push('Implement the new scenarios. For a renamed or moved scenario, rename its entry in the baseline.');
  } else if (removed.length > 0 || !consistent) {
    const entry = JSON.stringify({ count: ids.length, scenarios: ids }, null, 2);
    lines.push(`Replace "${profile}" in ${BASELINE_FILE} with:\n"${profile}": ${entry}`);
  }

  return { ok: added.length === 0 && removed.length === 0 && consistent, message: lines.join('\n') };
}
