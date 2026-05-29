---
title: Member roster CRUD + guardian rule + search/filter
labels: ready-for-agent
type: AFK
issue: 005
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Complete manual member management for admins. Members belong to a club, can be assigned to one or more teams, and have status Active / Inactive / Pending.

Schema:
- `members`: club_id, name, dob, contact_phone, guardian_phone (nullable), sport, status, created_at
- `member_teams`: member_id, team_id (many-to-many)

Business rule: if member age from DOB is under 18, `guardian_phone` is required on create/update (error code `guardian_required`).

Module: `member-roster` with `create-member`, `resolve-notification-phone(member)` returning guardian_phone for minors else contact_phone.

Mobile: roster list with search (name) and filters (sport, team, status); member detail/create/edit form; assign teams via multi-select.

Free tier: enforce 30-member cap via `subscription-gating.can-add-member()` with upgrade CTA on block.

## Acceptance criteria

- [ ] Admin can create, view, edit, and deactivate members with all required fields
- [ ] Minor without guardian_phone rejected with `guardian_required`
- [ ] Member can be assigned to multiple teams
- [ ] Search by name and filter by sport, team, status work on roster list
- [ ] Free tier blocks member #31 with `tier_limit_reached`
- [ ] Coach cannot create or edit members (403)
- [ ] `resolve-notification-phone` returns correct phone for adult vs minor

## Blocked by

- #003 Teams CRUD + free-tier team limit
