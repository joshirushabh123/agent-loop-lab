---
name: reproduce-prod-failure
description: Use when fixing a bug reported by the production monitor (an issue titled "Production checks failing" or labeled source:monitor). Reproduces each failing check as a test before any fix.
---

# Reproduce a production failure before fixing it

1. Read the report table in the issue. For each ❌ row, note Request, Expected and Got.
2. Find the route for that request in `src/`.
3. Before editing anything in `src/`, add a test in `test/` that sends the same request
   and asserts the Expected value.
4. Run `npm test`. The new test must fail, and its actual value must match "Got".
   If it passes, or fails with a different value, you have not reproduced the bug:
   re-read the report before changing code.
5. Only now fix `src/`, then run `npm test` again.
6. In the PR body, paste the failing assertion from step 4 as evidence.