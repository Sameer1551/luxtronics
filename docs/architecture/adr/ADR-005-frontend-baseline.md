# ADR-005: Frontend baseline

| Field | Value |
|---|---|
| Status | **Proposed. Not approved by the Owner.** No decision is Owner-approved today (Handbook §0.2). |
| Date | 2026-12-13 (placeholder created by the foundation migration) |
| Owner | Owner / tech lead (to be named) |
| Plan decisions | D-09, D-10 |
| Proposed in | `docs/upgrade/05_ARCHITECTURE_CHALLENGE.md`; register: `docs/v5/01_ARCHITECTURE_DECISION_REGISTER.md` |

## Context
TBD. Copy from the sources above when the Owner reviews this ADR.

## Problem
Keep one production storefront: the committed Next.js 16 app or the Vite prototype (Handbook §1.2). Until approved, the plan target is Next.js 16 with the (admin) route group. **Current state (2026-12-13):** the Owner chose to keep the Vite prototype UI inside the Next.js 16 shell in `apps/storefront`; the original Next.js pages are in git history only. Still to decide in this ADR: when to replace the client-only shell with real server-rendered routes.

## Options
TBD (see the register row for the alternatives considered).

## Decision
TBD. The plan default is a [Decision] in the register, not an approval.

## Reasons
TBD.

## Consequences
TBD.

## Risks
TBD.
