# Foundation migration report

**Date:** 2026-12-13 · **Governing documents:** Developer Handbook v3.1, Master Plan Part 2 v5.1 (§25.2–§25.7 for layout and moving steps)
**Branch:** `chore/LUX-012-monorepo` (changes are **staged or untracked, not committed**) · **Prototype snapshot:** `prototype/vite-frontend3` @ `da1f76c` (local, **not pushed**)

No business feature was built. No file was deleted. No secret was read, written or committed.

---

> **Update 2026-12-13 (Owner decision, recorded in chat):** `apps/storefront` now holds the approved Vite UI prototype running inside a Next.js 16 shell (`src/app/[[...slug]]/ClientApp.tsx` loads `src/App.tsx` client-side; its own history router and `localStorage` store). The original Next.js pages and components are deleted from the working tree but remain in git history (`e19fe62`) and the index. The Owner chose to keep this arrangement. Sections 1, 3 and 4 below describe the earlier state. Server rendering, SEO routes and the final URL map (Part 2 §27) still have to be rebuilt on real Next.js routes. ADR-005 is updated, not yet signed.

## 1. What was decided, and the one thing that needs your approval

The repository was in the exact state Part 2 §25.7 describes: `HEAD` has the committed **Next.js 16** app in `frontend/`, and the working tree deleted it and held an uncommitted **Vite** prototype. The handbook's rule is: until ADR-005 is approved, the target is Next.js 16; the Vite prototype is kept untouched on its own branch as the design reference and ported screen by screen (§25.7, §27.6).

I followed that default. Consequences you should know:

- **`apps/storefront` contains the committed Next.js app, not the Vite prototype.** The Vite prototype is no longer in the working tree; it is intact on `prototype/vite-frontend3`, and in a plain-file backup.
- To look at the prototype side by side: `git worktree add ../luxtronics-prototype prototype/vite-frontend3`.
- **Approval needed:** ADR-005 (`docs/architecture/adr/ADR-005-frontend-baseline.md`) is the Owner gate on this choice. If you would rather keep the Vite prototype as the base, say so before development starts; the handbook (§1.2) says to decide on evidence, not on habit.

## 2. Safety nets taken before moving anything

| Net | Where |
|---|---|
| Prototype commit (Vite, 60 files) | branch `prototype/vite-frontend3`, commit `da1f76c` (local only) |
| Plain-file copy of the whole working tree (no `node_modules`, no `.git`) | sibling folder `luxtronics-premigration-backup-2026-12-13` |
| Original commit untouched | `main` @ `e19fe62` |
| Secret scan before and after (names only, never values) | clean; no `.env` files exist |

## 3. Final structure (Part 2 §25.2–§25.5)

```text
.github/            workflows (ci-frontend real; 7 manual placeholders), ISSUE_TEMPLATE/{ticket,bug}.yml, pull_request_template.md, CODEOWNERS (template), dependabot.yml
apps/storefront/    Next.js 16 (moved from frontend/), plus empty target dirs for (shop) (checkout) (info) (admin) route groups, components/*, lib/*, hooks
packages/           ui · api-client (openapi.json stub + generated schema.d.ts) · config (tsconfig, eslint, tailwind presets) · utils
backend/            pom.xml (Java 25, Boot 4.2.0, Modulith BOM) · mvnw · sunsky-client/ · app/ (LuxtronicsApplication, 7 module package-infos + shared, ModularityTests, application*.yml)
infra/              docker/compose.yml (postgres:18, minio, imgproxy, wiremock, mailpit) · terraform/{modules,envs/staging,envs/prod} · k6/ · scripts/
e2e/                package.json, playwright.config.ts, fixtures/ storefront/ admin/ a11y/
docs/               newplan.md (pointer) · ARCHITECTURE · API_CONTRACT · DATABASE_SCHEMA · TESTING · architecture/adr/ADR-001..006 · migration/ · sunsky/ · archive/ · design/ · runbooks/ · operations/ · compliance/ · api/ · v5/ · upgrade/
root                AGENTS.md (verbatim handbook §20.1) · CLAUDE.md · README.md · package.json · pnpm-workspace.yaml · pnpm-lock.yaml · turbo.json · .editorconfig · .gitattributes · .gitignore · .gitleaks.toml · .node-version · .sdkmanrc
```

