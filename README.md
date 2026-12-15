# marvel

Nexus is an independent Marvel fan timeline with original symbolic artwork. The catalog contains 38 MCU films through Spider-Man: Brand New Day, 41 other Marvel adaptations, 26 series entries and specials, 3 lore events and 73 character profiles.

Read down the timeline for viewing order. Heroes with their own films have colored paths, including named co-leads. Each entry in `leadFilms` in `src/heroes.mjs` points to a qualifying movie. Lines converge at shared titles. Hollow circles mark titles with no active hero path. Hover to identify a line or select it to keep that hero highlighted. The hero count beside a crossover opens the roster. Use the arrows to visit other appearances and Isolate to filter to that path. Infinity Stones mode uses one line per Stone.

The Movies page lets you filter the MCU separately from other adaptations. Main story order omits two separate-world MCU films by default. Choose the MCU collection in Filters to include them.

## Run locally

Use Node.js 24.2 or newer and npm. Run `npm ci` on a fresh checkout, then `npm start`. Open [Nexus](http://127.0.0.1:4180/). The server binds to loopback. Change the port through `PORT` if needed.

## Edit the site

- Edit `src/catalog.mjs` to change events, universes, branches, characters and upcoming dates. Entries follow the suggested story order. IDs are permanent URL segments.
- Edit `src/library.mjs` for the extended film catalog, additional character records and MCU additions. The first field on each MCU addition identifies the story it precedes.
- Edit `src/heroes.mjs` for unique path colors, short names and additional crossover appearances. The path layout is in `src/routes.mjs` and the interactive highlighting is in `src/tracing.mjs`.
- Edit `src/extras.mjs` for viewing paths, Stone transfers, quiz questions and FAQ entries.
- Edit `src/graph.mjs` for timeline layout, `src/ui.mjs` for reusable page components and `src/app.mjs` for browser interactions.
- Run `npm run build` after source changes and refresh the page. The server serves the generated `dist` directory. Keep the app at the root of the site.

## Testing

Run `npm test` with Google Chrome installed. The suite starts or reuses the preview server on port 4180. It tests all event pages, desktop and mobile controls, saved progress, the character explorer, quiz, watch guides and a separate temporary inbox. Run `node preview.mjs` with the preview running to capture desktop and mobile screenshots.

## Publishing notes

### Vercel

Import the GitHub repository at its root and deploy `main`. The checked-in [vercel.json](vercel.json) selects the Other preset, runs the site build and serves `dist`. No separate start command or domain variable is needed. The build uses the Vercel production domain for canonical links. Set `SITE_URL` only to override it with another HTTPS origin.

Contact links to public GitHub Issues by default on Vercel. To enable the private inbox, connect a **private** Vercel Blob store to the project, set `NEXUS_PRIVATE_INBOX=1` and redeploy. The connection must provide `BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN` at build and runtime. Test with a non-sensitive suggestion and confirm a JSON file appears in the private corrections folder. Keep tokens out of source control.

### Standalone Node server

Run `npm run release` to create a standalone archive. The Windows build creates `Nexus-publish.zip`. Unpack on a Node host, set `SITE_URL` and `CORRECTIONS_FILE`, and run `npm start`. Read [PUBLISH.md](PUBLISH.md) for storage, domain, health check and rollback instructions. The package contains only generated pages, licensed assets, browser modules, the runtime server, package metadata and instructions. No dependency installation is needed on the host.

Use `NODE_ENV=production` with the source project for a production build on startup, or use the prebuilt package which always runs in production mode. The server writes each suggestion to a private file. It sends no email. The deployment guide describes persistent storage and the site owner's review workflow.

## Verification

To verify a new archive, run `npm ci --prefix audit/tooling --ignore-scripts`, `npm run release` and `node audit/package-check.mjs`. The check extracts the archive under `.release`, binds a temporary server to loopback, writes one isolated test submission and scans all routes using local Chrome and axe. For a fresh two-width page crawl, run `npm start` and set `QA_DIR=audit/retest` before running `node audit/crawl.mjs`.

Watch history and preferences use local browser storage. Story years are editorial estimates and viewing paths cover selected appearances. Check the sources and update the release calendar before publishing. Original AI illustrations depict objects and settings from the stories. Font and icon licenses ship with the site.
