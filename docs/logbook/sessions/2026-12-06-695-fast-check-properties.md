# Chore 9.1.13, #695: property-based tests for ChordPro and transposing

## Tasks

- [x] `fast-check` as an exact devDependency
- [x] Property tests for transposing, ChordPro reading and the display parser
- [x] Red → green for every counterexample, kept as example tests too
- [ ] CI green, owner review and merge

## Walkthrough

Shared generators live in `testing/support/chordArbitraries.ts`; seed 695 and 200 runs make CI deterministic.

The properties found real bugs, each fixed test-first:

- A ChordPro line with mostly one-letter words (`E E la[C]la`) was read as a chords-above line and garbled.
- `[C7alt]`, `[Cma7]`, `[CΔ7]` alone on a line showed as comment text instead of a chord.
- Chords-above text converted twice (import, then display) put brackets inside brackets (`[C][C]`).
- A blank line below a chord line was swallowed, joining an intro to the first verse.
- `ma7` counted as a minor key, and `Ami` / `B♭ma7` did not stand in for a missing key, so the same chord was spelled differently.

Songs already stored with garbled brackets are not repaired by this change.

Not changed: a `♭`/`♯` chord that passes a natural note comes back as `b`/`#` (a natural carries no sign; the reader always transposes from the stored text). The issue asked for a `chordUtils` file name with `.properties`; the files follow the mirrored unit layout (`*.property.test.ts`).

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Chore 9.1.13 (#695)**: fast-check property tests and the five chord-handling fixes they found. (estimate) | 1.5 |
