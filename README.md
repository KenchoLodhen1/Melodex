# Melodex

Melodex is a simple full-stack music trivia app built with Next.js App Router. Users pick an artist, the backend fetches normalized tracks from a provider, filters for usable preview clips, generates a multiple-choice question, and verifies answers without a database.

## Stack

- Next.js 15 App Router
- TypeScript
- Zod
- Route Handlers
- Vitest for lightweight pure-function tests

## Architecture

- `src/app/api/*`: HTTP surface for health, artist discovery, track lookup, question generation, and answer validation.
- `src/app/page.tsx` plus `src/app/ui/*`: simple frontend for artist search and question play.
- `src/lib/providers/*`: provider abstraction plus concrete adapters. Deezer is the only working v1 provider.
- `src/lib/game/*`: pure game logic for preview filtering, dedupe, shuffling, question assembly, scoring, and stateless answer tokens.
- `src/lib/utils/*`: env parsing, fetch wrapper, structured logging, and shared error handling.
- `src/lib/validation/*`: Zod schemas for route inputs.
- `src/types/api.ts`: shared API response and error envelope types.

## Provider abstraction

All music adapters implement the same `MusicProvider` interface and return normalized artists and tracks:

- `deezer`: fully working in v1.
- `apple`: scaffolded; returns `PROVIDER_NOT_CONFIGURED` unless credentials are present, then `PROVIDER_NOT_IMPLEMENTED`.
- `spotify`: scaffolded; returns `PROVIDER_NOT_CONFIGURED` unless credentials are present, then `PROVIDER_NOT_IMPLEMENTED`.

Provider query parameters default to `deezer` when omitted.

## Environment variables

Copy `.env.local.example` to `.env.local` and set what you need:

```bash
GAME_ANSWER_SECRET=change-me-in-production
UPSTREAM_TIMEOUT_MS=8000
APPLE_MUSIC_DEVELOPER_TOKEN=
APPLE_MUSIC_STOREFRONT=us
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
```

Notes:

- `GAME_ANSWER_SECRET` should always be set in production. If it is missing locally, the app falls back to a development secret so build and smoke tests can still run.
- Apple Music and Spotify are optional in v1 and do not block the Deezer MVP.

## Local run

Install dependencies:

```bash
npm.cmd install
```

If the Next.js dev cache gets corrupted on Windows, clear it first:

```bash
npm.cmd run clean
```

Start development mode:

```bash
npm.cmd run dev
```

The app listens on `http://127.0.0.1:3030` by default.

Open the playable UI at:

```bash
http://127.0.0.1:3030
```

If you see errors like `Cannot find module './331.js'` or a transient `globals.css` resolution failure during development, stop the dev server and run:

```bash
npm.cmd run clean
npm.cmd run dev
```

Run the test suite:

```bash
npm.cmd run test
```

Type-check the project:

```bash
npm.cmd run typecheck
```

Build for production:

```bash
npm.cmd run build
```

Start the production server locally:

```bash
npm.cmd run start
```

## Endpoints

### `GET /api/health`

Returns service health plus provider readiness.

Example:

```bash
curl.exe http://127.0.0.1:3030/api/health
```

### `GET /api/artists/search?q=...&provider=...`

Searches artists through the selected provider and returns normalized artist objects.

Example:

```bash
curl.exe "http://127.0.0.1:3030/api/artists/search?q=Taylor%20Swift&provider=deezer"
```

### `GET /api/artists/[artistId]/tracks?provider=...`

Returns normalized tracks for the artist. In Deezer v1 this uses the artist top tracks feed, which is the most reliable public source for previewable clips.

Example:

```bash
curl.exe "http://127.0.0.1:3030/api/artists/12246/tracks?provider=deezer"
```

### `GET /api/game/question?artistId=...&provider=...`

Builds a trivia question from at least 4 distinct previewable tracks and returns an HMAC-signed answer token.

Example:

```bash
curl.exe "http://127.0.0.1:3030/api/game/question?artistId=12246&provider=deezer"
```

Response shape:

```json
{
  "data": {
    "questionId": "uuid",
    "artistId": "12246",
    "provider": "deezer",
    "previewUrl": "https://...",
    "options": [
      { "trackId": "1", "title": "Song A", "artworkUrl": "https://..." }
    ],
    "answerToken": "signed-token"
  }
}
```

### `POST /api/game/answer`

Validates the signed answer token and scores the submission without a database.

Example:

```bash
curl.exe -X POST "http://127.0.0.1:3030/api/game/answer" ^
  -H "Content-Type: application/json" ^
  -d "{\"questionId\":\"<uuid>\",\"selectedTrackId\":\"<track-id>\",\"answerToken\":\"<token>\"}"
```

## Error model

All failures use the same JSON envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request payload was invalid.",
    "details": {}
  }
}
```

Status mapping:

- `400`: validation errors and provider configuration/implementation issues
- `404`: artist or track set not found
- `422`: fewer than 4 distinct previewable tracks are available
- `502`: upstream provider failure or timeout
- `500`: unexpected internal failure

## Tests

The current Vitest coverage focuses on pure game logic:

- shuffle preserves items
- title dedupe removes near-duplicates
- question building throws when fewer than 4 valid tracks remain
- question building returns exactly 4 options

## Limitations

- Deezer is the only end-to-end provider in v1.
- Apple Music and Spotify are intentionally scaffolded only.
- There is no database, session store, leaderboard, or persistent game history yet.
- Answer validation is stateless and based on a signed token returned by `/api/game/question`.
- Deezer track lookup currently uses the public artist top-tracks feed instead of a full discography crawl.
