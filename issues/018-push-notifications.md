---
title: Push notifications (admin & coach)
labels: ready-for-agent
type: HITL
issue: 018
---

## Parent

Phase 1 MVP PRD — `prd.md`

## What to build

Native push notifications for admin and coach mobile users via FCM (Android) and APNs (iOS).

Schema: `push_devices` (user_id, platform, token, updated_at).

Module: `notification-dispatcher.send-push(user_id, payload)`.

Register device token on login; refresh on app foreground.

Push triggers:
- New RSVP via magic link
- Member self-registration (pending)
- Member marked "I've paid" (pending confirmation)
- New event on coach's assigned team
- New announcement on coach's assigned team
- Attendance lock reminder (24h post-event, if attendance incomplete)

**HITL:** Requires FCM project and APNs key/certificate configured in deployment env.

## Acceptance criteria

- [ ] Device token registered on login and stored in push_devices
- [ ] Admin receives push on new RSVP, self-registration, and pending payment
- [ ] Coach receives push on new team event and team announcement
- [ ] Coach receives attendance lock reminder when session approaching lock with incomplete marks
- [ ] Push delivered within 60 seconds of trigger in staging
- [ ] Invalid/expired tokens cleaned up on delivery failure
- [ ] Dev environment supports mock push logging

## Blocked by

- #011 RSVP magic-link web + overrides + event summary
- #013 Payment confirmation queue + manual cash + fees dashboard
- #017 Announcements feed + copy-to-WhatsApp

## HITL notes

Human must create FCM/APNs credentials and add to deployment env before production push.
