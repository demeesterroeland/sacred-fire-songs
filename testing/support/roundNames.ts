/**
 * Chore 10.1.19 (#903): a test file is named after what it tests, not after the release or review round that asked
 * for it. Used by the layout contracts for the BDD, browser and unit tests.
 */
const NUMBER = /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|fourth|fifth)$/;

/** `validationRound3Review.test.tsx` → `['validation', 'round', '3', 'review', 'test', 'tsx']` */
function words(name: string): string[] {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Za-z])(\d)/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function namesARound(name: string): boolean {
  return words(name).some((word, i, all) => {
    const next = all[i + 1] ?? '';
    if (word === 'repro') return true;
    if (word === 'ux') return next === 'v' && NUMBER.test(all[i + 2] ?? '');
    if (word === 'round') return NUMBER.test(next);
    if (word === 'validation' || word === 'review') return next === 'round' || NUMBER.test(next);
    return false;
  });
}
