# Taha-67 Profile Views Counter (Cloudflare Worker)

Self-hosted, zero-branding SVG profile views counter matching the Bordeaux/Obsidian profile aesthetic (`#12050A`, `#8E1F36`, `#D45B72`, `#F3ECEE`, SMIL perimeter trace, `prefers-reduced-motion`).

Uses a **SQLite-backed Durable Object** on the Cloudflare Workers Free tier (100k requests/day, 100k SQL rows written/day, atomic increments — no KV race conditions or 1k writes/day cap).

## Local checks & visual preview

```powershell
cd workers/views-counter
npm.cmd test
npm.cmd run preview
```

Open `preview/out/index.html` to see the pill under `footer-mt.svg` on GitHub Dark, GitHub Light, and 390px mobile.

## Deploy (3 commands)

```powershell
cd workers/views-counter
npm.cmd install
npx.cmd wrangler login
npx.cmd wrangler deploy
```

Optional — set an admin token to seed/adjust your starting count:

```powershell
npx.cmd wrangler secret put ADMIN_TOKEN
curl -X POST https://taha-67-profile-views.taha-67-profile-views.workers.dev/admin/set `
  -H "Authorization: Bearer <TOKEN>" `
  -H "Content-Type: application/json" `
  -d '{"key":"taha-67","views":100}'
```

## Live endpoint in `github-profile/README.md`

Wired directly beneath the `03 Activity` contribution heatmap, linking to this source folder instead of the raw Camo image URL:

```html
<p align="center">
  <a href="https://github.com/Taha-67/Taha-67/tree/main/workers/views-counter"><img src="https://taha-67-profile-views.taha-67-profile-views.workers.dev/views.svg" alt="Profile views — self-hosted Cloudflare Worker counter"></a>
</p>
```

## Query options

- `?key=taha-67` — counter key (must be listed in `ALLOWED_KEYS` in `wrangler.toml`)
- `?label=PROFILE%20VIEWS` — custom uppercase label (max 24 chars)
- `?variant=pill` *(default)* or `?variant=card` *(matches `connect-*.svg` cards)*
- `?animated=0` — disable SMIL border trace and pulse dot
- `?peek=1` — read count without incrementing
- `/stats` or `?format=json` — JSON snapshot (read-only)
- `/health` — service health check

## Honest caveat

GitHub routes README images through **Camo**, so this counts **proxy image fetches (loads)** — not unique humans — and aggressive Camo caching can delay rapid back-to-back increments.
