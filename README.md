# HomePlatform

A self-contained real-estate listings platform that runs entirely on your machine. Search and
browse homes for rent or sale, explore them on a map, see whether a price is fair, read renting and
buying guides, and ask a small housing assistant in plain English or Russian.

| Layer | Tech |
|---|---|
| Web UI | React 18, TypeScript, Vite, React Router, TanStack Query, Leaflet |
| API | Node.js, TypeScript, Express, `pg`, zod |
| Database | PostgreSQL 16 |

Everything in it is demo content: the listings are generated, the agencies are fictional (their
contact details live on the reserved `.example` domain), and nothing is fetched from any listing
provider. The demo market is Lisbon, Porto and Cascais.

## Quick start

Requirements: **Node.js 20+**. You do not need to install PostgreSQL or Docker.

```bash
npm install

npm run db:start      # terminal 1 — starts a local PostgreSQL on port 5433 (keep it open)
npm run db:reset      # terminal 2 — creates the schema and generates the demo catalogue
npm run dev           # terminal 2 — API on :4000 and web UI on :5173
```

Open <http://localhost:5173>. The UI is mobile-first and also works on a desktop browser.

`npm install` fetches the PostgreSQL binaries (≈ 100 MB). `db:start` keeps its data in `.data/pg`,
so later starts are instant and your data survives restarts.

### Already have PostgreSQL, or prefer Docker?

```bash
docker compose up -d db          # same server, same port (5433)
# or point the API at your own server:
export DATABASE_URL=postgres://user:password@host:5432/dbname    # the database must exist
```

The database must use UTF-8 (the guides and listing texts contain Cyrillic); the migration refuses
to run otherwise and says so.

### Run it as one server

```bash
npm run build
npm start -w backend             # http://localhost:4000 serves the API, the photos and the built UI
```

## Scripts

| Command | What it does |
|---|---|
| `npm run db:start` | Local PostgreSQL (no Docker), data in `.data/pg` |
| `npm run db:migrate` | Applies pending SQL migrations from `backend/migrations` |
| `npm run db:seed` | Migrates, then generates the catalogue (`-- --count 600 --seed 7` to change size or seed) |
| `npm run db:reset` | Drops everything, migrates and seeds — a clean slate |
| `npm run dev` | API (tsx watch) and web (Vite) together |
| `npm run build` | Type-checks and builds both packages |
| `npm run typecheck` | Type-checks both packages |
| `npm test` | Backend tests (against a throw-away PostgreSQL it starts itself) and web tests |

## Configuration

All settings are optional; see [.env.example](.env.example).

| Variable | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5433/homeplatform` | PostgreSQL connection |
| `PORT` | `4000` | API port |
| `DEV_DB_PORT` | `5433` | Port of the embedded dev database |
| `VITE_TILE_URL` | OpenStreetMap | Map tile URL template, e.g. a self-hosted tile server |
| `VITE_TILE_ATTRIBUTION` | OpenStreetMap credit | Attribution shown on the map |

The map needs an internet connection for the OpenStreetMap tiles. Everything else works offline
once the dependencies and the database binaries are installed. Please respect the
[OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/) — for anything beyond
local use, set `VITE_TILE_URL` to your own provider.

## What is in it

- **Home** — newest and recently reduced listings, a guide pick, and a search bar that asks the assistant.
- **Search & results** — deal, rent term, property type, bedrooms (any combination: studio/1, 2, 3, 4+),
  price range in EUR, USD or GBP, city and neighbourhoods, sort; the active filters are removable chips
  and the "Show N listings" button always reflects the live count.
- **Listing page** — photo gallery with a full-screen viewer, price history sparkline, a fair-price
  verdict, a location map, and contact details that are revealed on request (each reveal is logged).
- **Map** — server-side clustering, price pins, stacks of listings that share a pin, and the same
  filters as Search.
- **Guides** — 16 static articles (8 for renters, 8 for buyers) in English and Russian.
- **Assistant** — type "2-bedroom in Arroios under €1,500" (or «2 спальни в Арройуше до 1500 €»);
  it sets up the search, shows three matches and links to the full results and the map. Follow-ups
  such as "under 1,200" or "in Estrela instead" refine the previous answer; "start over" resets.
- **Settings** — language (English / Russian) and theme (light / dark / system).

### How some of it works

- **Prices.** Each listing keeps the price as advertised, plus a normalised EUR value (computed by a
  database trigger; daily rentals count as 30 days). Filtering, sorting and statistics use the
  normalised value, so a USD flat and a EUR flat compare fairly.
- **Fair price.** A listing's price per m² is compared with the median of similar listings in its
  neighbourhood (at least 8 peers) or, failing that, in its city (at least 15). Listings without a
  price, an area or a monthly/total price get no verdict instead of a guess.
- **Pins.** Every location carries a confidence — exact, approximate, neighbourhood centre or city
  centre — and the map and the listing page draw and word it accordingly rather than pretending.
- **Assistant.** It is a deterministic phrase parser, not an AI model: it recognises deal, property
  type, bedrooms, city or neighbourhood, price and sort order in English and Russian, and tells you
  honestly when it found nothing to search for.
- **Languages.** Every UI string and every generated listing text exists in English and Russian;
  a missing translation is a compile error.

## API

All under `/api`; responses are JSON.

| Endpoint | Purpose |
|---|---|
| `GET /config` | Cities, neighbourhoods and currencies |
| `GET /listings/search` | Filtered, sorted, paged listings (`operation`, `rent_term`, `property_type`, `bedrooms`, `min_price`, `max_price`, `currency`, `city`, `area`, `q`, `sort`, `page`, `page_size`, `ids`, `locale`) |
| `GET /listings/map` | Clusters, pins and stacks for a bounding box and zoom, with the same filters |
| `GET /listings/:id` | One listing, with photos, texts, fair-price verdict and contact kinds |
| `GET /listings/:id/history` | Price history |
| `POST /listings/:id/contacts/:kind` | Reveals a contact (phone, email, WhatsApp, website) and logs it |
| `GET /guides`, `GET /guides/:id` | Static guides (`topic=rent\|buy`, `locale`) |

Photos are served from `/media/photos/…` and `/media/photos/thumbs/…`.

## Project layout

```
backend/
  migrations/      SQL schema (plain files, applied in order, recorded in a table)
  assets/photos/   Stock photos used by the demo listings, with CREDITS.md
  src/api/         Routers: search, map, detail, config, guides (+ filters, pricing, dto)
  src/guides/      The static guide articles
  src/seed/        Deterministic catalogue generator and loader
  test/            Vitest + supertest
web/
  src/pages/       One file per screen
  src/components/  Shared UI (cards, gallery, filters, sheets, …)
  src/lib/         Pure helpers: filters, formatting, assistant parser, theme
  src/i18n/        English + Russian messages, side by side per key
scripts/dev-db.mjs Embedded PostgreSQL for development
```

## Photo credits

The demo photos are generic stock images of apartments, houses and commercial premises from
[Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license).
See [backend/assets/photos/CREDITS.md](backend/assets/photos/CREDITS.md) for the list.

## License

[MIT](LICENSE)
