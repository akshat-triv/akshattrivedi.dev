# Chess feature — frontend handoff

Frontend Phases 0–7 are implemented. Phase 7 wires a **read-only** HTTP adapter to the owner-deployed Supabase Edge Function. Live Black move submission remains Phase 8.

## Modes

| `runtimeConfig.public.chessMode` | Homepage section | Interaction |
| --- | --- | --- |
| `disabled` (default) | Hidden | None |
| `mock` | Shown | Local mock service; preview/fixture controls; sample scores labeled |
| `live` | Shown | Read-only live game + stats via `httpChessService` (writes disabled) |

Override at build/dev time:

```bash
NUXT_PUBLIC_CHESS_MODE=mock pnpm dev
NUXT_PUBLIC_CHESS_MODE=live \
  NUXT_PUBLIC_CHESS_API_BASE_URL="https://<project-ref>.supabase.co/functions/v1/chess-server" \
  NUXT_PUBLIC_CHESS_API_ANON_KEY="<publishable-anon-key>" \
  pnpm dev
```

Do **not** ship production with `mock` or `live` until release approval. CI/deploy generate with the default `disabled` value in `nuxt.config.ts`.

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
| GET | `/api/chess/game` | 7 — active snapshot or JSON `null` |
| GET | `/api/chess/stats` | 7 — `{ whiteWins, blackWins, draws }` |
| POST | `/api/chess/games/:id/moves` | 8 — not called from the public UI yet |
| POST | `/api/chess/game/new` | Owner workflow only — never from the portfolio UI |

**Auth / CORS (current deploy):**

- CORS: `origin: true` (reflect request origin); methods `GET`/`POST`/`OPTIONS`; headers include `authorization`, `apikey`, `content-type`.
- Browser calls send the publishable anon key as `Authorization: Bearer <anon>` and `apikey: <anon>` when configured.
- Owner White / new-game flow is a separate privileged workflow (`POST .../game/new`); not exposed in the public section.

**Open items for Phase 8–9 (do not block Phase 7 reads):**

- `requestId` idempotency not enforced server-side yet
- No rate limiting / `Retry-After` yet
- `/game/new` owner auth hardening
- Draw-by-repetition policy confirmation
- Privacy / logging review before live writes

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
app/services/chess/httpChessService.ts   # Live HTTP adapter (Phase 7+)
app/types/chess.ts
app/utils/chessMode.ts
app/utils/chessSnapshot.ts               # Runtime sanitize for remote JSON
docs/Chess-Feature-PLAN.md
docs/chess-server.deploy.ts              # Deployed function reference copy
```

## Adapter selection

1. Keep `ChessService` as the only UI dependency.
2. `ChessSection` selects the adapter from `chessMode`:
   - `mock` → `createMockChessService`
   - `live` → `createHttpChessService` when `chessApiBaseUrl` is set; otherwise show an unconfigured status (no invented scores)
   - `disabled` → section not mounted
3. Phase 7 sets `allowSubmit: false` on the HTTP adapter and session. Do not POST moves from the portfolio yet.
4. Keep mock fixture/service-debug controls behind `isChessPreviewMode` (`mock` only).
5. Live mode: initial client fetch, manual refresh, and optional polling (paused when the document is hidden or offline).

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

## Accessibility and performance notes

- Keyboard, touch, motion, and SR announcer behavior from Phase 6 still apply to mock mode.
- Live mode is non-interactive on the board; status updates use the polite announcer.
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
