---
title: CSV import (template + column mapper) + export
labels: ready-for-agent
type: AFK
issue: 006
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Bulk roster migration path for admins. Default flow uses a downloadable Nasaq CSV template. Escape hatch: upload any CSV and map columns to Nasaq fields in a UI step before import.

Import API accepts mapped rows, validates each row (including guardian rule for minors), and returns partial success: `{ imported_count, errors: [{ row, field, message }] }`. Valid rows are persisted; invalid rows are skipped with clear feedback.

Export: admin downloads current roster as CSV with standard columns.

Unit tests for import validation: valid rows, missing guardian for minor, bad phone format, duplicate handling policy (skip or error — document choice).

Mobile: import flow (download template → pick file → optional mapper → review errors → confirm); export button on roster screen.

## Acceptance criteria

- [ ] Admin can download Nasaq CSV template from app
- [ ] Admin can upload template CSV and import all valid rows in one step
- [ ] Admin can upload non-standard CSV, map columns, and import
- [ ] Row-level validation errors displayed without losing valid rows
- [ ] Guardian rule enforced on import for minors
- [ ] Admin can export full roster as CSV
- [ ] Import respects free-tier 30-member cap
- [ ] `member-roster` import unit tests pass

## Blocked by

- #005 Member roster CRUD + guardian rule + search/filter
