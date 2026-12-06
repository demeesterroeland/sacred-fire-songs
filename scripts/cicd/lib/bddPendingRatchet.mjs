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

/**
 * @param {string} profile cucumber.json profile
 * @param {{ count: number, scenarios: string[] }} baseline entry of the profile
 * @param {{ id: string, location: string }[]} pending
 */
export function checkRatchet(profile, baseline, pending) {
  const added = [...groupById(pending)].filter(([id, locations]) => locations.length > countOf(baseline.scenarios, id));
  const lines = [`BDD pending ratchet "${profile}": ${pending.length} pending or undefined scenarios, baseline ${baseline.count}`];
  for (const [id, locations] of added) lines.push(`  new pending: ${id} (${locations.join(', ')})`);
  return { ok: added.length === 0, message: lines.join('\n') };
}
