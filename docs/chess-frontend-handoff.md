# Chess feature — frontend handoff (Phase 6)

Frontend mock integration is complete. Real Supabase HTTP work (Postgres-backed Edge Functions) starts only after Phase 7 is explicitly approved and staging details are supplied.

## Modes

| `runtimeConfig.public.chessMode` | Homepage section | Interaction |
| --- | --- | --- |
| `disabled` (default) | Hidden | None |
| `mock` | Shown | Local mock service; preview/fixture controls; sample scores labeled |
| `live` | Shown | Non-interactive empty board until Phase 7+ HTTP adapter |

Override at build/dev time:

```bash
NUXT_PUBLIC_CHESS_MODE=mock pnpm dev
NUXT_PUBLIC_CHESS_MODE=mock pnpm generate
```

Do **not** ship production with `mock` or `live` until release approval. CI/deploy generate with the default `disabled` value in `nuxt.config.ts`.

## Local preview

```bash
pnpm install
NUXT_PUBLIC_CHESS_MODE=mock pnpm dev
```

Mock UI includes:

- Interactive Black play via `createMockChessService` + `useChessSession`
- Service controls: refresh/retry and queued failure simulations (stale, invalid, rate limit, timeout, unavailable, no-game)
- Preview fixture resets (`app/data/chessPreviewFixtures.ts`)
- Info panel overrides (`app/data/chessInfoFixtures.ts`) for status/history review
- Sample cumulative scores, explicitly labeled as sample

Moves stay in-browser. They are never community submissions.

## Key files

```text
app/components/chess/     # Section, board, status, history, scoreboard, promotion
app/composables/useChessSession.ts
app/composables/useChessGame.ts          # Local engine helper (unit coverage)
app/services/chess/chessService.ts       # ChessService interface + errors
app/services/chess/mockChessService.ts   # Deterministic mock adapter
app/types/chess.ts                       # Domain + snapshot types
app/utils/chessMode.ts                   # Mode parsing / gating
docs/Chess-Feature-PLAN.md               # Phased plan + progress log
docs/chess-js-NOTICE.txt                 # BSD-2-Clause notice
docs/chess-pieces-NOTICE.txt             # CC0 piece provenance
```

## Replacing the mock adapter (Phase 7+)

1. Keep `ChessService` in `app/services/chess/chessService.ts` as the only UI dependency.
2. Add `app/services/chess/httpChessService.ts` that implements the same interface with runtime JSON validation, timeouts, and normalized `ChessServiceError`s.
3. In `ChessSection` (or a thin factory), select the adapter from `chessMode`:
   - `mock` → `createMockChessService`
   - `live` → HTTP adapter with public API base URL from runtime config
   - `disabled` → section not mounted
4. Do not call HTTP from board components. Route moves through `useChessSession` only.
5. Keep mock fixture/service-debug controls behind `isChessPreviewMode` (`mock` only).

Suggested future public config (not implemented yet):

```ts
runtimeConfig.public.chessMode // 'disabled' | 'mock' | 'live'
runtimeConfig.public.chessApiBaseUrl // e.g. https://chess-api.example.com
```

## Proposed API contract (awaiting backend owner agreement)

This mirrors Section 6 of `docs/Chess-Feature-PLAN.md`. Treat it as a coordination proposal; adapt a thin transport layer after agreement.

### Types

- `GameSnapshot`: `id`, `revision`, `initialFen`, `fen`, `turn`, `status` (`active` | `completed`), `result`, `moves[]`, `updatedAt`
- `ChessStats`: `whiteWins`, `blackWins`, `draws`
- `SubmitBlackMove`: `gameId`, `expectedRevision`, `from`, `to`, `promotion?`, `requestId`

### Suggested HTTP surface

Illustrative paths; Supabase will typically expose these as Edge Function URLs under `https://<project-ref>.supabase.co/functions/v1/...`.

| Method | Example endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/chess/game` | Current authoritative game (`null`/empty per agreement) |
| GET | `/api/chess/stats` | Cumulative completed-game results |
| POST | `/api/chess/games/:id/moves` | Submit Black move with revision + idempotency key |

### Proposed error mapping

| HTTP | Frontend code |
| --- | --- |
| 409 | `stale-revision` / `conflict` |
| 400 / 422 | `invalid-move` |
| 403 | `forbidden` |
| 429 | `rate-limited` (honor `Retry-After` when present) |
| 5xx / network | `unavailable` / `timeout` |

### Open questions for the backend owner

Record answers here before implementing `httpChessService`:

1. Exact Supabase project URL(s), Edge Function path prefixes, publishable anon-key usage, and CORS allowed origins (local + production).
2. Empty/no-active-game response shape (`null`, 404, or explicit payload).
3. Revision semantics and whether conflict responses include a newer snapshot.
4. Idempotency: is `requestId` supported; reuse rules on retry.
5. Draw / repetition policy and whether full move history (or PGN) is always returned.
6. Rate-limit headers and public vs owner authentication for White moves (Edge Function / trusted workflow only).
7. Whether visitor request metadata (IP, logs) is retained — drives privacy-policy updates before live writes.
8. Whether public reads go through Edge Functions only, or also via RLS-backed PostgREST.

**Status:** Frontend proposal ready. No agreed contract changes recorded yet. Phase 7 must not start until the owner confirms the contract and authorizes integration.

## Accessibility and performance notes

- Keyboard: roving tabindex on the board; Enter/Space activate; Escape cancels; promotion dialog traps Tab and restores board focus after confirm/cancel.
- Touch: pointer drag with movement threshold; page scroll preserved outside active piece drags; control targets aim for ≥2.75rem min height.
- Motion: piece/drag and section entrance honor `prefers-reduced-motion`.
- Screen readers: polite live region for session announcements; status panel avoids double announcements while the board announcer is active.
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
