# LUXTRONICS

Indian e-commerce platform for consumer electronics, supplied from the Sunsky catalogue. Customers browse a Luxtronics-owned catalogue (never Sunsky directly); a Java backend syncs and prices supplier data; a Next.js storefront renders it.

This repository follows **Developer Handbook v3.1** and **Master Project Plan (Part 2) v5.1** in `docs/`.

> **Status: foundation only.** The structure, tooling and placeholders are in place. No new business features are built yet. The storefront in `apps/storefront` is the approved Vite UI prototype running client-side inside a Next.js 16 shell (see `docs/migration/foundation-migration-report.md`); the original Next.js pages are in git history. The backend is a compiling skeleton with no business code.

## Tech stack

| Layer | Technology |
|---|---|
| Storefront and admin | Next.js 16, React 19, Tailwind CSS 4, TypeScript. The staff console is the `(admin)` route group of the same app, served only on `admin.luxtronics.in` |
| Shared TypeScript | pnpm workspaces + Turborepo: `@lux/ui`, `@lux/api-client`, `@lux/config`, `@lux/utils` |
| Backend | Java 25, Spring Boot 4.2, Spring Modulith (seven modules plus `shared`), Maven multi-module |
| Database | PostgreSQL 18, Flyway migrations (none yet) |
| Local services | Docker Compose: Postgres, MinIO, imgproxy, WireMock, Mailpit |
| Infrastructure | OpenTofu (placeholder), GitHub Actions |
| Tests | JUnit and ArchUnit/Modulith (backend), Vitest (planned), Playwright (`e2e/`) |

## Project structure

```text
luxtronics/
├── AGENTS.md                  Project rules for contributors and AI assistants (read first)
├── CLAUDE.md                  Points to AGENTS.md
├── README.md                  This file
├── package.json               Workspace root: dev, build, lint, typecheck, gen:api scripts
├── pnpm-workspace.yaml        Workspaces: apps/*, packages/*, e2e
├── pnpm-lock.yaml
├── turbo.json                 Task graph and caching
├── .editorconfig · .gitattributes · .gitignore
├── .gitleaks.toml             Secret-scanning rules, incl. the Sunsky key/secret rule
├── .node-version              Pinned Node.js
├── .sdkmanrc                  Pinned JDK (Temurin 25)
│
├── .agents/skills/frontend-design/   Frontend design skill notes (kept from the original project)
├── .github/
│   ├── workflows/             ci-frontend.yml (active); ci-backend, e2e-pr, deploy-backend,
│   │                          nightly, security, infra, k6 (manual placeholders)
│   ├── ISSUE_TEMPLATE/        ticket.yml, bug.yml
│   ├── pull_request_template.md · CODEOWNERS (template) · dependabot.yml
│
├── apps/
│   └── storefront/            Next.js 16 app (www.luxtronics.in)
│       ├── package.json · next.config.ts · tsconfig.json · eslint.config.mjs · postcss.config.mjs
│       ├── AGENTS.md          Next.js agent rules block
│       ├── .env.example       Variable names only
│       ├── public/
│       │   ├── brand/         Reserved for logo, emblem, favicons
│       │   ├── flags/ · images/{brand,products}/   Existing assets (demo)
│       │   └── *.svg          Scaffold leftovers, to be removed before a public deploy
│       └── src/
│           ├── app/                       Routes (App Router)
│           │   ├── layout.tsx · page.tsx · globals.css · favicon.ico
│           │   ├── [slug]/ shop/ products/[slug]/ cart/ account/ wishlist/ contact/
│           │   │   connect/ marketplaces/[channel]/        Existing routes, unchanged
│           │   ├── (shop)/        Target: c/ p/ d/ b/ collections/ guides/ search/ marketplaces/   (empty)
│           │   ├── (checkout)/    Target: cart/ request/[requestNo]/ checkout/success/[orderNo]/   (empty)
│           │   ├── (info)/        Target: [page]/ for policy and info pages                         (empty)
│           │   ├── (admin)/admin/ Target: staff console (mirror, products, pricing, requests, orders,
│           │   │                  supplier-orders, receiving, inventory, shipments, returns, fraud,
│           │   │                  customers, coupons, content, seo, sync, reports, settings, login) (empty)
│           │   ├── track/ privacy-request/ sitemap_index.xml/ sitemaps/[file]/ api/{health,revalidate}/  (empty)
│           ├── components/
│           │   ├── home/ layout/ product/ catalogue/ providers/ ui/     Existing components
│           │   └── listing/ search/ cart/ request/ checkout/ account/ content/ seo/ admin/ui/   (empty)
│           ├── data/              Demo products and homepage content (to be removed before launch)
│           ├── lib/               cn, i18n, motion, products, tokens; admin/ and i18n/ reserved
│           ├── hooks/             (empty)
│           └── types/             product.ts
│
├── packages/
│   ├── ui/                    @lux/ui          Shared components and tokens (placeholder)
│   ├── api-client/            @lux/api-client  openapi.json snapshot + generated src/schema.d.ts
│   ├── config/                @lux/config      tsconfig/{base,nextjs}.json, eslint/, tailwind/theme.css
│   └── utils/                 @lux/utils       INR/IST, GSTIN, pincode, phone, Zod schemas (placeholder)
│
├── backend/                   Java 25 · Spring Boot 4.2 · Maven
│   ├── pom.xml · mvnw · mvnw.cmd · .mvn/wrapper/ · .env.example
│   ├── sunsky-client/         Plain Java library (no Spring): signing, HTTP, parsing, safe ZIP reader
│   │   └── src/{main/java/in/luxtronics/sunsky/{model,images}, test/{java,resources/fixtures}}
│   └── app/                   Spring Modulith application, roles `api` and `worker`
│       ├── Dockerfile         Not yet created
│       └── src/
│           ├── main/java/in/luxtronics/
│           │   ├── LuxtronicsApplication.java
│           │   ├── shared/        Money, ids, clocks, problem types; events/ and config/
│           │   ├── supplier/      Sunsky gateway, mirror, sync jobs, supplier orders
│           │   ├── catalog/       Areas: catalog, media, search, content, seo, enrichment (Growth)
│           │   ├── pricing/       Areas: pricing, tax
│           │   ├── commerce/      Areas: cart, checkout, payment, order
│           │   ├── fulfillment/   Areas: fulfillment, inventory
│           │   ├── customer/      Areas: customer, notification
│           │   └── ops/           Areas: admin, reporting
│           ├── main/resources/    application.yml + api / worker / local / staging / prod profiles,
│           │                      db/migration/, templates/{invoice,email}/, prompts/enrichment/v1/
│           └── test/              ModularityTests.java, resources/application-test.yml,
│                                  resources/wiremock/{sunsky,razorpay,shiprocket,msg91}/
│
├── infra/
│   ├── docker/                compose.yml (local), compose.observability.yml, postgres/init/
│   ├── terraform/             OpenTofu: modules/, envs/{staging,prod}/  (placeholders)
│   ├── k6/                    Load-test scenarios (placeholders) and lib/
│   └── scripts/               export-openapi.sh, seed-local.sh, sanitize-fixtures.ts,
│                              build-redirect-map.ts  (placeholders)
│
├── e2e/                       Playwright: playwright.config.ts, fixtures/, storefront/, admin/, a11y/
│
├── assets/                    Brand and design assets (currently empty)
│
└── docs/
    ├── Luxtronics_Part_1_Developer_Implementation_Handbook_v3_1.md   Engineering handbook
    ├── Luxtronics_Part_2_Complete_Master_Project_Plan_v5_1.md        Master plan
    ├── newplan.md             Pointer to the master plan (original v2.0 text not found)
    ├── ARCHITECTURE.md · API_CONTRACT.md · DATABASE_SCHEMA.md · TESTING.md   Living docs (placeholders)
    ├── architecture/adr/      ADR-001 … ADR-006 (proposed, not approved)
    ├── migration/             foundation-migration-report.md, repository-baseline.md, EXISTING_SITE_AUDIT.md
    ├── sunsky/                SUNSKY_API_COMPLETE_AUDIT.md
    ├── archive/               Superseded plan and chat transcripts
    ├── design/reference-images/   Design screenshots
    ├── runbooks/ · operations/ · compliance/ · api/    Filled in as the project proceeds
    ├── v5/                    Decision, risk and traceability registers, plus doc build scripts
    └── upgrade/               Audit and re-audit documents behind the plan
```

