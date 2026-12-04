# Chess feature — production release and rollback

Phase 9 controlled-release notes for **Your Move**. Frontend Phases 0–8 are implemented; production remains **disabled** until the owner explicitly enables it.

## Release gate (required)

Do **not** enable the public section until all of the following are true:

1. Staging multi-browser / concurrent-move checks are done with **test** games (not a live community game).
2. Owner confirms White replies, game completion/archive, and new-game creation via the separate owner workflow.
3. Privacy Policy wording for chess / Supabase is accepted (see `content/privacy-policy.md` §4 and §8).
4. Backend open items are accepted as known limitations or hardened: `requestId` enforcement, server rate limits, owner auth on `/game/new` and White `/game/move`.
5. Owner gives explicit approval to set production `NUXT_PUBLIC_CHESS_MODE=live` and redeploy.

Do **not** submit test moves against a real community game without permission.

## Production configuration

Static builds bake public runtime config at generate time. The GitHub Actions deploy workflow reads optional repository configuration:

| Config | GitHub location | Notes |
| --- | --- | --- |
| `NUXT_PUBLIC_CHESS_MODE` | Repository **variable** | Must be `live` to show the section. Default when unset: `disabled`. Never use `mock` in production. |
| `NUXT_PUBLIC_CHESS_API_BASE_URL` | Repository **variable** | HTTPS Edge Function base ending at `/chess-server`, e.g. `https://<project-ref>.supabase.co/functions/v1/chess-server` |
| `NUXT_PUBLIC_CHESS_API_ANON_KEY` | Repository **secret** | Publishable anon / publishable key only. **Never** the service-role key. |
| `NUXT_PUBLIC_CHESS_POLL_INTERVAL_MS` | Repository **variable** (optional) | Default `30000`. Set `0` to disable polling. |

Defaults in `nuxt.config.ts` keep the feature off when variables are absent.

### Endpoint and security checklist

- Base URL uses **HTTPS** (`https://…supabase.co/functions/v1/chess-server`).
- Browser calls send only the publishable anon key (`Authorization` + `apikey`).
- Service-role key exists only in Supabase Edge Function secrets — never in `.env` committed to git, GitHub Pages artifacts, or `NUXT_PUBLIC_*`.
- Deployed CORS currently reflects request origin (`origin: true`); confirm production origins are acceptable before public enablement.
- Client fetches use `cache: 'no-store'` so browsers do not serve stale game/stats JSON.
- Polling pauses when the document is hidden or offline; manual refresh remains available.

## Enable (after approval)

1. In the GitHub repository: **Settings → Secrets and variables → Actions**.
2. Add variable `NUXT_PUBLIC_CHESS_MODE=live`.
3. Add variable `NUXT_PUBLIC_CHESS_API_BASE_URL` (HTTPS function base).
4. Add secret `NUXT_PUBLIC_CHESS_API_ANON_KEY` (publishable only).
5. Optionally set `NUXT_PUBLIC_CHESS_POLL_INTERVAL_MS`.
6. Deploy via push to `main` or **Actions → Deploy → Run workflow**.
7. Smoke-check production (read-only first): section visible, game or no-game message, scores, theme toggle, keyboard board focus. Submit a controlled Black move only if authorized.

## Rollback

A frontend toggle does **not** replace backend access controls. To hide the public section quickly:

1. Set repository variable `NUXT_PUBLIC_CHESS_MODE` to `disabled` (or delete the variable so the workflow default applies).
2. Redeploy (workflow_dispatch or push to `main`) so `pnpm generate` bakes the disabled config.
3. Confirm the homepage no longer contains “Your Move”.

If abuse continues after hiding the UI:

- Rotate or restrict the publishable anon key / Edge Function JWT settings in Supabase.
- Disable or lock down the Edge Function and Postgres policies as needed.
- Keep owner White / new-game endpoints off the public site (they must remain a separate privileged workflow).

## Owner White workflow (separate from the portfolio UI)

Reference implementation: `docs/chess-server.deploy.ts`. Paths are relative to the function base URL.

| Action | Method | Path | Body |
| --- | --- | --- | --- |
| Start a game (White’s first move) | `POST` | `/api/chess/game/new` | `{ "move": "<SAN>" }` e.g. `"e4"` — closes any active game, returns `201` + snapshot |
| Play White’s reply | `POST` | `/api/chess/game/move` | `{ "move": "<SAN>" }` |
| Inspect current game | `GET` | `/api/chess/game` | JSON snapshot or `null` when none |
| Inspect cumulative stats | `GET` | `/api/chess/stats` | `{ whiteWins, blackWins, draws }` |

Public visitors only use `GET` game/stats and Black `POST /api/chess/games/:id/moves`. The portfolio never calls owner new-game or White move routes.

Owner auth hardening for those privileged routes is still a backend open item — treat network access accordingly until hardened.

## Visitor-facing states to confirm

| Situation | Expected UI |
| --- | --- |
| No active row | “There is no active community game right now.” Board unavailable; scores still load when stats succeed |
| Black to move | Interactive Black play; submit uses revision checks |
| White to move | “Waiting for my next move.” Input disabled; polling/manual refresh pick up the reply |
| Completed game | Terminal messaging; stats refresh after transition |
| Service error | Unavailable / retry messaging; no invented scores |

Delayed owner replies are expected; copy must not imply a live or guaranteed response time.

## License notices (distributed)

| Notice | Source of truth | Shipped with static site |
| --- | --- | --- |
| chess.js BSD-2-Clause | `docs/chess-js-NOTICE.txt` | `public/notices/chess-js-NOTICE.txt` |
| Sashité pieces CC0 | `docs/chess-pieces-NOTICE.txt` | `public/notices/chess-pieces-NOTICE.txt` |

The portfolio repository remains private / without an open-source LICENSE change for this feature. Piece assets are CC0; chess.js retains BSD-2-Clause as documented.

## Privacy review notes (owner confirmation)

`content/privacy-policy.md` already describes the optional chess feature: Supabase Edge Function + Postgres, move payloads and request metadata, infrastructure IP/logging for delivery and abuse prevention, no advertising profiles or accounts, and retention tied to provider policy plus operational need.

Confirm before release:

- Whether Edge Function / gateway logs retain anything beyond standard Supabase infrastructure logging.
- That no additional anti-abuse stores (custom IP tables, etc.) were added without updating the policy.
- That retention wording remains accurate (do not invent fixed chess retention periods).

## Post-release smoke checklist

- [ ] Homepage shows **Your Move** only when mode is `live`.
- [ ] No mock/preview controls or “sample” scores on production.
- [ ] HTTPS game/stats requests succeed from the live origin.
- [ ] Light and dark themes; mobile and desktop layout; keyboard and touch moves.
- [ ] Manual refresh and optional polling update the board while the section is visible.
- [ ] Hidden tab does not keep polling.
- [ ] Authorized controlled Black move (optional) updates the board; second browser sees the same position after refresh/poll.
- [ ] Owner White reply appears for visitors after refresh/poll.
- [ ] Rollback to `disabled` regenerates without the section.
- [ ] Generated assets contain no service-role key; notices exist under `/notices/`.

## Related docs

- `docs/chess-frontend-handoff.md` — modes, contract, adapter selection
- `docs/Chess-Feature-PLAN.md` — phased plan and progress log
- `docs/chess-server.deploy.ts` — deployed function reference
- `.env.example` — local overrides (gitignored `.env`)
