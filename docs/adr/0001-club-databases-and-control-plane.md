# Dedicated Postgres database per club with async provisioning

Nasaq serves many independent sports clubs. We split **control plane** (staff identity, club registry, memberships, club profile, subdomain slug) from **club databases** (teams, roster, events, fees). Each club gets its own Postgres database on shared infrastructure—not separate schemas in one DB, not one Supabase project per club.

Club creation is **Nasaq ops only** (no self-serve bootstrap). When ops starts provisioning, the API records the club and enqueues a **provisioning job** on a Postgres-backed queue in the control plane. A **separate worker process** creates the database, runs tenant migrations, and saves the connection string. Ops continues only after provisioning succeeds (super admin → `pending_go_live` profile → explicit go-live to `active`). We avoided Redis/BullMQ until background volume (SMS, reminders) justifies another dependency.

Club-scoped traffic uses `{slug}.nasaq.com` for both web and `/v1` API; the server resolves the tenant from the `Host` header and opens that club’s pool. Platform routes (OTP, ops console) live on `nasaq.com` / `app.nasaq.com`. We rejected a single shared database with `club_id` rows because isolation, per-club backup/restore, and suspension boundaries matter more than the operational cost of many databases on one cluster.

The API caches a **connection pool per club** (keyed by `club_id`), with LRU eviction of idle pools. **PgBouncer** (or similar) sits in front of Postgres as club count grows. Tenant schema changes roll out via per-club migrate jobs; a failed club is flagged in ops without blocking the fleet.
