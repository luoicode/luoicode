# Miền ký tự

A Vietnamese interactive ASCII-art garden: a procedurally generated 3D bonsai on a floating island, a character-drawn moon, drifting seasons, shooting stars, and a tiny swing. Inspired by animated terminal art, rendered live with JavaScript and Canvas rather than prerecorded video. No frameworks, runtime packages, API keys or backend.

## Run

Node.js 22+ is the only prerequisite. No install step is needed.

```sh
npm run dev
```

The local server listens on port 4173 (`PORT=...` to change it). Production:

```sh
npm test
npm run build
npm start
```

`dist/` is a static site. `.deploy/worker.mjs` is a self-contained gzip-packaged Cloudflare Worker. Both are generated and ignored by git. Google Fonts are optional; system serif, sans-serif and monospace fallbacks work without them.

## Explore

- Drag the garden to rotate it; tap to scatter ASCII stars.
- Choose spring, summer, autumn or winter for distinct foliage and particles.
- Send a wish to start a meteor shower. No wish text is requested or stored.
- Pause/resume, export the current garden as a PNG, or enable quiet synthesized ambient sound.
- Keyboard: focus the canvas, use Left/Right to rotate and Enter/Space to scatter stars. All other actions are ordinary buttons.
- Respects reduced motion by starting paused, and suspends rendering/audio in hidden tabs. Audio is off by default and created only after a user gesture.

## Cloudflare

Deploy the generated `.deploy/worker.mjs` as an ES module named `worker.mjs`, using `metadata: {main_module: "worker.mjs", compatibility_date: "2026-12-01"}` in a multipart PUT to `/accounts/{account_id}/workers/scripts/mien-ky-tu`. Enable its workers.dev subdomain separately. This uses a new Worker and does not replace the portfolio or AI Zoo.

The Worker supports GET/HEAD, gzip negotiation, ETags, explicit MIME types and a restrictive CSP. Unknown files return 404 and unsupported methods return 405. `npm test` checks geometry/projection, burst behavior and the generated Worker request contract using Node's built-in test runner.
