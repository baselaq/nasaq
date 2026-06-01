# Nasaq

Arabic-first sports club management platform for Jordan. Phase 1 targets club admins, coaches, and members/guardians.

## Language

**Club**:
An organization that runs one or more teams and owns a roster, schedule, and club-scoped settings.
_Avoid_: Tenant (in user-facing copy; acceptable in infrastructure docs)

**Club provisioning**:
The act of creating a new Club and its runtime resources (club database, subdomain). Performed only by Nasaq platform staff. Club database creation runs as an asynchronous job after the club record is created; ops waits for provisioning to succeed before assigning a super admin. Super-admin assignment and profile completion precede go-live.
_Avoid_: Bootstrap

**Club provisioning job**:
The background work that creates a Club’s Postgres database, runs tenant migrations, and stores connection metadata on the control-plane club record. On start the club moves to **provisioning**; on success to **pending_super_admin**. Automatic retries run a small fixed number of times (e.g. 3); then status becomes **provisioning_failed** with an error message. Ops can trigger a manual **retry** without losing slug or club row. Jobs are enqueued on a **Postgres-backed queue** in the control-plane database; a **separate worker process** (not the API server) consumes them.
_Avoid_: Migration job (ambiguous with schema migrations)

**Tenant migration rollout**:
After a deploy, a worker enqueues a **migrate club** job per club database to apply the shared tenant schema. Each club tracks its schema version on the control plane. If one club fails, others continue; failed clubs are flagged in ops until retried— the fleet is not blocked.
_Avoid_: Database migration (ambiguous with control-plane migrations)

**Bootstrap** (retired):
The removed self-serve `POST /clubs/bootstrap` flow where the first logged-in user created a club. Replaced entirely by Nasaq ops provisioning; no migration of legacy shared-database clubs.
_Avoid_: Self-serve signup

**Nasaq platform**:
The operator of the multi-club product (`nasaq.com` and subdomains). Distinct from any single Club.
_Avoid_: System (ambiguous with “system user” in code)

**Nasaq admin**:
A platform operator staff user with access to ops tooling. Capabilities are set by **ops role** on the control-plane user record:

- **ops_viewer** — read-only club operational data on the platform host
- **ops_provisioner** — create clubs, run go-live, edit club profile fields, manage lifecycle status
- **ops_break_glass** — elevated super-admin membership actions on the club host (phone transfer, reactivation)

Every Nasaq admin has at least read access (`ops_viewer`). Break-glass actions require `ops_break_glass`, a `support_ticket_id`, and audit logging.
_Avoid_: Super admin (club-level)

**Ops break-glass** (super admin access):
A rare action by a user with **ops_break_glass** role on the **club host** (Nasaq admin token): transfer phone on the super-admin membership, or reactivate membership. Requires `support_ticket_id` (super-admin-initiated support request), full audit log, and does not grant write access to club operational data or club profile.
_Avoid_: Impersonation, Password reset

**Super admin** (club-level):
The single required admin membership for a Club, marked with a permanent super-admin flag on the same `admin` role (not a separate role type). Assigned by Nasaq ops in a step after the club record exists; the club must not go live without one. May be set inactive but the membership cannot be deleted or demoted to coach; ops may transfer by changing the phone on that membership. When the super admin’s membership is inactive and the Club is **active**, only that person is blocked; coaches and the club continue to operate. Freezing the whole club uses **Club status** (`suspended` / `archived`), not super-admin membership inactive.
_Avoid_: Club owner, root admin

**Membership status**:
Whether a staff user’s club membership is active or inactive (control plane). Distinct from **Club status**, which applies to the organization as a whole.
_Avoid_: User status, Club inactive

**Club admin**:
A staff membership with the `admin` role at a Club. The super admin is the one admin membership that carries the super-admin flag; additional non–super-admin admins are not defined yet.
_Avoid_: Administrator (generic)

**Control plane**:
The shared platform database and services that hold the club registry (slug, subdomain, status), staff identity, authentication, and cross-club memberships. Not club operational data.
_Avoid_: Master database, main DB

