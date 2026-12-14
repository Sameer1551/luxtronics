# Luxtronics: Complete Architecture Deep-Dive Report

**Status:** documentation only. No application source, dependency, package version, migration, workflow or deployment was changed. Nothing was built, linted, typechecked or tested. Two documents were extended (additions only) and this report was created.

**Related documents:** `docs/BACKEND_ARCHITECTURE_BLUEPRINT.md` (new sections 19 to 29), `docs/FRONTEND_ARCHITECTURE_BLUEPRINT.md` (new sections 15 to 24). Their shared integration section (CAI.1 to CAI.16) is byte-identical in both files (checked, Part 14).

Evidence labels used throughout: **READ** (opened and read), **LISTED** (names or headings only), **RAN** (a command was executed and its output read), **NOT** (not inspected). Decision labels follow the blueprints: `[Confirmed]`, `[Decision]`, `[Assumption]`, `[Proposal]`, `[Open]`.

---

## Part 1. Purpose, scope and method

The brief asked for research and documentation only: enrich the two blueprints with a file-by-file catalogue of what exists, bootstrap and call chains, security (including a CSP analysis that does not accept `unsafe-inline` for convenience), performance/SEO/testing, a per-use-case Redis/Valkey evaluation, jobs and events, the Sunsky integration, a threat register, failure scenarios, a technology decision register, an L/G/S classification, ten Mermaid diagram types, a shared cross-application integration section, and this report.

Method, in the phases requested: (1) discovery of the repository, CI, infrastructure and documents; (2) dependency investigation (import graph of the storefront; registry checks for versions); (3) design of the additions; (4) integration into the two blueprints by **appending** sections (no renumbering; TOCs extended); (5) checks (Part 14); (6) this report. A working discovery register was kept outside the repository during the work.

Preservation: every original line of both blueprints is still present, in order (3,573 of 3,573 backend lines; 1,833 of 1,833 frontend lines; zero lines removed or modified). Corrections to earlier statements are listed as corrections (backend 19.3, frontend 15.3), with the original text left in place.

## Part 2. What changed

| File | Change |
|---|---|
| `docs/BACKEND_ARCHITECTURE_BLUEPRINT.md` | TOC extended; sections 19 to 29 appended (about 820 added lines) |
| `docs/FRONTEND_ARCHITECTURE_BLUEPRINT.md` | TOC extended; sections 15 to 24 appended (about 760 added lines) |
| `docs/LUXTRONICS_COMPLETE_ARCHITECTURE_DEEP_DIVE_REPORT.md` | This file (new) |

Both blueprints show as modified and uncommitted in `git status`. No commit was made. Pristine copies of the originals are outside the repository (scratchpad).

## Part 3. Sources inspected

| Source | Depth |
|---|---|
| Repository: root config, `backend/` (poms, application class, 8 `package-info.java`, `ModularityTests`, `application*.yml`, `.env.example`, empty resource dirs), `infra/` (compose, scripts, k6, terraform), `.github/` (8 workflows, dependabot, CODEOWNERS, gitleaks), `packages/*`, `e2e/`, `apps/storefront` (all 37 TS/TSX files, config, CSS, `public/` listing) | READ. The storefront import graph was computed by script (RAN) |
| Plan v5.1 | Headings; §18, §22, §23 READ in full |
| `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md`, `docs/v5/04_RISK_REGISTER.md` | READ in full |
| `docs/v5/03_SUNSKY_VERIFICATION_REGISTER.md` | First ~40 lines (F1 to F23) |
| `docs/v5/07_FINAL_QUALITY_AUDIT.md` | §6 and §7 |
| `docs/upgrade/11_RED_TEAM_CHALLENGE.md` | §2, §8, §11, §12 |
| `docs/sunsky/SUNSKY_API_COMPLETE_AUDIT.md` | §1, §3, §5, §6.6, §11, §12, §17, §18, §19, §24, §28 |
| Bundled Next docs `apps/storefront/node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` | READ (CSP analysis) |
| Both existing blueprints | READ in full |

## Part 4. Sources not inspected or only partly inspected

| Source | State |
|---|---|
| Plan §21, §28 to §31, §33 to §38; appendices other than C | **NOT read** |
| Handbook v3.1 bodies | **LISTED** (headings) only |
| `docs/upgrade/05_ARCHITECTURE_CHALLENGE.md` and other `docs/upgrade/*` | LISTED / NOT read |
| `docs/v5/03` after line 40, `docs/v5/05`, `docs/v5/06` | NOT read |
| `docs/sunsky/SUNSKY_API_COMPLETE_AUDIT.md` sections other than those listed in Part 3 | NOT read |
| Any live Sunsky, Razorpay, MSG91, SES, Cloudflare or AWS account or API | Not touched (by rule) |

