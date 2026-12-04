# Deploy Guide — Flash Green · KRAKEN EV Motorcycle Dealer Plan (`publish-v2-multilang-green`)

Static trilingual site (`TH` root, `/en/`, `/zh/` — 46 pages × 3 languages = 138 HTML pages + 6 trilingual Excel workbooks in `/sheets/`) styled with **FLASH GREEN Brand CI**.
Pre-configured with `robots.txt` (blocks all crawlers), `_headers` (`X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, security headers, asset caching, `no-store` for `/sheets/*`), and branded `404.html`.

---

## 1. Cloudflare Pages (Recommended — Fast in Thailand & China)

Cloudflare Pages honors `_headers` and `404.html` natively and serves reliably across both Thailand and mainland China without requiring any backend server or password gate.

### One-command deploy (first time prompts browser login if not authenticated)
```bash
cd /Users/thanatos66/Desktop/CLAUDE/ev-moto-dealer-ai/publish-v2-multilang-green
npx wrangler pages deploy . --project-name=flash-green-ev-moto-plan
```

### Non-interactive / CI deploy (using API token)
```bash
export CLOUDFLARE_API_TOKEN="<your-cloudflare-pages-api-token>"
export CLOUDFLARE_ACCOUNT_ID="<your-cloudflare-account-id>"
npx wrangler pages deploy . --project-name=flash-green-ev-moto-plan
```

---

## 2. Optional: Protect Internal Proposal & Spreadsheet Files with Cloudflare Access

No password gate is required for deployment. If you later want to restrict access to internal executives or partners before sharing externally, enable **Cloudflare Zero Trust Access** (free up to 50 users):

1. Open **Cloudflare Dashboard** → **Zero Trust** → **Access** → **Applications** → **Add an application** → **Self-hosted**.
2. Set **Application domain** to your Pages domain (e.g. `flash-green-ev-moto-plan.pages.dev` or custom domain):
   - **Whole site:** leave **Path** blank to protect every page.
   - **Sensitive paths only:** protect `/proposal*.html`, `/en/proposal*.html`, `/zh/proposal*.html`, and `/sheets/*`.
3. Create an **Allow** policy:
   - **Include → Emails** (or **Emails ending in** e.g. `@flashgreen.co.th`) for approved executives/partners.
   - Users sign in via one-time email PIN (no password management required).
4. Save — Cloudflare enforces authentication at the edge before serving HTML or `.xlsx` files.

---

## 3. Alternative Static Hosts (1-Command Deploy)

### Netlify (honors `_headers` & `404.html`)
```bash
cd /Users/thanatos66/Desktop/CLAUDE/ev-moto-dealer-ai/publish-v2-multilang-green
npx netlify-cli deploy --prod --dir=.
```

### Vercel
```bash
cd /Users/thanatos66/Desktop/CLAUDE/ev-moto-dealer-ai/publish-v2-multilang-green
npx vercel --prod
```
*(Note: Vercel does not read `_headers`; if using Vercel, mirror the `X-Robots-Tag` and caching headers in a `vercel.json` file.)*

---

## 4. Pre-Deploy Security & Hygiene Checklist

- [x] `robots.txt` blocks all crawlers (`Disallow: /`)
- [x] `_headers` sets `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: SAMEORIGIN`
- [x] `_headers` caches `/assets/*`, `/brand/*`, `/img/*` for 7 days (`stale-while-revalidate=86400`) and prevents caching of `/sheets/*` (`private, no-store`)
- [x] `404.html` renders with Flash Green Brand CI and links to `/index.html`, `/en/index.html`, `/zh/index.html`
- [x] All 138 HTML pages include `<meta name="robots" content="noindex, nofollow">`, `assets/fg-brand.css`, and `assets/lang-switch.js`
- [ ] Optional: Enable Cloudflare Access if restricting the live URL to specific emails
