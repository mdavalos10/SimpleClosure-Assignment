# CineScope

A small movie discovery app for the SimpleClosure take-home assignment. Find a film by genre, release year, popularity, or audience rating, then open its story without another API request.

## Overview

CineScope pairs a React client with a lightweight Express backend. The browser only calls `/api`; the backend validates filters and talks to TMDB with a server-side credential. No database or authentication is required.

## Features

- Dark cinematic interface, warm accents, and consistent 2:3 movie posters.
- Responsive grid: two columns on mobile, three on tablet, five on desktop.
- Genre and release-year filtering and six sorting options, applied across the TMDB catalog by the backend.
- Initial discovery filtered to the current year. Reset restores that default; “All years” removes the year filter.
- URL-persisted filters, browser back/forward navigation, and removable active-filter chips.
- Five-minute movie query cache, cancellation on filter changes, loading placeholders, retryable errors, and empty-results recovery.
- Missing/broken poster fallbacks and explicit unrated/unknown-date states.
- Native movie details dialog with Escape, backdrop dismissal, focus restoration, and scroll locking.
- Keyboard-visible focus, skip link, labeled controls, and reduced-motion support.

## Demo

[Watch the CineScope walkthrough on Google Drive](https://drive.google.com/file/d/1-CS51fYF0G-sJg89yHD2h3u0jLFpk_K7/view?usp=sharing)

## Screenshots

Screenshots captured from the running application on December 1, 2026.

**Desktop discovery**

![CineScope desktop discovery page](docs/screenshots/desktop.png)

**Genre and year filtering**

![Comedy movies released in 2016, displayed in five columns](docs/screenshots/filtered-results.png)

**Movie details**

![Deadpool details with synopsis, genres, release date, and audience rating](docs/screenshots/movie-details.png)

<details>
<summary>Mobile layout and card hover</summary>

![CineScope in a 375px mobile viewport](docs/screenshots/mobile.png)

![Movie card hover showing the Explore film action](docs/screenshots/card-hover.png)

</details>

## Technology Stack

| Layer        | Tools                                                |
| ------------ | ---------------------------------------------------- |
| Client       | React, TypeScript, Vite, Tailwind CSS, Lucide        |
| Server state | TanStack Query                                       |
| API          | Node.js, Express 5, Joi, native Fetch                |
| Tests        | Vitest, Supertest, React Testing Library, user-event |
| Tooling      | npm workspaces, tsx, Concurrently, ESLint, Prettier  |

## Getting Started

Requires **Node.js 22.12 or newer** and npm. Tested with Node.js 24.

```sh
git clone https://github.com/mdavalos10/SimpleClosure-Assignment.git
cd SimpleClosure-Assignment
cp .env.example .env
```

Add the provided **TMDB v3 API key** to `.env`. This is the API key, not the longer API read access token. Do not prefix it with `VITE_` or place it in the client.

```dotenv
TMDB_API_KEY=your_api_key_here
PORT=3001
```

Then run from the repository root:

```sh
npm i
npm start
```

Open **http://localhost:5173**. Express listens on **http://localhost:3001**. Vite proxies `/api` to Express; if `PORT` changes, both processes read the same root configuration. Restart after changing `.env`. Vite fails clearly if port 5173 is already occupied.

The backend loads the root `.env` explicitly, even when launched from its workspace. Missing/invalid configuration prevents API startup with a safe error. No real API key is included, and no synthetic movie data is substituted for a failed live request.

## Environment Variables

| Name           | Required | Default | Purpose                     |
| -------------- | -------- | ------- | --------------------------- |
| `TMDB_API_KEY` | Yes      | —       | TMDB v3 key; backend only   |
| `PORT`         | No       | `3001`  | API listening port, 1–65535 |

`.env` and its variants are ignored by Git, except `.env.example`. Existing shell environment values take precedence. Error responses never include upstream URLs, credential values, or stack traces.

## Available Commands

Run these from the root:

| Command                | Description                                            |
| ---------------------- | ------------------------------------------------------ |
| `npm start`            | Run both development servers                           |
| `npm run build`        | Type-check and build client and server                 |
| `npm run typecheck`    | Check application and test TypeScript                  |
| `npm test`             | Run both test suites with mocked TMDB/network requests |
| `npm run lint`         | ESLint with zero warnings allowed                      |
| `npm run format`       | Format source and documentation                        |
| `npm run format:check` | Check formatting                                       |
| `npm start -w server`  | Run the compiled API after building                    |

`npm ci` installs exactly the lockfile versions for CI/reproducible setup. The build produces `client/dist` and `server/dist`. It is not a deployment command: hosting would need static serving plus a same-origin `/api` reverse proxy to the Express process, and appropriate host binding/TLS.

## API Endpoints

### `GET /api/movies`

```text
/api/movies?genre=878&year=2014&sortBy=vote_average.desc
```

| Parameter | Accepted values                                                                                                                       | Default           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| `genre`   | Positive integer                                                                                                                      | Omitted           |
| `year`    | Integer from 1888 through the current year                                                                                            | Omitted           |
| `sortBy`  | `popularity.desc`, `popularity.asc`, `vote_average.desc`, `vote_average.asc`, `primary_release_date.desc`, `primary_release_date.asc` | `popularity.desc` |

Unknown parameters, repeated parameter arrays, invalid numbers, and unsupported sort values return HTTP 400. Positive but unknown genre IDs are passed to TMDB, which determines matching results.

```json
{
  "movies": [
    {
      "id": 157336,
      "title": "Interstellar",
      "overview": "…",
      "posterPath": "/poster.jpg",
      "backdropPath": "/backdrop.jpg",
      "releaseDate": "2014-11-05",
      "rating": 8.5,
      "voteCount": 35000,
      "genreIds": [878, 18]
    }
  ],
  "totalResults": 120
}
```

The example is illustrative. `totalResults` describes the entire matching catalog; `movies` contains only the first page (up to 20 entries). The interface shows both counts explicitly.

### `GET /api/genres`

Returns `{ "genres": [{ "id": 878, "name": "Science Fiction" }] }`. No query parameters are accepted.

### Errors

```json
{
  "error": {
    "message": "Invalid movie filters.",
    "details": ["\"genre\" must be a positive number"]
  }
}
```

| Status | Meaning                                                  |
| ------ | -------------------------------------------------------- |
| 400    | Invalid query                                            |
| 404    | Unknown endpoint                                         |
| 500    | Unexpected internal error                                |
| 502    | TMDB HTTP/network failure or malformed upstream response |
| 504    | TMDB exceeded the eight-second request timeout           |

## Architecture

```text
React components → TanStack Query → /api/movies, /api/genres
                                      ↓
                              Express route + Joi
                                      ↓
                         TMDB service → TMDB HTTPS API
```

- `client/src/components`: presentation and interactions.
- `client/src/hooks` and `api`: query lifecycle and HTTP requests.
- `client/src/utils`: image URLs, date formatting, and filter serialization.
- `server/src/routes`: request validation and response delivery.
- `server/src/services`: timeout, upstream response validation, and normalization.
- `server/src/config`: validated environment loading.
- `server/src/middleware`: consistent sanitized error responses.

The Express application factory is separate from its listener. Injecting the TMDB service/fetch implementation makes tests deterministic without credentials. A controller layer would add little value for two endpoints.

## Engineering Decisions

- **Backend-for-frontend:** protects the credential, validates the API boundary, and isolates TMDB schema changes.
- **Server-side discovery:** genre/year/sort are translated to `with_genres`, `primary_release_year`, and `sort_by`. Filtering the first page locally would give misleading results. See [TMDB discovery documentation](https://developer.themoviedb.org/reference/discover-movie).
- **Rating quality:** both ascending and descending rating sorts require at least 100 votes; the interface explains this constraint.
- **Bounded upstream work:** eight-second timeout, first page only, `include_adult=false`, and `language=en-US`.
- **TanStack Query:** filter-dependent cache keys prevent stale request results replacing a newer selection. Fetch consumes the supplied cancellation signal. Movies cache for five minutes, genres for an hour; failed requests retry once.
- **Native dialog:** uses platform modality and focus containment, with explicit focus restoration and body scroll locking.
- **Minimal state:** React state for filters/selection and browser history for shareable discovery URLs; no global state store.
- **No persistence:** database, authentication, analytics, and experimentation infrastructure are outside this assignment.

## Testing

Latest verification: December 1, 2026. All 43 tests, type checking, lint, and production build passed after a clean offline install (`npm ci --offline --ignore-scripts`). Both development servers started successfully. This verifies cached dependency installation; a fresh online install on another machine remains a reviewer check.

See [QA checklist](QA.md) for remaining browser checks.

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

The 43 automated tests cover:

- Successful discovery, normalized responses, query mapping, defaults, all supported sorting modes, and invalid/unknown/repeated parameters.
- Missing optional movie metadata, empty results, upstream HTTP/network/JSON/schema failures, actual timeout cancellation, safe internal errors, and genres.
- Movie card data and broken/missing posters; initial and changed filters reaching the API; URL restoration; loading, error/retry, and empty states; partial genre failure; modal opening/closing and focus restoration.

Tests never contact TMDB or require an API key. Supertest binds ephemeral loopback ports, so a restricted sandbox must permit local socket access. jsdom dialog shims test the React lifecycle, not browser-native focus trapping or keyboard behavior.

Before submission, configure a real key and manually check:

1. Initial current-year results and genre/year/sort changes against live TMDB.
2. Layout at 375px, 768px, and 1440px; poster rendering and long titles.
3. Keyboard activation, Tab containment inside the dialog, Escape/backdrop dismissal, and restored card focus.
4. Reload/back/forward with URL filters, plus loading, offline, retry, and empty-result states.

## Trade-offs and Limitations

- First page only; no pagination, search, streaming links, watchlists, or trailers.
- Live API smoke checks passed on December 1, 2026. TMDB returned two small rating-order inversions in descending results; the app preserves upstream ordering.
- User-provided screenshots show desktop discovery, a mobile viewport, filtering, card hover, and the details dialog. Interactive keyboard and error-recovery checks remain pending; browser automation could not initialize.
- Browser cancellation stops client requests; the server's already-started upstream fetch may continue until its bounded timeout.
- No server cache, rate limiting, distributed tracing, or production hosting configuration. Add these before exposing a public service.
- Dates use English/UTC formatting. Year bounds use the runtime's current year; future years are not supported.
- Shared API interfaces are mirrored in each workspace to keep this small project simple; a contracts package would help if the API grows.

## Future Improvements

Pagination and title search would provide the most direct discovery benefit. Then add real-browser regression tests, backend caching and rate limiting, and deployment automation. For a Growth Pod iteration, measure time to first interaction, filter usage, empty-results rate, and movie-card engagement before investing in experiments.

## Attribution

Movie data and imagery are provided by [The Movie Database](https://www.themoviedb.org).

<img src="client/public/tmdb.svg" alt="TMDB" width="100" />

This product uses the TMDB API but is not endorsed or certified by TMDB.

The unmodified logo in `client/public/tmdb.svg` comes from TMDB's [approved logos and attribution page](https://www.themoviedb.org/about/logos-attribution). Attribution follows the [TMDB API FAQ](https://developer.themoviedb.org/docs/faq).