Every statement that depends on these is labelled `[Open]` or not made.

## Part 5. Repository reality (what exists versus what the documents describe)

| Area | Reality (READ) |
|---|---|
| Backend | A skeleton: 55 lines of Java in 10 files (1 application class, 8 `package-info.java`, 1 test). No controller, service, repository, migration or table. `application*.yml` are empty except the application name. `ModularityTests` exists but **no CI workflow runs it** |
| Infrastructure | `compose.yml` (postgres:18, minio, imgproxy:latest, wiremock, mailpit) is real; observability compose is empty; scripts and k6 are placeholders; `infra/terraform` is `.gitkeep` |
| CI | Only `ci-frontend.yml` runs (install `--frozen-lockfile`, lint, typecheck, build; **no tests**). Seven other workflows are `workflow_dispatch` placeholders |
| Packages | `api-client` has an empty-paths OpenAPI stub and a types-only index; `ui` and `utils` are placeholders; `config` has tsconfig bases and a Tailwind theme |
| Storefront | 37 files, 8,098 lines, a client-only demo (`ssr:false` catch-all) with 14 mock products. No file calls any backend. State (cart, wishlist, user, orders, reviews) lives in `localStorage` |
| Docs | `newplan.md`, `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE_SCHEMA.md`, `TESTING.md` and ADR-001 to 006 are stubs. The two blueprints are the only written architecture beyond the Plan |

## Part 6. Gaps

| # | Gap | Where recorded |
|---|---|---|
| G-1 | No enforcement of module boundaries in CI | Backend 29 (QR-1), 25.4 |
| G-2 | No tests of any kind for the application; no frontend test runner | X-34; backend 25.4; frontend 19.3, 21.3 |
| G-3 | No OpenAPI export, so the typed client cannot be generated | Shared CAI.3 |
| G-4 | `docs/*` stubs prevent AGENTS rule 11 from being followed | Backend 20.5 |
| G-5 | No CSP or security headers on the storefront | Frontend 18.1 |
| G-6 | No `proxy.ts`, no `/api/revalidate`, no error/not-found boundaries | Frontend 17.2, B.3 |
| G-7 | Gaps in the Plan's endpoint list (sitemaps/redirects, return-photo upload, public keys, pincode) | Already P-SEO-1, P-RET-1, P-CFG-1, P-EDGE-1 in the canon |
| G-8 | Sources listed in Part 4 | Part 4 |

## Part 7. Proposed files

The proposed Java packages, controllers, services, repositories, frontend routes and components are listed in the existing sections B.2 and B.3 (backend) and B.3 to B.5 (frontend), and are all marked `NEW` / `PROPOSED — NOT YET IMPLEMENTED`. The deep-dive added no new file names beyond: `AreaBoundaryTest`, `NoLiveCreateOrderTest`, `NoSecretInLogsTest`, `NoSupplierFieldInPublicDto`, `rm_*` read views (X-25), a revalidation sender and outbox table, and (frontend) `SafeHtml`, `proxy.ts`. None exists. The master integration matrix (shared CAI.15) maps each Launch feature to its proposed files, endpoints, tables, jobs, controls and tests.

## Part 8. Conflicts with the Plan, Handbook and between sources

New in this deep-dive (full text in backend 19.4 and frontend 15.4):

| ID | Summary | Resolution |
|---|---|---|
| X-29 | Plan §23.3 item 4 (Valkey holds hot read models) vs D-06 and §22.2 (no Valkey before Scale) | D-06 / §22.2; Tech-lead ADR needed |
| X-30 | `HttpProductRepository` endpoints and "Meilisearch" comment vs §26.2 and D-07 | Plan; stub removed |
| X-31 | Supplier price, supplier id, fake MRP and discount in the client bundle | Remove before any public deploy; DTO allow-list |
| X-32 | Eight Unsplash hot-links | Remove |
| X-33 | `framer-motion` and `lucide-react` declared but never imported; `next/image` and `next/link` unused | Decide at LUX-038 |
| X-34 | CI has no test step | Gates listed (backend 25.4) |
| X-35 | Seeded demo cart; `Math.random` order ids | Removed; server generates numbers |
| X-36 | Library coordinates (JobRunr Boot-4 starter name, Testcontainers 2.x, springdoc 3.x) | At LUX-078 |
| X-37 | Handbook not re-read | Treated as superseded (X-20) |

