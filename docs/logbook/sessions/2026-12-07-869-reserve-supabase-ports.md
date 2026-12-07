# #869: the Supabase ports are reserved in CI

## Tasks

- [x] Contract test for every job that runs `supabase start` (red, green)
- [x] `db`, `e2e` and `e2e-full` reserve ports 54320 to 54329 before they start the stack
- [x] A failed start lists the connections on those ports
- [ ] Merge

## Walkthrough

`supabase start` failed at random on a GitHub runner with "address already in use". The Supabase ports lie in the range Linux hands out to outgoing connections (32768 to 60999), so any such connection could hold one. Each job now adds the ports to `net.ipv4.ip_local_reserved_ports` first, keeping what the runner already reserved. What held the port in the earlier failures is not known; if it happens again, the job log shows it. The contract test in `testing/contracts/vitest/ci/supabasePorts.test.ts` looks at all workflows, so a new job that starts Supabase needs the same steps.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Fix/CI (10.1, #869)**: reserve the Supabase ports, contract test. (estimate) | 0.5 |
