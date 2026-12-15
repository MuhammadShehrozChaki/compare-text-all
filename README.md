# GoTextDiff

Free online text and code comparison tool with an SEO blog. Static site built with [Astro](https://astro.build): no backend, no database, no accounts. The diff runs in the browser.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # unit tests for the diff engine
npm run build      # static output in dist/
npm run preview    # serve the production build
python3 scripts/e2e-compare.py   # optional browser tests (needs Playwright + Chrome)
python3 scripts/e2e-tools.py
npm run indexnow   # after a deploy: tell Bing/Yandex (IndexNow) that the sitemap's pages changed
```

## Configure before launch

| What | Where |
| --- | --- |
| Domain (canonical URLs, sitemap, robots, Open Graph) | `SITE_URL` env var only (e.g. `https://www.yourdomain.com`). If it is unset, invalid, a `*.vercel.app`/localhost address, or the build is a Vercel Preview, every page is `noindex`, no canonical URLs are written and `sitemap.xml` is empty. |
| Contact email (placeholder) | `CONTACT_EMAIL` in `src/config.ts` |
| Contact email | `PUBLIC_CONTACT_EMAIL` env var (e.g. `hello@yourdomain.com`). While unset, no address is shown and the legal pages link to the contact page instead. |
| AdSense (optional, off by default) | `PUBLIC_ADSENSE_CLIENT` and `PUBLIC_ADSENSE_SLOT` env vars. Nothing renders until both are set. Update the Privacy Policy if you add other ad or analytics services. |

## Project structure

```
src/
  config.ts              site name, nav, contact email, AdSense switch
  lib/diff.js            Myers diff engine (lines, words, characters)
  lib/format.js          JSON pretty-print / key sorting for Code Compare
  lib/count.js           letter/character counting (Alphabet and Counter Checker)
  lib/samples.js         language list for Code Compare
  scripts/comparer.js    browser UI logic (compare, swap, copy, views)
  scripts/tools.js       Alphabet Checker and Counter Checker UI
  components/            Header, Footer, Comparer, Breadcrumbs, AdSlot
  layouts/BaseLayout.astro   all SEO meta, Open Graph, Twitter, JSON-LD
  content/blog/*.md      blog articles (Markdown + frontmatter)
  pages/                 index, code-compare, alphabet-checker, counter-checker, blog, about, contact, privacy-policy, terms-of-use, 404, sitemap.xml, robots.txt
public/images/blog/      article SVGs        public/images/og/   PNG social images
scripts/                 generate-images.mjs, render-og.py, e2e-compare.py, e2e-tools.py
tests/diff.test.js, tests/count.test.js
```

## Publish the next blog article

1. Create `src/content/blog/your-article-slug.md` (the filename is the URL slug). Copy the frontmatter from an existing article and fill in `title`, `seoTitle`, `description`, `primaryKeyword`, `excerpt`, `publishedDate`, `image`, `imageAlt`, `ogImage`, `related`.
2. Write the body in Markdown without the H1 (the title comes from frontmatter). Use `##` / `###` headings. A `## Frequently Asked Questions` section with `###` questions automatically gets FAQ structured data. The table of contents is generated from `##` headings.
3. Add a featured image (1200x630 SVG) in `public/images/blog/` and a PNG copy (1200x630) in `public/images/og/` for social sharing. `scripts/generate-images.mjs` and `scripts/render-og.py` show how the existing ones were made.
4. `npm run build`. The blog index, sitemap and structured data update automatically.

## Deploy on Vercel

1. Push the project to GitHub, GitLab or Bitbucket.
2. In Vercel choose **Add New > Project**, import the repo. Framework preset: Astro (build `npm run build`, output `dist`).
3. Add your custom domain under **Settings > Domains**. Add `SITE_URL=https://www.yourdomain.com` (your exact primary domain, https, no trailing slash) under **Settings > Environment Variables**, enabled for **Production** only, then redeploy. Until you do, the site stays noindex on the temporary vercel.app address.
4. `vercel.json` already sets clean URLs (no trailing slash) and cache headers.

## Connect Google Search Console

1. Go to search.google.com/search-console and add a property. A **Domain** property (DNS TXT record) covers all subdomains; a **URL prefix** property accepts an HTML tag or file.
2. Verify ownership, then open **Sitemaps** and submit `https://www.yourdomain.com/sitemap.xml`.
3. Use **URL Inspection** on the homepage and each article and click **Request indexing**.
