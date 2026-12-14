# Repository baseline (Handbook §1.1)

Captured 2026-12-13 before the structural migration. Evidence labels per Handbook §0.2. All items below were observed in the repository on this date unless marked otherwise.

## Identity

| Item | Value |
|---|---|
| Commit hash at start | `e19fe62f1ef0009663b175520f21170b9c06397e` (`main`) |
| Active branch at start | `main`, tracking `origin/main` |
| Remote | `origin` = the project's GitHub repository (not pushed to during migration) |
| Branches created | `prototype/vite-frontend3` (commit `da1f76c`, local only), `chore/LUX-012-monorepo` (the migration, uncommitted work) |
| Pre-migration file backup | sibling folder `luxtronics-premigration-backup-2026-12-13` (working tree without `node_modules` and `.git`) |

## Starting state

Exactly the state Part 2 §25.7 describes: `HEAD` held the Next.js app in `frontend/`; the working tree deleted it and held an uncommitted Vite prototype; `backend/` and `assets/` were empty; the docs had been rearranged (old chat transcripts and `plan.md` deleted from disk, new plan documents untracked).

## Frontends

| Area | Committed app at `HEAD` (Next.js) | Uncommitted prototype (Vite) |
|---|---|---|
| Framework | Next.js 16.4.6, React 19.3.0, Tailwind 4.3.3, Framer Motion, lucide-react; `--webpack` builds | Vite 6, React 19, Tailwind 4; hand-written router |
| Package name | `frontend` (renamed `storefront` by the migration) | `luxtronics-frontend3` |
| Rendering | App Router, `cacheComponents` and `partialPrefetching` enabled, static and partial prerender | client-side only |
| Features | Home, shop, 20 product pages, account, cart ("quotation bag"), wishlist, contact, info pages, marketplace/connect pages, theme toggle, currency switcher, i18n | Full demo journey (home, listing, PDP, cart, checkout, account) on 14 mock products; no theme toggle |
| Data | demo products in `src/data` | `MockProductRepository`, `localStorage` |
| Tests / lint | ESLint (`eslint-config-next`); no tests | no lint, no tests |
| Build result before migration | not run on the prototype's tree | `npm run build` passed (tsc + vite build, 60 modules) |

## Backend, database, CI, deployment

| Area | State |
|---|---|
| Backend | None. `backend/` was empty. Local JDK is 21 (plan pins 25). Maven was not installed. |
| Database and migrations | None. |
| Existing Sunsky integration | None in code. Audit documents only (`docs/sunsky/SUNSKY_API_COMPLETE_AUDIT.md`). |
| Tests | None existed anywhere. |
| CI workflows | None. |
| Deployment configuration | None in the repo. |
| `.env` files | None found. |
| Secrets in tracked/untracked files and in history of every branch | Pattern scan found none (names-only scan, 2026-12-13). A real gitleaks run is still required (LUX-010). The previously shared Sunsky pair is **still to be rotated**. |

## Keep / rework / replace (proposed, pending ADR-005)

| Area | Proposal |
|---|---|
| Committed Next.js app | **Keep** as the storefront base (`apps/storefront`) per D-09 and Part 2 §25.7. Rework later: remove demo data (§27.7), routes to the final URL map. |
| Vite prototype | **Keep as reference on its branch**; port its UI screen by screen (§27.6). Not for production. |
| `docs/` plan set (Part 1, Part 2, `v5/`, `upgrade/`) | Keep in place; the handbook references these paths. |
| Old plan and chat transcripts | Keep, now in `docs/archive/`. |
| Backend | Build new (LUX-017). Only the Maven skeleton exists. |

## Files that must not be deleted

`docs/` (all plan, handbook, v5 and upgrade material), the branch `prototype/vite-frontend3`, `docs/design/reference-images/`, `.agents/skills/frontend-design/SKILL.md`, `apps/storefront/AGENTS.md` (the Next.js agent rules block).

## Known defects and open issues found

- `apps/storefront/next.config.ts` hard-codes `allowedDevOrigins: ["172.16.0.2"]` (a developer's LAN address).
- Scaffold leftovers in `apps/storefront/public` (`next.svg`, `vercel.svg`, `globe.svg`, `file.svg`, `window.svg`) and demo content that Part 2 §27.7 requires removing before any public deploy.
- Two lockfiles in `apps/storefront` after migration: the old `package-lock.json` (kept pending approval to delete) beside the workspace `pnpm-lock.yaml` at the root.
- The handbook's generated-section tooling is present in `docs/v5/build/` (`build_part1_v5.py`, `verify_sync_v5.py`); it was left untouched and in place because the handbook references that path.
- `docs/newplan.md` (original master plan v2.0, referenced by the handbook and AGENTS.md) is absent everywhere; a pointer file replaces it.
- Handbook Appendices C (env variable list) and D (local run commands) are referenced but not in the handbook copy.