"(empty)" folders contain only a `.gitkeep`; they mark where the handbook says code will go.

## Getting started

| Tool | Version | Notes |
|---|---|---|
| Node.js | see `.node-version` | |
| pnpm | 12.29.0 | `corepack enable`, or `npx pnpm@12.29.0 <command>` |
| JDK | 25 (Temurin) | backend only; see `.sdkmanrc` |
| Docker | recent | local services |

```bash
pnpm install                 # install the TypeScript workspace
pnpm dev                     # storefront at http://localhost:3000
pnpm lint
pnpm typecheck
pnpm build
cd backend && ./mvnw verify  # needs JDK 25
docker compose -f infra/docker/compose.yml up -d    # Postgres 18, MinIO, imgproxy, WireMock, Mailpit
```

`pnpm dev:all` (storefront + backend + services in one command) is not available until the backend skeleton exists (LUX-017).

Copy a `.env.example` to `.env` (untracked) only for local values. Never commit real values.

## Rules that matter on day one

- **No secrets in the repository.** `.env.example` files list variable names only; `.gitleaks.toml` blocks Sunsky credentials.
- **Never call Sunsky `createOrder`.** Use WireMock only (see `AGENTS.md`).
- The Sunsky key and secret that were shared in chat **must be rotated** (LUX-010) before any real credential is used.
- The frontend never calls Sunsky; all supplier access is server-side.
- Do not build Growth or Scale items while a Launch item is unfinished.

## Where things came from

- The uncommitted Vite prototype (`luxtronics-frontend3`) is preserved on the local git branch `prototype/vite-frontend3` as the design and behaviour reference to port from, screen by screen.
- Details of what moved and why: `docs/migration/foundation-migration-report.md`.

## Key documents

1. `AGENTS.md` for project rules.
2. `docs/migration/foundation-migration-report.md` for the current state and open decisions.
3. Developer Handbook v3.1 for how to build, and Master Plan v5.1 for what to build.
