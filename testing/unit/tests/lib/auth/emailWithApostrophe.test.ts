// Chore 10.1.19 (#903), from the UX v2 cross-review (#375): an apostrophe is part of a valid e-mail address.
import { describe, expect, it } from 'vitest';
import { safeEmailParam } from '@/lib/auth/notice';
import { readOperator } from '@/lib/legal/operator';

describe('email addresses with an apostrophe', () => {
  it('can use the sign-up code', () => {
    expect(safeEmailParam("o'brien@example.org")).toBe("o'brien@example.org");
    expect(safeEmailParam('a<b@example.org')).toBe('');
  });

  it('are accepted as the operator address', () => {
    expect(readOperator({ OPERATOR_CONTACT_EMAIL: "o'brien@example.org" }).email).toBe("o'brien@example.org");
  });
});
