# Database schema

> **Placeholder (Handbook §0.3).** Schemas, ER diagrams and conventions. The first real version is written with LUX-020 (data foundation). No migration exists yet.

- Authoritative tables and columns: Part 2 §10. Rules: Handbook §4.3 (integer paise `_paise`, UTC timestamps, Flyway-only changes, expand and contract).
- One schema per **area** (D-42). Migrations: `backend/app/src/main/resources/db/migration/<area>/V<yyyyMMddHHmm>__<area>_<change>.sql`.
