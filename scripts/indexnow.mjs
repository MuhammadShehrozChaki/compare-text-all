// Tells Bing, Yandex and other IndexNow search engines that the site's pages changed, so they crawl them sooner.
// Google does not use IndexNow; use Search Console for Google.
// Run after a deploy: npm run indexnow   (reads the live sitemap; set SITE_URL to use another domain)
// The key below must match the file public/<key>.txt, which proves to the search engines that this site sent the ping.
const KEY = '63404754102410fe62307154aa41957a';
const SITE = (process.env.SITE_URL || 'https://www.gotextdiff.com').replace(/\/+$/, '');

const keyRes = await fetch(`${SITE}/${KEY}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== KEY) {
  console.error(`The key file ${SITE}/${KEY}.txt is not live yet. Deploy first, then run this again.`);
  process.exit(1);
}

const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) {
  console.error('The sitemap has no URLs. Is SITE_URL set on the host?');
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URLs`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
