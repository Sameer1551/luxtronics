# Testing

> **Placeholder (Handbook §0.3).** How to run tests and where fixtures live. Part 2 §24 is the authority; the REQ table is §24.6.

## What can be run today (foundation baseline)

| Layer | Command | Notes |
|---|---|---|
| Frontend typecheck | `pnpm typecheck` | runs `next typegen` for the storefront first |
| Frontend lint | `pnpm lint` | storefront ESLint (eslint-config-next) |
| Frontend build | `pnpm build` | `next build --webpack` |
| Backend (module structure) | `cd backend && ./mvnw verify` | needs JDK 25 (`.sdkmanrc`); `ModularityTests` runs Spring Modulith `verify()` |

Not yet present: Vitest suites, Testcontainers integration tests, Playwright specs, WireMock stubs, CI beyond `ci-frontend.yml`.

## Conventions (Part 2 §25.6)

`*Test.java` unit, `*IT.java` integration, `*.test.ts` Vitest, `*.spec.ts` Playwright. Test names follow the REQ table. Money, tax, signing, publishing, permissions and OTP are written test-first.

**Never** call Sunsky `createOrder` in any test; use WireMock only (AGENTS.md rule 4).
