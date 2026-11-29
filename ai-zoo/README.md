# AI Zoo

## Dành cho người mới

Giao diện mặc định là tiếng Việt. Lần đầu mở trang, AI Zoo tự mời bạn chơi hướng dẫn gồm ba nhiệm vụ: chọn khu làm việc, mở hồ sơ một con vật, rồi chạy thử nhiệm vụ. Tiến trình chỉ tăng khi bạn thực hiện thao tác thật; có thể bỏ qua hoặc chơi lại trong **Hướng dẫn → Chơi lại hướng dẫn từng bước**.

Trạng thái đã xem hướng dẫn được lưu trên trình duyệt; nếu trình duyệt chặn lưu trữ, hướng dẫn vẫn dùng được nhưng có thể hiện lại khi tải trang. Nhiệm vụ, lượt chạy và token mặc định đều mô phỏng, không gọi dịch vụ AI và không phát sinh chi phí AI.

A living pixel-art workspace for AI agents. Built with Next.js App Router, TypeScript, Tailwind CSS, Lucide, and a hand-drawn HTML5 Canvas world; no game engine, sprite downloads, AI API keys, or backend required.

## Run

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production static export, run `npm run build`; serve `out/` with any static HTTP server. `next start` is not supported by Next.js static exports.

## Explore

- Twelve animated animals across KOC Hunter Safari, Content Generator Den, Analytics Aquarium, and Support Aviary.
- Working movement, resting Zzz, error alerts, celebration jumps, and current-step speech bubbles.
- Click an animal, activity item, or resident card for task details, token/execution counters, retry actions, and its activity log. Dialogs support Escape, focus trapping, and keyboard controls.
- Drag to pan, use Ctrl/⌘ + scroll or +/− to zoom, reset the map, and focus individual habitats. Plain scrolling continues down the page.
- Pause/resume the mock event loop, change its speed in Settings, or trigger a specific state for a specific resident.
- Responsive desktop/mobile layout; keyboard-accessible resident directory; reduced-motion preference respected by animal animations.

## Realtime

The default simulation runs entirely in the browser. **All starting metrics and mock events are synthetic.** No real AI task is executed; data resets on reload. Each resident retains its latest 100 events in memory.

Settings → WebSocket connection accepts a `wss://` event endpoint. Connecting disables automatic simulation. Send one JSON object per message:

```json
{
  "agent_id": "agent-scout",
  "status": "working",
  "log_message": "Finding new creators…"
}
```

Allowed statuses: `idle`, `working`, `error`, `success`. Messages must contain a known agent ID, a valid status and a nonblank log message up to 500 characters. Invalid events are ignored with feedback. The connection state is visible and can be reconnected or switched back to simulation. Manual test events remain available for debugging, including with a WebSocket source.

Resident IDs are `agent-` followed by their lowercase name: scout, milo, maple, cleo, bramble, coco, pip, pebble, otto, olive, juniper, wren. “Copy agent ID” is available in each profile.

For Supabase Realtime, subscribe with your own authenticated client and pass validated payloads through `parseEvent` and `applyEvent` in `src/lib/zoo.ts`, or forward them via the WebSocket contract. No Supabase project or credentials are bundled. Do not put private keys in client code or URL query strings.

## Checks

```sh
npm run typecheck
npm test
npm run build
```

## Cloudflare deployment

```sh
npm run build
npm run package:worker
npx wrangler deploy
```

The packaging script embeds gzip-compressed export assets in a single Worker module, avoiding external asset dependencies. It preserves asset MIME types, returns proper 404/405 responses, supports HEAD and ETags, and caches hashed Next.js assets. The generated `.deploy/` directory is ignored. `wrangler.jsonc` targets a separate `ai-zoo` Worker; no existing deployment is modified. Alternatively upload `.deploy/worker.mjs` through Cloudflare’s Worker API.

Original pixel sprites and scenery are defined in `src/lib/sprites.ts` and `src/components/zoo-canvas.tsx`. Font files are locally hosted under the SIL Open Font License; see `public/fonts/`.
