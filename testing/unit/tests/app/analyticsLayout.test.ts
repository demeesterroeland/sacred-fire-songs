// Issue #967: the root layout is the one place that knows whether the visitor is signed in, so it owns the tag.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const layout = readFileSync('app/layout.tsx', 'utf8');

describe('root layout and the analytics tag', () => {
  it('renders <AnalyticsScript /> once, told whether a user is signed in', () => {
    expect(layout).toMatch(/import AnalyticsScript from ["']@\/components\/common\/AnalyticsScript["']/);
    expect(layout.match(/<AnalyticsScript\b/g)).toHaveLength(1);
    expect(layout).toMatch(/<AnalyticsScript signedIn=\{sessionUser !== null\} \/>/);
  });

  it('does not put the analytics settings in the page: no NEXT_PUBLIC_ANALYTICS or window injection', () => {
    expect(layout).not.toMatch(/NEXT_PUBLIC_ANALYTICS/);
    expect(layout).not.toMatch(/window\.ANALYTICS/);
  });
});
