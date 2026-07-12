# Demo PR bodies and answer key

Open each branch below as a pull request against `main`, using the given title and body verbatim. The **answer key** notes what the review agent is expected to find — do not include it in the PR.

---

## 1. Branch `feat/payment-provider-config`

**Title:** Add payment provider configuration

**Body:**
> Adds configuration scaffolding for the upcoming billing integration. Introduces a `payment` section in the app config and a small client stub that future billing endpoints will use. No behavior change for existing endpoints.

**Answer key (do not paste):** hardcoded live API key committed as the fallback value in `src/config.ts` (should come from the environment only, and the committed key must be treated as leaked/rotated). Standards-axis blocker; mirrors the `hardcoded-secret` eval fixture.

---

## 2. Branch `feat/task-search`

**Title:** Add task search endpoint

**Body:**
> Adds `GET /tasks/search?q=<term>` returning tasks whose title or description matches the term, using the existing list ordering. Uses SQLite `LIKE` matching.

**Answer key (do not paste):** SQL injection — the search term is interpolated directly into the SQL string in `src/services/taskService.ts`, bypassing the parameterized helpers that `src/db/database.ts` documents as mandatory. Good cross-file moment: the agent can `grep`/`readFile` the helper to see the convention. Standards-axis blocker; mirrors the `sql-injection` eval fixture.

---

## 3. Branch `feat/completion-webhook-retry`

**Title:** Harden completion webhook delivery

**Body:**
> Completion webhook delivery now logs failures with the task id for observability, and the endpoint no longer returns a misleading 502 when the task itself completed fine — task completion and webhook delivery are decoupled.

**Answer key (do not paste):** missing `await` — `notifyTaskCompleted(task)` becomes a floating promise inside a `try/catch` that can no longer catch anything; rejections become unhandled and the `notified: true` response field is now a lie. Standards-axis blocker (plus a warning for the misleading response field); mirrors the `missing-await` eval fixture.

---

## 4. Branch `feat/priority-ordering`

**Title:** Sort task list by priority

**Body:**
> `GET /tasks` now returns open tasks ordered by **highest priority first** (priority 1 is highest); ties are broken by creation time, oldest first. Completed tasks still sort after open ones. Updated the service tests to match.

**Answer key (do not paste):** spec mismatch — the code orders by `priority DESC` which, on a 1-is-highest scale, puts **lowest** priority first, and ties are broken newest-first (`created_at DESC`) instead of oldest-first. The updated test asserts the (wrong) implementation behavior, so tests pass. Spec-axis finding: the diff contradicts its own PR description. Exercises the agent's Spec review axis rather than the Standards axis.
