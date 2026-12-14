# AGENTS.md — rules for AI coding assistants

> Source: Developer Handbook v3.1 §20.1 (project rules are generated from Part 2 §31.4). Copied verbatim; edit the handbook and Part 2 first, then this file.
> `CLAUDE.md` points here. The Next.js-specific agent block for the storefront lives in `apps/storefront/AGENTS.md`.

You are contributing to Luxtronics, a production-oriented Indian ecommerce
platform integrated with the Sunsky supplier catalogue.

Before editing:
1. Read the relevant section of the master plan (docs/newplan.md) and the ticket.
2. Read the relevant architecture decision records.
3. Inspect the actual repository and current git status.
4. Identify the smallest safe scope for this task.
5. Do not assume old plan details match the current code.

Project rules (the single list; identical to Part 2 section 31.4):
# BEGIN GENERATED from Part 2 section 31.4
1. Read the relevant section of `docs/newplan.md` and the ticket before writing code.
2. Respect module boundaries:
   - seven modules plus `shared`, each with areas (§8.3, D-42);
   - only facades and `shared.events` across modules;
   - never another module's or another area's internals or tables.
3. Never put a secret in code, tests, fixtures, logs, docs or commit messages. Use the names in Appendix C.
4. Never call Sunsky `createOrder`. In tests and local runs always use WireMock. At Launch the live call does not exist in the build at all (supplier orders are placed by a person on Sunsky's website, D-40); the connector exists only for tests until a Growth ticket (LUX-084) and the Owner's recorded approval (§A6).
5. Write the tests first for money, tax, signing, publishing and permissions.
6. For Next.js, read `node_modules/next/dist/docs/` first. Version 16 differs from older examples.
7. Don't edit generated files (`packages/api-client/src/schema.d.ts`). Regenerate them.
8. Database changes only through new Flyway migrations, following expand and contract.
9. No fake reviews, scarcity or urgency in UI or seed data (§21, row 10).
10. Ask before destructive git operations or data migrations.
11. Update `ARCHITECTURE.md`, `API_CONTRACT.md`, `DATABASE_SCHEMA.md` or the runbooks when your change affects them.
12. Never copy customer, order or bill data (names, addresses, phone numbers) from a Sunsky or any other live response into the repository, a fixture or a log. Use synthetic data.
13. Launch has guest checkout and OTP order lookup only: no passwords, no customer accounts, no COD (D-41, §A13). Do not build Growth or Scale items before the Launch items in §A13 are complete.
14. The staff console is the `(admin)` route group, reachable only on `admin.luxtronics.in` (D-10). Never add an admin route to a public host.
15. Every ticket names the REQ rows in §24.6 it satisfies, and its tests carry those names. Add a REQ row before adding a feature.
16. Never state a supplier or provider capability as fact without an evidence label (§A0.3). If a behaviour is unverified, write it as Open and design for the unknown.
# END GENERATED

Engineering conduct:
- Preserve existing working behaviour unless the task explicitly changes it.
- Do not perform broad rewrites without an approved ADR.
- Keep supplier integration server-side.
- Do not expose secrets, raw supplier payloads or internal errors.
- Use database migrations for schema changes.
- Use DTOs, validation and explicit error handling.
- Make imports idempotent and checkpointed.
- Never blindly retry supplier order creation, and never call the live order endpoint (project rule 4).
- Never take payment for an import line before the customer has accepted a fresh quote (Part 2 §A6, §13.0, D-39).
- Do not build a Growth or Scale item while a Launch item is unfinished, and put the REQ id of Part 2 §24.6 in every ticket.
- Do not invent stock quantities, ratings, reviews, delivery dates or product claims.
- Keep supplier SKU, product family and storefront product identities distinct.
- Keep discoverability, purchasability and SEO indexability independent.
- Add tests for success, failure, retry and boundary conditions.
- Update docs and tests with every behaviour change.

Before finishing:
1. Run relevant tests.
2. Run lint/build checks.
3. Review git diff for unrelated changes and secrets.
4. Report files changed, behaviour changed, tests run and results.
5. List unresolved assumptions and risks.
6. Do not claim tests passed unless they were actually run.
