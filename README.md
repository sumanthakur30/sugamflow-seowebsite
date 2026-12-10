# SugamFlow public website

Static public pages for [https://sugamflow.com](https://sugamflow.com).

This repository is **marketing and documentation only**. It does not contain the ERP dashboard, APIs, tokens, or customer data.

Sign-in and shop/clinic screens stay in [shop-management](https://github.com/sumanthakur30/shop-management).

## Local preview

Serve the repo root as a static site (any static server). Example:

```bash
npx --yes serve -l 4173 .
```

## Rebuild pages

Edit `content/public-marketing.json`, then:

```bash
node tools/generate-public-html.mjs
```

That refreshes route folders, `sitemap.xml`, and `llms.txt`. It does not overwrite `index.html`, or the hand-kept pages for About, Contact, Pricing, Careers, and Modules.

Check titles, canonical URLs, sitemap coverage, robots.txt, and JSON-LD:

```bash
node tools/check-public-seo.mjs
```

## Deploy

Copy this repo root to the public web root (for example `/var/www/sugamflow-www`). Keep the ERP build in a separate folder so an ERP deploy cannot overwrite these files.

Nginx on `sugamflow.com` keeps the ERP SPA root at `/var/www/sugamflow-ui` and only routes selected paths to the marketing tree. After syncing files, both HTTP and HTTPS server blocks need:

1. Marketing page regex includes `insurance|ca-cs-practice|testimonials` (and other public routes).
2. Static asset prefixes from the marketing tree (not the SPA):

```nginx
location ^~ /assets/branding/ {
    root /var/www/sugamflow-www;
    try_files $uri =404;
}

location ^~ /assets/marketing/ {
    root /var/www/sugamflow-www;
    try_files $uri =404;
}
```

Without `/assets/marketing/`, screenshot URLs such as `/assets/marketing/ca-cs-practice-home.png` fall through to the SPA `try_files … /index.html` and browsers show broken images (HTML body, `Content-Type: text/html`, HTTP 200).
