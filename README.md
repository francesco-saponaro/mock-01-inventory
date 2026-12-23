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
- **Upload Size**: 1 to 1000
- **Rejection if one bad item**: Only that item, reported with its position and the reason.
- **Same server and software repeated**: Keep newest.
- **Not reported in 30 days**: counted from lastSeen to now

## Plan

1. A skeleton that passes `pnpm check`: health route, one test, strict TypeScript and lint. (This step.)
2. Add the inventory routes one at a time, test first, with every request checked by a zod schema.
3. Add CI and protect `main`.

4. What comes in, and what do I check? the client sends a JSON body with a list called items, 1 to 1,000 of them, under 1 MB. Each item should have a host, software, version and lastSeen date. I check the list once, then each item on its own.
5. What gets rejected, and how is it reported? a bad item doesn't fail the upload. It's skipped and reported with its position and the reason.
6. Where do the rules live? one pure function, summarise(items, now). It groups items by server (host names trimmed and lowercased), keeps the newest version when the same software appears twice, and marks a server stale when it hasn't reported for more than 30 days. The current time is passed in, so tests choose it.
7. What goes out? POST /uploads returns the servers and the rejected items.
8. What am I not building today? saving uploads, login, history between uploads.

## Decisions

- Hono, because the app is a plain object that tests can call with `app.request` without starting a server.
- TypeScript 6, not 7, because typescript-eslint doesn't support 7 yet.
- ESM with NodeNext, so relative imports end in `.js`.
- Coverage uses v8 and writes text and cobertura reports, so CI can read it later.
- The rules for coding agents are in `AGENTS.md`. Agents don't switch branches (`branches: human`) and don't touch `.github/`.
- Each item checked on its own
- Newest lastSeen wins

## Limits

- The only route is `/health`. zod is installed but nothing uses it yet.
- No CI, no pre-commit hook and no secret scan yet.
- No build step. `pnpm dev` runs the source through tsx.
- No db, so nothing is stored between uploads

## Next steps

- Write the spec for the inventory routes.
- Add the GitHub Actions pipeline and a branch ruleset for `main`.
- Add a secret scan and a pre-commit hook that runs `pnpm check`.