**Club database**:
A dedicated Postgres database provisioned for one Club on the shared Postgres cluster. Database name is `nasaq_{club_id}` (UUID, not slug). A shared tenant database role connects to all club databases; the control plane stores the database name, not per-club passwords. Holds teams, roster, events, fees, and other operational data. **Archived** clubs retain the database for export; Phase 1 does not auto-drop databases.
_Avoid_: Tenant DB (in user-facing copy)

**Staff user**:
A person who signs in with phone OTP to manage a Club (super admin, admin, or coach). Stored once in the control plane; access to each Club is via a club membership.
_Avoid_: User (ambiguous with end-user/customer), Account

**Club membership**:
The control-plane link between a staff user and a Club, including role and active/inactive status. A staff user may hold memberships at more than one Club. Coaches are invited by the **super admin** (active membership required): phone is entered, staff user is created if new, membership is `coach`, and an SMS points to `{slug}.nasaq.com/login`. Super admin may **deactivate** a coach to revoke access immediately. **Deletion** of a coach membership is allowed only if they have no club operational history (e.g. attendance taken); otherwise deactivate only.
_Avoid_: Member (that term is for athletes on the roster)

**Roster member**:
An athlete or participant record in a Club database (name, DOB, teams, fees). Does not log into the admin app in Phase 1.
_Avoid_: Member (bare), Player (acceptable in sport-specific UI copy only)

**Club slug**:
The unique DNS label for a Club’s subdomain (`jfa` in `jfa.nasaq.com`). Derived from an initial club name at provisioning with normalization (lowercase, hyphens); ops may override before the club is saved. The slug is not the display name; display name is edited in **club profile** before go-live. Format: `a-z`, `0-9`, and hyphens only; 3–32 characters; no leading or trailing hyphen. Collisions get a numeric suffix (e.g. `cfc-2`). Editable only while the club is not yet **active** (`draft`, `provisioning`, `provisioning_failed`, `pending_super_admin`, **pending_go_live**); immutable once **active**.
_Avoid_: Subdomain (slug is the label; subdomain is slug + parent domain), Handle

**Club subdomain**:
The full hostname `{club-slug}.nasaq.com` used to route web and API traffic to that Club. Resolved via a wildcard DNS entry (`*.nasaq.com`) as soon as the slug exists; app and API behavior depend on club status.
_Avoid_: Domain, URL

**Club status**:
The lifecycle of a Club in the control plane:

- **draft** — Club record created; provisioning not started or not yet queued. Nasaq ops only.
- **provisioning** — Async job creating the club database and running tenant migrations. Nasaq ops only.
- **provisioning_failed** — Job failed after automatic retries; slug and club row retained. Ops can fix infrastructure and **retry** provisioning without re-creating the club.
- **pending_super_admin** — Club database ready; super admin not yet assigned. Nasaq ops only; subdomain may resolve but club is not live.
- **pending_go_live** — Super admin assigned; ops completes club profile (name, optional logo, other pre-launch details) and reviews data before explicitly going live.
- **active** — Ops confirmed go-live; staff may log in; normal operations.
- **suspended** — Club blocked (billing, contract, abuse); data retained; staff access per suspension rules.
- **archived** — Retired tenant; ops-only access and export; no day-to-day use.

Club database is provisioned on first step (entering the provisioning flow), not deferred until **active**.

Until **active**, the club subdomain shows a coming-soon landing page (club name when known). Staff cannot log in. Club-scoped API routes return `club_not_live`. Assigning the super admin moves the club to **pending_go_live**, not **active**; ops must run an explicit go-live action after pre-launch details are correct. For **suspended** and **archived**, Phase 1 keeps the same landing surface as today (no separate suspension copy yet); API enforces status with `club_suspended` / `club_archived` and blocks staff login.
_Avoid_: Live, Published

