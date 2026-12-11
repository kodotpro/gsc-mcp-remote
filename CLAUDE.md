# CLAUDE.md

Google Search Console MCP server (fork of Suganthan's GSC MCP), hosted at
https://gsc.k-o.pro/mcp. TypeScript → CommonJS, Node ≥20, Express 5, MCP SDK,
googleapis, zod. Stdio, Streamable HTTP and per-user MCP OAuth (SQLite via
`node:sqlite`). Architecture and conventions: see CONTRIBUTING.md.

## Work model (Claude ↔ Gemini)

1. The user describes a change in Claude Duet.
2. Claude writes a task file at `.tasks/YYYY-MM-DD-slug.md` (`.tasks/` is
   gitignored) with these sections:
   - **Goal** — what changes and why, in one or two sentences.
   - **Context** — what Gemini needs to know about the code involved.
   - **Files** — files to touch.
   - **Steps** — ordered implementation steps.
   - **Acceptance** — verifiable criteria for done.
   - **Tests** — exact commands to run.
   - **Don't touch** — files, behaviour and areas out of scope.
   - **Review** — left empty; Claude fills it in after reviewing the diff.
3. The user runs it with Gemini in Antigravity.
4. Claude reviews the diff against Acceptance, runs the checks below, and
   records the verdict in Review. Fixes go into a new task file that links the
   old one; a reviewed task file is never edited further.
5. Exception: small review findings (up to ~10 changed lines) Claude fixes
   itself during review, without a new task file or Antigravity round, and
   notes them in Review. Features and bigger changes still go to Gemini.
   Commit, merge and deploy rules below are unchanged.

## Rules

- Push, merge to `main` and production deploy each need the user's explicit
  yes. Local commits are fine.
- The repo is public: no secrets, tokens, private plans or internal numbers in
  code, commits, PR titles or descriptions, or issues.
- `submit_url` (Indexing API `urlNotifications.publish`) and `submit_sitemap`
  (`sitemaps.submit`) write to Google. Never call them against a real account
  in tests or manual checks; use the faked client the suites use.

## Commands

```bash
npm ci                                   # node_modules is not checked in
npm run typecheck && npm run build && npm test
```

- `npm test` runs seven credential-free suites in `scripts/check-*.mjs` against
  `dist/`, so build first. `check-oauth` skips itself when `node:sqlite` is
  unavailable (OAuth mode needs Node 24+).
- CI (`.github/workflows/build.yml`): Node 20/22/24, same steps, plus
  `npm audit --omit=dev --audit-level=high`.
- Local OAuth rehearsal: `npm run try:oauth`.

## Deploy (production: gsc.k-o.pro) — needs the user's explicit yes

No CI deploy. On the VPS (CloudPanel + Docker, see docs/self-hosting.md):

```bash
git pull && docker compose --profile backup up -d --build
```

Check with `curl -s http://127.0.0.1:8787/healthz`. Without `--profile backup`
Litestream silently stops replicating the OAuth database.

## Gotchas

- `.gitignore` ignores `*.json` except package.json, package-lock.json,
  tsconfig.json and manifest.json: a new JSON file is silently untracked.
- `dist/` is gitignored; `npm run build` also copies `src/fonts`, `src/img`,
  `src/app-view` via `scripts/copy-assets.mjs`; Docker ships only `dist/`.
- CommonJS output: no `import.meta.url` (use `__dirname`); import the SDK's
  auth modules statically (see CONTRIBUTING.md).
- Tools reach Google only via `getSearchConsoleClient()` / `resolveSiteUrl()` in
  `src/auth.ts`; never `google.options()` (process-global, breaks per-user mode).
- Adding a tool: update counts in `scripts/check-tools.mjs`, README tables,
  the count in `package.json` and `manifest.json`, and docs in
  `src/site-content.ts`.
- Version: bump `package.json`, `manifest.json` and `src/version.ts`
  together; release notes go in CHANGELOG.md and the README changelog.
