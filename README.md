# mock-01-inventory

A small TypeScript API built with pnpm, Hono, zod and Vitest. For now it has one route, `GET /health`.

```sh
pnpm install --frozen-lockfile
pnpm dev      # http://localhost:3000/health
pnpm check    # lint, typecheck, tests
```

## Assumptions

- Node 24 and pnpm 12 (pinned in `packageManager`).
- The API listens on port 3000. Nothing reads the port from the environment yet.
- No database. Vitest skips `*.integration.test.ts` files unless `DATABASE_URL` is set.

## Plan

1. A skeleton that passes `pnpm check`: health route, one test, strict TypeScript and lint. (This step.)
2. Add the inventory routes one at a time, test first, with every request checked by a zod schema.
3. Add CI and protect `main`.

## Decisions

- Hono, because the app is a plain object that tests can call with `app.request` without starting a server.
- TypeScript 6, not 7, because typescript-eslint doesn't support 7 yet.
- ESM with NodeNext, so relative imports end in `.js`.
- Coverage uses v8 and writes text and cobertura reports, so CI can read it later.
- The rules for coding agents are in `AGENTS.md`. Agents don't switch branches (`branches: human`) and don't touch `.github/`.

## Limits

- The only route is `/health`. zod is installed but nothing uses it yet.
- No CI, no pre-commit hook and no secret scan yet.
- No build step. `pnpm dev` runs the source through tsx.

## Next steps

- Write the spec for the inventory routes.
- Add the GitHub Actions pipeline and a branch ruleset for `main`.
- Add a secret scan and a pre-commit hook that runs `pnpm check`.
