# Deploying Oddfellows Café to Render (free)

The site is a **static site** (HTML/CSS/JS built by Vite). On Render a Static Site is **free**, **always on** (no
"spin-down" delay like free web services have) and served from a CDN. Nothing below touches the live website or DNS
until you choose to.

## 1 · Put the project in a Git repository

Render deploys from GitHub/GitLab/Bitbucket. From this folder:

```bash
git init
git add .
git commit -m "Oddfellows Café website"
```

Create an empty repository on GitHub (private is fine), then:

```bash
git remote add origin https://github.com/<your-account>/oddfellows-cafe.git
git branch -M main
git push -u origin main
```

`.gitignore` already keeps `node_modules/`, `dist/`, the prototype archive and the menu PDF (it contains the Wi‑Fi
password) out of the repo.

## 2 · Create the Render site

1. Sign in at <https://dashboard.render.com> → **New → Blueprint** → pick the repo. Render reads `render.yaml`.
   *(Or New → Static Site with: Build command `npm ci && npm run build`, Publish directory `dist`.)*
2. Confirm the service name **`oddfellowscafe`** → it goes live at **https://oddfellowscafe.onrender.com**.
3. Open that URL and check the site (home page, `/menu/`, phone/directions buttons) **before** touching the domain.

## 3 · Connect `oddfellowscafe.co.nz` (only when you're happy)

> ⚠️ This is the step that replaces the current live site. Do it deliberately.

1. Render service → **Settings → Custom Domains → Add**: add both `www.oddfellowscafe.co.nz` and `oddfellowscafe.co.nz`.
   Render shows the DNS records it needs and automatically redirects one to the other.
2. At your domain registrar / DNS host (wherever `oddfellowscafe.co.nz` is managed), set what Render shows. Typically:
   | Host | Type | Value |
   |---|---|---|
   | `www` | CNAME | `oddfellowscafe.onrender.com` |
   | `@` (apex) | A *(or ALIAS/ANAME)* | the IP Render displays |
3. Remove any old conflicting `A`/`AAAA`/`CNAME` records for those hosts (they point at the current host).
4. Back in Render click **Verify**. A free TLS certificate is issued automatically (usually within minutes; DNS can
   take up to a few hours to propagate).

**Rollback:** point the DNS records back to the old host. Lowering the TTL to 300 seconds a day before the switch
makes both directions fast.

**Email:** `info@oddfellowscafe.co.nz` is handled by MX records. Don't delete those when editing DNS.

## 4 · Redirects / SEO

The old site was a single page at `/`, so no URL redirects are needed. The new site adds `/menu/`.
Canonical URLs, `sitemap.xml`, `robots.txt`, Open Graph tags and `CafeOrCoffeeShop` structured data all point at
`https://www.oddfellowscafe.co.nz`. After the switch, submit `https://www.oddfellowscafe.co.nz/sitemap.xml` in
Google Search Console.

## 5 · Updating the site later

Edit, commit, push — Render rebuilds automatically.

| To change… | Edit |
|---|---|
| Hours, phone, email, address, Instagram | `src/data/site.mjs` |
| Menu items, descriptions, prices | `src/data/menu.mjs` |
| Which dishes/drinks are featured on the home page | `signatureNames` and `boardDrinks` in `src/data/menu.mjs` |
| Photos | drop originals in `assets-src/`, adjust `scripts/images.mjs`, run `npm run images` |
| Colours / type | CSS variables at the top of `src/styles/main.css` |

Hours and the menu are rendered into real HTML at build time (good for Google) and the structured data is generated
from the same file, so they can never disagree.

Local commands: `npm install` · `npm run dev` · `npm run build` · `npm run preview` · `npm run check` (link/asset/alt-text audit of `dist/`).
