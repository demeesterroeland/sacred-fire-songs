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
