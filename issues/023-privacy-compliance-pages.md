---
title: Privacy policy + compliance pages
labels: ready-for-agent
type: AFK
issue: 023
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Published legal and compliance pages required for GDPR-aligned handling of minors' PII.

Next.js static pages:
- **Privacy policy** — data collected, purpose, retention, EU hosting disclosure, contact for data requests
- **DPA summary** — brief data processing agreement overview for clubs

Links from:
- Mobile app signup flow (must accept or acknowledge before club creation)
- Magic-link web footer (RSVP, payment, self-registration pages)
- Public landing page footer

Content can be placeholder legal text marked for lawyer review, but structure and links must be in place.

## Acceptance criteria

- [ ] Privacy policy page accessible at public URL
- [ ] DPA summary page accessible at public URL
- [ ] Mobile signup links to privacy policy
- [ ] Magic-link pages include footer link to privacy policy
- [ ] Landing page footer includes privacy policy link
- [ ] Pages available in Arabic (English optional for admin-facing legal pages)

## Blocked by

- #001 Monorepo scaffold + domain test harness
