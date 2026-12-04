# Chess feature — frontend handoff

Frontend Phases 0–8 are implemented. Phase 8 wires live Black move submission through the HTTP adapter to the owner-deployed Supabase Edge Function. Phase 9 production readiness docs and deploy wiring are in `docs/chess-release.md`. Production stays **disabled** until the owner sets repository vars/secrets and redeploys.

## Modes

| `runtimeConfig.public.chessMode` | Homepage section | Interaction |
| --- | --- | --- |
| `disabled` (default) | Hidden | None |
| `mock` | Shown | Local mock service; preview/fixture controls; sample scores labeled |
| `live` | Shown | Live game + stats via `httpChessService`; Black moves POST when configured |

Override at build/dev time:

```bash
NUXT_PUBLIC_CHESS_MODE=mock pnpm dev
NUXT_PUBLIC_CHESS_MODE=live \
  NUXT_PUBLIC_CHESS_API_BASE_URL="https://<project-ref>.supabase.co/functions/v1/chess-server" \
  NUXT_PUBLIC_CHESS_API_ANON_KEY="<publishable-anon-key>" \
  pnpm dev
```

Do **not** ship production with `mock` or `live` until release approval. CI/deploy defaults to `disabled` (`nuxt.config.ts` + workflow fallback). Optional Actions vars/secrets can enable `live` after approval — see `docs/chess-release.md`. Use staging test games for write testing — not production community games — until the owner authorizes otherwise.

## Public runtime config (live)

| Key | Env override | Purpose |
| --- | --- | --- |
| `chessMode` | `NUXT_PUBLIC_CHESS_MODE` | `disabled` \| `mock` \| `live` |
| `chessApiBaseUrl` | `NUXT_PUBLIC_CHESS_API_BASE_URL` | Edge Function base ending at `/chess-server` |
| `chessApiAnonKey` | `NUXT_PUBLIC_CHESS_API_ANON_KEY` | Publishable anon key only (never service-role) |
| `chessPollIntervalMs` | `NUXT_PUBLIC_CHESS_POLL_INTERVAL_MS` | Poll while section visible (default `30000`; `0` disables) |

Static builds bake these values at generate time.

## Agreed backend contract (deployed)

Owner-deployed Supabase Postgres + Edge Function `chess-server` (reference: `docs/chess-server.deploy.ts`).

| Method | Path (after base URL) | Phase |
| --- | --- | --- |
| GET | `/api/chess/game` | 7+ — active snapshot or JSON `null` |
| GET | `/api/chess/stats` | 7+ — `{ whiteWins, blackWins, draws }` |
| POST | `/api/chess/games/:id/moves` | 8 — Black move (`expectedRevision`, `from`, `to`, optional `promotion` / `requestId`) |
| POST | `/api/chess/game/new` | Owner workflow only — never from the portfolio UI |
| POST | `/api/chess/game/move` | Owner White reply — never from the portfolio UI |

**Auth / CORS (current deploy):**

- CORS: `origin: true` (reflect request origin); methods `GET`/`POST`/`OPTIONS`; headers include `authorization`, `apikey`, `content-type`.
- Browser calls send the publishable anon key as `Authorization: Bearer <anon>` and `apikey: <anon>` when configured.
- Owner White / new-game flow is a separate privileged workflow; not exposed in the public section.
- Public Black POST enforces turn=`black`, legal chess.js move, and optimistic `expectedRevision` match (conditional Postgres update).

**Known limitations (accept or harden before/after release):**

- `requestId` idempotency accepted in the body but not enforced server-side yet (frontend sends a fresh key per attempt and reconciles via GET on uncertain failures)
- No rate limiting / `Retry-After` yet (frontend still honors `Retry-After` and applies a local cooldown when 429 is returned)
- `/game/new` and White `/game/move` owner auth hardening
- Draw-by-repetition policy confirmation
- Staging multi-browser / double-click / stale-tab verification with test games (owner)

**Release / rollback:** `docs/chess-release.md`

## Local preview

```bash
pnpm install
NUXT_PUBLIC_CHESS_MODE=mock pnpm dev
```

Mock UI includes interactive Black play, service failure queues, fixture resets, and sample scores labeled as sample.

## Key files

```text
app/components/chess/     # Section, board, status, history, scoreboard, promotion
app/composables/useChessSession.ts
app/composables/useChessGame.ts
app/services/chess/chessService.ts       # ChessService interface + errors
app/services/chess/mockChessService.ts   # Deterministic mock adapter
app/services/chess/httpChessService.ts   # Live HTTP adapter (GET + POST)
app/types/chess.ts
app/utils/chessMode.ts
app/utils/chessSnapshot.ts               # Runtime sanitize for remote JSON
docs/Chess-Feature-PLAN.md
docs/chess-release.md                    # Phase 9 enablement / rollback
docs/chess-server.deploy.ts              # Deployed function reference copy
public/notices/                          # chess.js + piece license notices (static)
```

## Adapter selection

1. Keep `ChessService` as the only UI dependency.
2. `ChessSection` selects the adapter from `chessMode`:
   - `mock` → `createMockChessService`
   - `live` → `createHttpChessService` when `chessApiBaseUrl` is set; otherwise show an unconfigured status (no invented scores)
   - `disabled` → section not mounted
3. Phase 8 sets `allowSubmit: true` on the HTTP adapter and session when live is configured. The portfolio never calls owner White / new-game endpoints.
4. Keep mock fixture/service-debug controls behind `isChessPreviewMode` (`mock` only).
5. Live mode: initial client fetch, manual refresh, optional polling (paused when the document is hidden or offline), and Black submission while it is Black to move.

## Error mapping

| HTTP / condition | Frontend code |
| --- | --- |
| 409 | `stale-revision` / `conflict` |
| 400 / 422 | `invalid-move` |
| 403 | `forbidden` |
| 404 | `no-game` |
| 429 | `rate-limited` (honors `Retry-After` when present) |
| Abort / timeout | `timeout` |
| 5xx / network / invalid JSON | `unavailable` |

Submission UX: input disabled while `submitting` or rate-limited; only the authoritative returned snapshot is applied; conflicts refresh from the error snapshot or GET; stats refresh after terminal transitions; counters are never incremented client-side.

## Accessibility and performance notes

- Keyboard, touch, motion, and SR announcer behavior from Phase 6 apply to mock and live interactive modes.
- Bundle: homepage uses `LazyChessSection` so chess code loads only when the section is enabled.
- Gating: default generate omits the section from prerendered homepage HTML.

## Verification commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm generate
pnpm preview   # after generate; confirm default homepage has no “Your Move”
```
