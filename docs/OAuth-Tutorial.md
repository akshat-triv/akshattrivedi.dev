# Google auth, claps, and comments — operator tutorial

End-to-end notes for local setup, schema, security, Edge Function deployment, production enablement, and adding another OAuth provider. Feature planning detail lives in the local/gitignored `docs/OAuth-Feature-Plan.md`. The Edge Function source is local/gitignored at `docs/article-engagement-edge-function.ts` (owner deploys manually).

**Release posture:** Keep the feature on a local branch (or unmerged PR) until the owner explicitly approves a production GitHub Pages release. Chess behavior is independent and must remain usable without sign-in.

## 1. Architecture overview

| Layer | Role |
| --- | --- |
| Nuxt static site | Header auth UI, auth modal, article engagement UI; no Nuxt server runtime for auth/engagement |
| `@supabase/supabase-js` (browser) | Google OAuth (PKCE), session persistence, access token for authenticated API calls |
| Supabase Auth | Google provider; callback `https://akshattrivedi.dev/auth/callback` / `http://localhost:3000/auth/callback` |
| Edge Function `article-engagement` | Public reads + authenticated clap/comment mutations; service-role DB access; token verify inside protected handlers |
| Postgres | `article_claps_and_comments`, `users_clapped_articles`, RLS, atomic RPCs, rate limits, aggregate triggers |

```text
Browser → Supabase Auth (Google) → /auth/callback
Browser → Edge Function (anon or user JWT) → RPCs / tables (service role)
```

## 2. Local development

1. Copy `.env.example` to `.env` (gitignored).
2. Set publishable values only:

```bash
NUXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NUXT_PUBLIC_SUPABASE_ANON_KEY="<publishable-anon-key>"
NUXT_PUBLIC_ENGAGEMENT_API_BASE_URL="https://<project-ref>.supabase.co/functions/v1/article-engagement"
```

3. Confirm Supabase Auth redirect allowlist includes `http://localhost:3000/auth/callback`.
4. Google OAuth client must allow the Supabase-hosted callback URL configured in the Supabase dashboard (not only the site callback).
5. While Google is in **Testing**, only allowlisted Google accounts can complete sign-in.
6. Run `pnpm dev`. Auth UI appears when public Supabase config is present; engagement uses the live Edge Function when `NUXT_PUBLIC_ENGAGEMENT_API_BASE_URL` is set.

Never put `SUPABASE_SERVICE_ROLE_KEY` (or any service-role key) in `.env`, `NUXT_PUBLIC_*`, GitHub Actions, or the static bundle.

## 3. Google provider configuration

Already completed for this project; revisit only when rotating credentials or publishing:

1. Google Cloud Console → OAuth client (Web) with authorized redirect URIs matching Supabase Auth.
2. Supabase → Authentication → Providers → Google: client ID + secret.
3. Supabase → URL configuration: Site URL and redirect URLs for production and localhost.
4. Application callbacks used by this site:
   - Production: `https://akshattrivedi.dev/auth/callback`
   - Local: `http://localhost:3000/auth/callback`
5. Frontend uses a single PKCE strategy: `exchangeCodeForSession` on the callback page (`detectSessionInUrl: false`).

### Branding and publishing status

