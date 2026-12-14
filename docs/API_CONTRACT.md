# API contract

> **Placeholder (Handbook §0.3).** API conventions and a link to the OpenAPI snapshot. Not yet written.

- Conventions: Part 2 §26 (REST paths `/api/v1/<plural-noun>`, admin `/admin/api/v1/...`, JSON camelCase, RFC 9457 problems).
- The contract is **generated, never hand-written** (Part 2 §25.1 rule 2): springdoc exports `openapi.json` during the backend build into `packages/api-client/openapi.json`; the TypeScript client is generated from it; CI fails if the snapshot is stale.
- Today `packages/api-client/openapi.json` is an empty hand-made placeholder (no endpoints exist yet).