Route directories under `apps/storefront/src/app` are empty on purpose (a `.gitkeep` only): no stub pages were added, so existing routes behave exactly as before.

## 4. Files migrated (moved, content unchanged unless listed in §5)

| From | To | Count |
|---|---|---|
| `frontend/**` (every tracked file) | `apps/storefront/**` (`git mv`, shown as renames) | 103 |
| `docs/plan.md`, `docs/chat2gpt.md`, `docs/chat3.md`, `docs/chat4.md` (restored from `HEAD`) | `docs/archive/` | 4 |
| `docs/1.png`…`10.png`, `docs/Screenshot 2026-11-29 065555.png` (byte-identical to `HEAD`, verified by hash) | `docs/design/reference-images/` | 11 |
| `docs/EXISTING_SITE_AUDIT.md` | `docs/migration/` | 1 |
| `docs/SUNSKY_API_COMPLETE_AUDIT.md` | `docs/sunsky/` | 1 |
| Vite prototype (`frontend/` working tree) | `prototype/vite-frontend3` branch | 60 files |

## 5. Existing files modified

| File | Change |
|---|---|
| `apps/storefront/package.json` | `name` `frontend` → `storefront` (handbook's `--filter storefront`); added script `typecheck` = `next typegen && tsc --noEmit` (Next 16 route types are generated; plain `tsc` fails without it, as before the migration) |
| `apps/storefront/.gitignore` | added `!.env.example` (otherwise `.env*` hid it) |
| `.gitignore` (root) | every original entry kept; added workspace, Maven, OpenTofu, test-output, Python and `.env.*` rules with `!.env.example` |
| `README.md` | rewritten for the new layout (was describing `frontend/` and Java 21) |

## 6. Retained in their original locations

`.agents/skills/frontend-design/SKILL.md` · `docs/Luxtronics_Part_1_…v3_1.md` · `docs/Luxtronics_Part_2_…v5_1.md` · `docs/v5/**` (including the generator and verifier scripts) · `docs/upgrade/**` · `assets/` (empty; still empty) · `apps/storefront/AGENTS.md` (the Next.js agent block; handbook says it stays).

## 7. Files created

Root and tooling configs, `.github/*`, `packages/*` (4), `backend/*` (3 POMs, wrapper, Java skeleton, config), `infra/*`, `e2e/*`, `docs/*` placeholders (4 living docs, 6 ADRs, `newplan.md` pointer, `repository-baseline.md`, this report) and 109 `.gitkeep` files for empty directories. Environment examples contain **variable names only**: `backend/.env.example`, `apps/storefront/.env.example`.

## 8. Validation (what was actually run)

| Check | Command | Result |
|---|---|---|
| Install (resolve) | `pnpm install` | ok; lockfile produced with `pnpm import` from the original `package-lock.json` (original Next 16.4.6 versions kept) |
| Install (CI-style) | `pnpm install --frozen-lockfile` | ok |
| Typecheck, 5 packages | `pnpm typecheck` | pass |
| Lint | `pnpm lint` | pass, no findings |
| Storefront production build | `pnpm build` | pass; all pre-existing routes still build (home, shop, 20 product pages, account, cart, wishlist, connect/marketplaces, info pages) |
| OpenAPI client generation | `pnpm gen:api` | ok (from empty stub) |
| Backend structure | `./mvnw verify -Djava.version=21` | **BUILD SUCCESS**; `ModularityTests` (Spring Modulith `verify()`) passes |
| Local services config | `docker compose -f infra/docker/compose.yml config -q` | valid (services were **not started**) |
| Secrets | regex scan of all files and of history on every branch | nothing found |
| Plan/handbook sync | `docs/v5/build/verify_sync_v5.py` | all four checks pass (handbook §22 identical to Part 2; handbook has not been altered) |

**Not verified, and why:**

- **Backend on Java 25.** Only JDK 21 is installed. The POM pins 25 as the handbook requires, so a plain `./mvnw verify` here fails on the compiler release; I verified with `-Djava.version=21` only. Boot 4.2.0 and Modulith 2.2.0 exist on Maven Central, but the handbook's compatibility spike T-22 (LUX-078) on Java 25 is still to do.
- **gitleaks** is not installed; only a regex scan was run. The full-history gitleaks run required by LUX-010 is still open.
- **CI workflows** were not executed (no push). `ci-frontend.yml` mirrors the local commands that passed.
- **Dev server** was not started in a browser; the production build was.
- **Vercel**: root directory must be changed to `apps/storefront` (§25.7 step 4); not done, needs your account.

## 9. Missing items (referenced by the handbook, not found)

1. **`docs/newplan.md`** (original master plan v2.0): not on disk, not in any branch's history, not in the backup. Replaced by a pointer file. If you have it, restore it to `docs/archive/newplan-v2.0.md`.
2. **Part 2 Appendix C (environment variable list) and Appendix D (local run commands)**: referenced, not in the handbook copy. `.env.example` files carry only the names the handbook actually states (`SUNSKY_API_KEY`, `SUNSKY_API_SECRET`, `SUNSKY_CREATE_ORDER_ENABLED`, `REVALIDATE_HMAC_SECRET`). `LUX_API_BASE_URL` is marked `[Proposal]`. `pnpm dev:all` exits with an explanatory message until LUX-017.
3. Backend plugins from §25.4 (Spotless, SpotBugs + FindSecBugs, JaCoCo, Flyway), `Dockerfile`, Flyway migrations, WireMock stubs, `sunsky-client` code: all ticket work (LUX-017/018/020), deliberately not started.
4. `CODEOWNERS` handles: left as a commented template; owners are your decision.

## 10. Remaining issues and actions that need your decision

| # | Item | Why it was left |
|---|---|---|
| 1 | **Rotate the Sunsky key and secret** that were exposed in chat (LUX-010) | Needs Sunsky; nothing in the repo contains them |
| 2 | Approve or change **ADR-005** (Next.js vs Vite base) | Owner decision |
| 3 | Delete `apps/storefront/package-lock.json` (handbook says to remove it after `pnpm import`) | You asked me not to delete without approval; it coexists with the root `pnpm-lock.yaml` |
| 4 | Push `prototype/vite-frontend3` (handbook §25.7 says push it; requirement R-20) | Pushing publishes code; not done without your say-so |
| 5 | Commit the migration on `chore/LUX-012-monorepo` | Left staged for your review |
| 6 | Stale `.gitkeep` files in directories that now hold real files (e.g. `backend/app/src/main/java/in/luxtronics/<module>/`, `infra/scripts/`, `docs/architecture/adr/`) | Harmless; removing is a deletion |
| 7 | Hard-coded `allowedDevOrigins: ["172.16.0.2"]` in `apps/storefront/next.config.ts` | Pre-existing; behaviour preserved |
| 8 | Scaffold SVGs and demo data in the storefront (Part 2 §27.7) | Must go before any public deploy; part of later tickets |
| 9 | Java 25 / Temurin install; confirm exact `.sdkmanrc` identifier (`java=25-tem` is a best guess) | Environment |

Temporary items outside the repository (safe to ignore, will be cleaned by the OS): the Vite prototype's old `node_modules`/`dist` and a Maven 3.9.16 copy were moved/downloaded into the session scratchpad. Both are regenerable.

## 11. How to review

```bash
git status --short --branch
git diff --cached -M --stat          # renames only: frontend/ -> apps/storefront, docs moves
git log --oneline --all --decorate   # prototype/vite-frontend3 holds the Vite snapshot
pnpm install --frozen-lockfile && pnpm typecheck && pnpm lint && pnpm build
```

Approval to proceed: once you accept §1 and §10 items 1-3, the first development step per the handbook is Phase 0 (LUX-010 to LUX-015), not features.