- The auth modal uses a **Continue with Google** control with the standard multicolor Google “G” mark (custom button compatible with Supabase redirect OAuth, not the GIS rendered button API).
- Review [Sign in with Google branding guidelines](https://developers.google.com/identity/branding-guidelines) before any visual redesign.
- Google OAuth remains in **Testing** with an allowlist until the owner publishes the OAuth consent screen / app for production. Public visitors outside the allowlist cannot complete Google sign-in until that change.

## 4. Database schema and migrations

Base tables (already created in Supabase):

- `public.article_claps_and_comments` — slug key `"article-title-slug"`, aggregate `claps`, JSON `comments`
- `public.users_clapped_articles` — one ownership row per `(user_id, article_id)`; FKs cascade on delete

Additive safeguards (applied by owner from the local migration file):

- Unique `(user_id, article_id)`, `article_id NOT NULL`
- Nonnegative / `NOT NULL` clap aggregate; comments JSON array check
- Indexes for slug and ownership lookups
- Triggers so aggregate `claps` stay consistent when ownership rows are inserted/deleted (including Auth user cascade deletes)
- RLS enabled; direct `anon` / `authenticated` table access revoked; mutations via service-role RPCs only
- Atomic RPCs for public read / ensure-article, set-clap, comment create/edit/delete with rate limits

Local reference SQL (gitignored under `supabase/migrations/` in this repo): `20261206001229_engagement_safeguards.sql`. Keep a secure local backup; production applies only with owner approval in the Supabase SQL Editor.

### Comment JSON (stored)

```json
{
  "id": "<stable-comment-id>",
  "user_id": "<auth.users.id>",
  "body": "<plain text, trimmed, max 500 chars>",
  "created_at": "<ISO-8601>",
  "updated_at": "<ISO-8601 | null>"
}
```

Display name and avatar are **not** denormalized into JSON. The Edge Function enriches from Auth `user_metadata` on read. Missing Auth users render as **Deleted user**.

### Slug rules

- Canonical key = Nuxt Content article slug only (e.g. `my-article`), not `/blog/my-article`.
- Missing rows are lazy-created (`claps=0`, `comments=[]`) on engagement read/write.

## 5. Edge Function deployment

Source: `docs/article-engagement-edge-function.ts` (local only).

| Setting | Value |
| --- | --- |
| Function slug | `article-engagement` |
| Gateway JWT | **Disabled** (`--no-verify-jwt` / `verify_jwt = false`) so anonymous public GETs work |
| Secrets | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |
| Base URL | `https://<project-ref>.supabase.co/functions/v1/article-engagement` |

Protected handlers verify the user JWT with `auth.getUser(access_token)` before privileged work. CORS allowlist: `https://akshattrivedi.dev`, `http://localhost:3000`, `http://127.0.0.1:3000`.

### Routes

| Method | Path | Access |
| --- | --- | --- |
| GET | `/api/articles/:slug/engagement` | Public |
| GET | `/api/articles/:slug/me` | Authenticated |
| PUT | `/api/articles/:slug/clap` | Authenticated (`{ clapped: boolean }`) |
| GET | `/api/articles/:slug/comments` | Public |
| POST | `/api/articles/:slug/comments` | Authenticated |
| PATCH | `/api/articles/:slug/comments/:commentId` | Author |
| DELETE | `/api/articles/:slug/comments/:commentId` | Author |

Rate limits (server): clap mutations **30/min/user**; comment creates **5/min/user** and **20/hour/user**. Comments max **500** characters.

### Smoke tests (after deploy)

Replace `<base>`, `<anon>`, `<slugEncoded>`, `<userJwt>`:

```bash
# Public engagement (lazy-creates row)
curl -sS -H "apikey: <anon>" -H "Authorization: Bearer <anon>" \
  "<base>/api/articles/<slugEncoded>/engagement"

# Authenticated me — missing token should be 401
curl -sS -o /dev/null -w "%{http_code}\n" -H "apikey: <anon>" \
  "<base>/api/articles/<slugEncoded>/me"

# Idempotent clap on
curl -sS -X PUT -H "apikey: <anon>" -H "Authorization: Bearer <userJwt>" \
  -H "Content-Type: application/json" \
  -d '{"clapped":true}' \
  "<base>/api/articles/<slugEncoded>/clap"

# Comment create
curl -sS -X POST -H "apikey: <anon>" -H "Authorization: Bearer <userJwt>" \
  -H "Content-Type: application/json" \
  -d '{"body":"Hello from smoke test"}' \
  "<base>/api/articles/<slugEncoded>/comments"
```

Also verify: duplicate clap stays one ownership row; User A cannot PATCH/DELETE User B comment; CORS rejects unknown origins.

## 6. Frontend modules (quick map)

| Path | Purpose |
| --- | --- |
| `app/plugins/supabase.client.ts` | Browser Supabase client |
| `app/composables/useAuth.ts` | Session, modal, `requestAuth`, sign-in/out |
| `app/composables/useArticleEngagement.ts` | Clap/comment client state |
| `app/components/auth/Modal.vue` | Shared auth modal + privacy link |
| `app/components/auth/HeaderControl.vue` | Header Sign up / avatar / sign out |
| `app/components/blog/EngagementBar.vue` | Clap + comments count |
| `app/components/blog/Comments.vue` | List, pagination, composer |
| `app/pages/auth/callback.vue` | PKCE exchange + intent resume |
| `app/utils/authIntent.ts` | Validated, expiring, single-use return intent |
| `app/services/engagement/*` | HTTP / mock engagement adapters |

## 7. Production GitHub Pages enablement

Static builds bake public runtime config at generate time. Deploy workflow: `.github/workflows/deploy.yml`.

| Config | GitHub location | Notes |
| --- | --- | --- |
| `NUXT_PUBLIC_SUPABASE_URL` | Repository **variable** | Project URL |
| `NUXT_PUBLIC_SUPABASE_ANON_KEY` | Repository **secret** | Publishable anon key only |
| `NUXT_PUBLIC_ENGAGEMENT_API_BASE_URL` | Repository **variable** | `…/functions/v1/article-engagement` |

Chess vars remain separate (`NUXT_PUBLIC_CHESS_*`). Prefer consolidating chess to the shared anon key when convenient; legacy `NUXT_PUBLIC_CHESS_API_ANON_KEY` may remain as fallback.

### Enable checklist (owner only)

1. Confirm Edge Function deployed and smoke-tested.
2. Confirm additive SQL applied and RLS/RPC smoke tests acceptable.
3. Accept privacy policy wording (`content/privacy-policy.md`).
4. Decide Google **Testing → Production** publishing when non-allowlisted users should sign in.
5. Set the three Actions vars/secrets above.
6. Merge/push to `main` (or approved release branch) **only after explicit owner approval**.
7. Smoke production: anonymous article read, header Sign up, clap/comment with an allowlisted account, chess still works signed out, theme toggle, mobile layout.

### Rollback

1. Clear or empty `NUXT_PUBLIC_SUPABASE_URL` / anon key / engagement base URL in Actions (auth UI stays inactive when unconfigured).
2. Redeploy so `pnpm generate` bakes empty public config.
3. Optionally disable or lock down the Edge Function / Google provider in Supabase if abuse continues.

Removing frontend config does **not** delete Auth users or engagement rows; handle data separately if needed.

## 8. Security checklist

- [x] Service-role key only in Edge Function secrets — never in Nuxt, `.env.example`, or Actions `NUXT_PUBLIC_*`
- [x] Deploy workflow asserts no `SERVICE_ROLE` references (`test/unit/deployWorkflow.test.ts`)
- [x] Generated bundle scanned for obvious secret patterns after `pnpm generate`
- [x] Intent storage holds path/kind only — no tokens
- [x] Engagement mutations require verified user JWT; public responses omit email / raw private Auth records
- [x] Comments rendered as text (no `v-html`)
- [x] Rate limits enforced server-side
- [ ] Owner: periodic review of Google allowlist / publishing status and test data cleanup

## 9. Manual QA matrix (pre-release)

| Scenario | Expected |
| --- | --- |
| Anonymous article visit | No modal; article + public engagement readable |
| Header Sign up | Modal opens; success returns to original route |
| Anonymous clap | Modal; cancel leaves count unchanged |
| Clap after login | One clap applied once (idempotent) |
| Anonymous comment affordance | Modal; success focuses composer, no auto-post |
| Comments count control | Scrolls to `#comments`; no auth modal |
| Sign out | Private clap state cleared; public counts remain |
| Refresh / back | No replayed OAuth exchange or intent |
| Auth / API outage | Article body still readable; engagement shows retry |
| Chess signed out | Unchanged; no login required |
| Light/dark, keyboard, mobile | Controls usable; focus visible; dialog Escape works |

## 10. Cleaning test engagement data

Use disposable allowlisted Google accounts for destructive tests. In Supabase SQL Editor (service role / dashboard), prefer targeted deletes by slug or comment id rather than truncating production tables. After deleting an Auth user, confirm clap ownership rows are gone and aggregates decremented; comments may remain as **Deleted user**.

Example patterns (review before running):

```sql
-- Inspect engagement for a slug
select id, "article-title-slug", claps, comments
from public.article_claps_and_comments
where "article-title-slug" = 'my-article';

-- Remove ownership rows for a disposable user (aggregates rely on delete triggers)
-- delete from public.users_clapped_articles where user_id = '<uuid>';
```

## 11. Adding another OAuth provider

Designed for incremental addition without redesigning engagement APIs:

1. Enable the provider in Supabase Auth (and the identity provider console).
2. Register any provider-specific redirect URIs / scopes.
3. Add an entry to `AUTH_PROVIDERS` in `app/utils/authProviders.ts` (`enabled: true`, label, Supabase `Provider` id).
4. Keep using the shared `beginSignIn({ provider })` / `requestAuth` paths — do not fork clap/comment flows.
5. Update the auth modal copy and privacy policy for the new provider’s public profile fields.
6. Test first-time signup, returning login, cancellation, session refresh, and that display name / avatar enrichment still works.
7. Do **not** assume identities from different providers automatically merge; treat linking as a future explicit feature.

Inactive LinkedIn / X buttons must not be rendered until those providers are enabled and tested.

## 12. Related files

| Doc / path | Purpose |
| --- | --- |
| `docs/OAuth-Feature-Plan.md` | Phased plan (local/gitignored) |
| `docs/article-engagement-edge-function.ts` | Deployable function source (local/gitignored) |
| `content/privacy-policy.md` | Public privacy wording |
| `.env.example` | Public env template |
| `.github/workflows/deploy.yml` | CI generate + Pages deploy |
| `docs/chess-release.md` | Chess production enablement (independent) |
| `README.md` | Developer quick start |

## 13. Official references

- [Supabase Google auth](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Supabase redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Supabase PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)
- [Supabase Edge Functions routing](https://supabase.com/docs/guides/functions/routing)
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Google Sign-In branding](https://developers.google.com/identity/branding-guidelines)