Corrections to earlier blueprint statements: backend COR-1 to COR-6 (including **X-27 resolved in practice** because `4.2.0` is the current release, and **Q-H3 partially answered** by Plan §18.2). Frontend COR-F1 to COR-F3.

Still open from before and needing a human: X-22 (revalidation profile, test pending), X-23 (CSP), X-25 (reporting views), X-26 (request-number format).

Plan items **not changed**: no decision D-01 to D-46, no requirement REQ-01 to REQ-55, no business rule was altered.

## Part 9. Security findings

| # | Finding | Severity | Where |
|---|---|---|---|
| S-1 | Supplier cost and supplier id are present in the storefront demo bundle | High if the demo is ever deployed publicly | X-31; QF-3 |
| S-2 | No CSP and no security headers | High before launch | Frontend 18 |
| S-3 | Money computed in the browser | High (design must not ship) | CAI.7; QF-4 |
| S-4 | `dangerouslyAllowSVG: true` | Medium | X-18 |
| S-5 | Fonts from Google at runtime | Medium (privacy, CSP surface) | QF-10 |
| S-6 | `localStorage` holds cart/orders/user | Medium | Frontend 17.5 |
| S-7 | Unsigned Sunsky callback | Known; mitigated by design (hint only) | TH-16 |
| S-8 | Secret scanning configured but not wired into CI | Medium | TH-01 |
| S-9 | `imgproxy:latest` unpinned in compose | Medium (supply chain, local) | QR-5 |

CSP position: Nonce-everywhere breaks the cached-page design (Next docs, READ). `'unsafe-inline'` is **not accepted** as a permanent answer. The preferred direction is an experimental SRI + strict-header approach on cached families and nonces on dynamic ones, **subject to a spike that has not been run** (frontend 18.3). The full threat register is backend section 23 (TH-01 to TH-22, likelihood/impact are `[Assumption]`, not measured).

## Part 10. Redis / Valkey decisions

Decision: **no Redis or Valkey at Launch** (D-06, Plan §22.2). Fifteen possible uses were evaluated one by one (backend section 22): sessions, rate limits, OTP, idempotency, job queue, locks, page cache, cart, price/availability, search, pub/sub, revalidation batching, flags, Sunsky throttle state, report caches. **None requires it at Launch.** Four (rate limiting under contention, a multi-instance read cache, a price read model with TTL ≤ 60 s re-verified at checkout, and Sunsky throttle state with more than one worker) are Scale-tier candidates, each with a measurable trigger. Idempotency keys, carts, OTP and money state must never live in Redis (correctness). Cost is recorded as a reason to defer and is **not quantified** (pricing `[Open]`). Plan §23.3 item 4 conflicts (X-29) and needs a Tech-lead ADR.

Not recommended anywhere in the design: Kafka or other brokers, Elasticsearch/OpenSearch, Kubernetes, microservices, GraphQL, JPA/Hibernate (conflicts with D-03).

## Part 11. Technology and version verification

Registry existence was checked (RAN), not compatibility.

- npm: all storefront and tooling versions in frontend 15.2 exist. `typescript` latest is 7.0.2 while the repo uses `^5`.
- Maven Central (`maven-metadata.xml`; the search index was stale and was ignored): Spring Boot parent 4.2.0 (current release), Spring Modulith BOM 2.2.0, JobRunr 9.1.0 with a **separate** `jobrunr-spring-boot-4-starter`, ShedLock 7.12.0, Flyway 13.14.0, springdoc 3.3.0, Testcontainers 2.0.5 (module names changed), Bucket4j 8.23.0, Spring Session JDBC 4.2.0, Micrometer CloudWatch 1.18.0, plugins and libraries listed in backend 25.2.
- **WireMock:** the only 4.x line is `4.0.0-beta.44`; latest stable is `3.13.2`. A beta test dependency is a decision, not a default (TD-7).
- **Sentry:** the Boot-4 starter's latest is `9.0.0-alpha.1`, an alpha.
- **Not proven:** that any of these work together on Java 25 with Spring Boot 4.2.0. Spike T-22 (LUX-078) remains required.

## Part 12. Risks

