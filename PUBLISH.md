# Publishing Nexus

This package includes the compiled site and its Node server. Use Node 24.2 or newer. The runtime has no third-party dependencies. Unpack in a private app directory. Run the server from that directory. Only the dist directory supplies public assets.

## Host settings

- Set **SITE_URL** to your actual root HTTPS origin, such as https://timeline.example.org. A subdirectory is unsupported. Nexus uses this value to serve canonical and social URLs, structured data, robots and the sitemap.
- Mount writable persistent storage outside dist and set **CORRECTIONS_FILE** to a private path there, such as /data/nexus/corrections.ndjson. The app otherwise writes to corrections.ndjson in its working directory. Ephemeral disks lose submissions on restart or redeployment.
- Run **npm start** or **node server.mjs**. The production package uses the host-provided PORT or 4180 and listens on 0.0.0.0 by default. Use HOST=127.0.0.1 behind a same-machine reverse proxy. Route your HTTPS domain to this server and redirect other hostnames to the canonical domain.
- Use **GET /healthz** as the service health check. Use one app instance with the file inbox. If hosting multiple instances, use shared durable storage for suggestions. Apply traffic limits at the edge, especially for /api/corrections. A basic in-memory limit also applies per direct network peer.
- Keep the package intact. The server fills in your configured origin when serving the compiled templates. Uploading only dist to a static host would leave placeholder metadata and disable the form.

## Before opening to visitors

1. Check /, /movies/, /event/avengers/, /quiz/, /robots.txt and /sitemap.xml over the configured HTTPS domain. Confirm metadata uses your real hostname. Verify mobile scrolling, the legend and a crossover.
2. Submit a labeled test correction on staging. Confirm the private inbox gets one line, survives a restart and is accessible to the intended reviewer. The form stores text only. It does not email anyone. Set an owner, backup schedule and retention period for this file.
3. Verify contact copy and source credits. Check the release calendar whenever a title launches. Test the deployed build on iOS Safari, Android Chrome and a keyboard or screen reader.
4. Keep the previous package for rollback. Preserve the external inbox and the public origin across upgrades. Watch progress lives on each visitor’s device for that origin and does not transfer from a local preview.

## Updating

From the source project, run npm ci, npm run build, npm test and npm run release on a machine with Node 24.2+, Chrome and tar. The release command builds a clean package from selected assets, runtime modules and generated pages. It never packages the working directory or the private inbox.
