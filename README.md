# taskflow-api

A small task-management REST API. This repository is the **review target** for the AI code review agent demo: its pull-request branches contain deliberately planted defects that the agent is expected to find.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/tasks` | List tasks (open first, oldest first) |
| POST | `/tasks` | Create a task (`title`, optional `description`, `priority` 1–5) |
| GET | `/tasks/:id` | Fetch one task |
| POST | `/tasks/:id/complete` | Mark done and deliver the completion webhook |
| DELETE | `/tasks/:id` | Delete a task |

## Running

```bash
pnpm install
pnpm dev          # start with watch mode on :3000
pnpm test         # vitest unit tests
pnpm typecheck    # tsc --noEmit
```

Configuration is environment-driven (see `src/config.ts`): `PORT`, `DB_PATH` (defaults to in-memory SQLite via `node:sqlite`), `WEBHOOK_URL`, `WEBHOOK_TIMEOUT_MS`.

## Conventions

- All SQL goes through the parameterized helpers in `src/db/database.ts`. Never interpolate request input into SQL text.
- Configuration values come from the environment via `src/config.ts`. No credentials in source.
- Route handlers stay thin; behavior lives in `src/services/`.

## Demo PR branches

See `demo/PR_BODIES.md` for the pull-request titles/descriptions to use when opening each seeded branch as a PR, and the answer key of planted defects.