| # | Risk | Impact | Mitigation in the design |
|---|---|---|---|
| RK-1 | The only written architecture is two unapproved blueprints; no ADR has been ratified | Teams may build on unreviewed assumptions | Tech-lead and Owner ratification (backend 25.5) |
| RK-2 | CSP option C relies on an experimental Next feature not tested with this app | Rework or a weaker CSP | Time-boxed spike with pass/fail criteria |
| RK-3 | Beta/alpha libraries (WireMock 4, Sentry Boot-4) | Instability | Prefer stable versions; decision TD-7 / TD-8 |
| RK-4 | No backend CI means boundary violations cannot fail a build today | Architecture erosion | First backend CI ticket |
| RK-5 | Demo code or mock data deployed publicly | Margin leak, fake claims | Do not deploy; remove before any public deploy |
| RK-6 | Unread Plan sections (§21, §28 to §31, §33 to §38) may contain rules that change the design | Late rework | Part 14 remaining work |
| RK-7 | Sunsky unknowns (S-05, S-06, S-13, S-14, S-17 to S-19, S-34) | Sync correctness, quota, ordering | Designed for either answer; carried as `[Open]` |
| RK-8 | Single-AZ and one worker at Launch (C-42) | Availability within the 99.5 % SLO | Owner decision |

## Part 13. Open decisions needing a human

Owner and professionals: the existing list in backend 18.3 and frontend 14.3 (C-02, C-03, C-04, C-23, C-37, C-38, C-39, C-41, C-42, C-44; Sunsky answers S-05, S-06, S-13, S-14, S-17 to S-19, S-31, S-34; the customs broker, CA, compliance and counsel items).

Tech lead (architecture): X-22 test, **X-23 CSP strategy**, X-25 reporting views, X-26 request-number format, **X-29 Valkey wording**, bundler flag (OD-F1), TypeScript major (OD-F2), fate of unused dependencies (X-33), WireMock stable vs beta (TD-7), Sentry vendor (TD-8), permission names (Q-H3 remainder), OTP and cookie lifetimes, and the REQ-BE-1..9 and REQ-FE-1..5 rows proposed for Plan §24.6.

## Part 14. Verification checks performed and remaining work

### 14.1 Checks that were actually run

| Check | Result |
|---|---|
| Original content preserved | Every original line of both blueprints is present, in order, after the edits (a line-by-line subsequence check over 3,573 and 1,833 lines); zero lines removed |
| Shared section identical | The text from `> Added by the architecture deep-dive` to the end of CAI.16 is byte-identical in both files (equal strings, equal SHA-256 prefix) |
| Mermaid parse (Mermaid 12.4.1 with jsdom, installed outside the repository) | Backend 33 blocks, 0 failed; frontend 19 blocks, 0 failed. This verifies syntax, not visual quality. The first pass found 8 failures in diagrams written during this work (semicolons inside sequence messages; parentheses in node labels); they were fixed and the check re-run |
| Paths cited as existing | Every path catalogued as EXISTS was tested with `[ -e ]`. One was wrong (a generated file path) and was corrected in the new text; both generated paths are git-ignored and untracked |
| Line counts | Storefront total (8,098) re-counted with `wc -l`; an earlier script count was one too high per file and was corrected |
| Registry checks | See Part 11 |

### 14.2 Not run, therefore not claimed

Application build, lint, typecheck, unit/integration/e2e tests, load tests, accessibility audits, Lighthouse, security scans, Flyway migration, Docker compose startup, any real or sandbox call to Sunsky, Razorpay, MSG91 or SES, and any verification that the proposed dependency set compiles on Java 25.

### 14.3 Remaining work for later independent validation

1. Read Plan §21, §28 to §31, §33 to §38, the Handbook bodies, `docs/upgrade/05`, and the unread parts of `docs/v5/03`, `05`, `06`, then re-check the conflict registers.
2. Run spike T-22 (LUX-078): Boot 4.2.0 + Java 25 + Modulith 2.2.0 + JobRunr 9.1.0 + Flyway 13.14.0 + Testcontainers 2.0.5 compile and pass a smoke test.
3. Run the CSP spike (option C) and the X-22 revalidation-profile test (LUX-040).
4. Have the Tech lead walk the call chains (backend 21) and the master integration matrix (CAI.15) against Plan §26.2 and §8.3.
5. Have a security reviewer challenge the threat register (backend 23), whose likelihood and impact ratings are unmeasured.
6. Validate the failure matrix (backend 24, frontend 20) with fault-injection tests once code exists.
7. After the first code lands, regenerate the existing-file catalogues (backend 20, frontend 16) from the repository so they stay true.
8. Ratify or reject the ADR index entries (backend 25.5, frontend 21.4).