**Go-live**:
The explicit Nasaq ops action that transitions a club from **pending_go_live** to **active** after super-admin assignment and pre-launch profile review.
_Avoid_: Launch, Publish

**Club profile**:
Club metadata in the control plane (not the club database). Before go-live, **Nasaq ops only** edits the profile in the ops console (`/1878`). **Go live** is blocked until required fields are set:

- Display name (required)
- Slug (required; locked at go-live)
- Super admin phone (required before **pending_go_live**)
- Plan: `free` or `standard` (required)
- Primary sport (required)
- City (required)
- CliQ alias (required)
- Listed in picker (default true; false = invite-code only in Expo club picker)

Optional: logo.

After **active**, the super admin may update **display name** and **logo** in the club app. **Plan**, **primary sport**, **city**, and **CliQ alias** remain editable by Nasaq ops only.

**Club logo**:
Optional image on the club profile, stored in object storage (e.g. S3-compatible bucket per environment). Control plane stores the public HTTPS URL. Ops uploads in `/1878` before go-live; super admin may upload or replace after **active**; replacing deletes the previous object (no version history in Phase 1). Allowed types: PNG, JPEG, WebP; size capped (e.g. 2 MB).
_Avoid_: Avatar, Icon

_Avoid_: Settings (reserved for in-app operational config after launch)

**Club host**:
The club subdomain (`{slug}.nasaq.com`) serves both the admin web app and club-scoped API (`/v1/...`). The API resolves the Club from the HTTP Host header, opens that Club’s database, and verifies the JWT `slug` (and `club_id`) matches the host. The Expo mobile app uses the same host as base URL (`https://{slug}.nasaq.com`); on first launch the user picks their club from a **club picker** (search by name/slug) before OTP.
_Avoid_: Tenant URL

**Club picker**:
First-run (or add-club) flow in the Expo app where staff find their Club before OTP. Uses the **platform host** to search **active** clubs by name (results show display name, slug, logo, and city) or to redeem an **invite code** ops can issue for unlisted clubs. After selection, the app sets `apiBaseUrl` to `https://{slug}.nasaq.com`. Not used on web (browser is already on the club host).
_Avoid_: Tenant selector

**Club invite code**:
An optional code tied to one Club so staff can join via the picker without public search listing. Generated/managed by Nasaq ops. Clubs with **`listed_in_picker`** false are invite-code only; default is listed when **active**.
_Avoid_: Referral code, Signup code

**Ops club context**:
The club currently selected in the **ops console** for operational views (dashboard, teams, roster) on the **platform host**. Changed via the sidebar club switcher; distinct from the Expo **club picker** used before staff OTP.
_Avoid_: Active club (ambiguous with **Club status**), Selected tenant

**Ops clubs registry**:
The ops console clubs list where Nasaq admins search and review all clubs (status, slug, counts) and run lifecycle or workspace actions from a table. Complements the sidebar club switcher; does not replace it.
_Avoid_: Club picker (Expo staff flow), Clubs page (vague)

**Platform host**:
`nasaq.com` / `app.nasaq.com` (and paths such as `/1878`) for Nasaq ops and control-plane APIs (OTP for **Nasaq admin** only, club provisioning). Not used for club staff OTP or day-to-day club operations.
_Avoid_: Main site (ambiguous)

**Staff OTP**:
Phone OTP for super admin and coaches is requested and verified on the **club host** only. JWT is club-scoped and tied to the host slug. Inactive memberships are rejected at verify with an explicit error, not issued a useless token.
_Avoid_: Login, 2FA

**Club-scoped session**:
A staff login valid for one Club host. Multi-club staff sign in separately on each `{slug}.nasaq.com`; there is no cross-club token on a single subdomain.
_Avoid_: Global session

**Member magic link**:
A signed URL on the club subdomain (`https://{slug}.nasaq.com/...`) that lets roster members or guardians RSVP or pay without an account. Valid only while the Club is **active**; pre-active or suspended clubs return `club_not_live` / status errors.
_Avoid_: Deep link, Payment link
