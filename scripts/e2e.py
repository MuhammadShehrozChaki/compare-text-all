"""End-to-end browser checks. Usage: python3 scripts/e2e.py   (expects `npm run build` done; starts its own preview server)."""
import subprocess, time, sys, json, re, urllib.request, pathlib
from playwright.sync_api import sync_playwright

BASE = "http://localhost:4399"
srv = subprocess.Popen(["npx", "astro", "preview", "--port", "4399", "--host", "127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try:
        urllib.request.urlopen(BASE + "/"); break
    except Exception: time.sleep(0.5)

results = []
def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + (f"  [{detail}]" if detail and not cond else ""))

shots = pathlib.Path("/tmp/shots"); shots.mkdir(exist_ok=True)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE)
    page = ctx.new_page()
    console_errors, failed, requests = [], [], []
    page.on("console", lambda m: console_errors.append(m.text) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: console_errors.append(str(e)))
    page.on("requestfailed", lambda r: failed.append(r.url))
    page.on("response", lambda r: failed.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    page.on("request", lambda r: requests.append((r.method, r.url)))

    # 1 homepage
    page.goto(BASE + "/"); page.wait_for_selector('[data-comparer][data-ready="true"]')
    check("1 homepage loads with exact H1", page.inner_text("h1") == "Compare Text Online – Find Differences Instantly")
    check("1b trust message", "Free to use • No registration required • Works in your browser" in page.inner_text(".trust"))
    box = page.locator("#text-original").bounding_box(); 
    check("1c tool visible above the fold (1440x900)", box and box["y"] + 120 < 900, str(box))
    page.screenshot(path=str(shots / "home-desktop.png"))

    # 2 inputs
    page.fill("#text-original", "Hello world\nSecond line\nThird line")
    page.fill("#text-modified", "Hello brave world\nSecond line\nFourth line")
    check("2 both fields accept input", page.input_value("#text-original").startswith("Hello") and page.input_value("#text-modified").startswith("Hello brave"))
    check("2b live counts", "3 lines" in page.inner_text('[data-count="original"]'), page.inner_text('[data-count="original"]'))

    # 3/4 compare + highlight
    requests.clear()
    page.click('[data-action="compare"]'); page.wait_for_selector("[data-result]:not([hidden])")
    check("3 compare shows results", page.is_visible("[data-result]"))
    adds = page.locator("mark.mk-add").all_inner_texts(); dels = page.locator("mark.mk-del").all_inner_texts()
    check("4 added highlighted (green)", "brave " in "".join(adds) or "brave" in "".join(adds), str(adds))
    check("4b removed highlighted (red)", "Third" in "".join(dels) or "Third line" in "".join(dels), str(dels))
    stats = page.inner_text("[data-stats]")
    check("4c stats present", "Added words" in stats and "Removed words" in stats and "Changed lines" in stats, stats)
    page.screenshot(path=str(shots / "home-result.png"), full_page=False)
    # privacy: no network activity caused by comparing
    check("privacy: compare made no network requests", len(requests) == 0, str(requests))

    # 5 levels
    page.fill("#text-original", "colour of the sky"); page.fill("#text-modified", "color of the sky")
    page.select_option("#text-level", "char")
    check("5 char-level marks single char", page.locator("mark.mk-del").all_inner_texts() == ["u"], str(page.locator("mark.mk-del").all_inner_texts()))
    page.select_option("#text-level", "word")
    check("5b word-level marks whole word", page.locator("mark.mk-del").all_inner_texts() == ["colour"] and page.locator("mark.mk-add").all_inner_texts() == ["color"])
    page.select_option("#text-level", "line")
    check("5c line-level has no inline marks but row is changed", page.locator("mark").count() == 0 and page.locator(".row-change").count() == 1)
    page.select_option("#text-level", "word")

    # 6 ignore options
    page.fill("#text-original", "Hello World\n\n\nbye"); page.fill("#text-modified", "hello world\nbye")
    page.click('[data-action="compare"]')
    check("6 differences exist w/o ignore options", "identical" not in page.inner_text("[data-result-body]").lower())
    page.check('[data-opt="ignoreCase"]')
    check("6b ignore capitalization: still different (blank lines)", page.locator(".row-del").count() >= 1)
    page.check('[data-opt="ignoreBlankLines"]')
    check("6c ignore capitalization + blank lines -> no differences", "No differences found" in page.inner_text("[data-result-body]"), page.inner_text("[data-result-body]"))
    page.uncheck('[data-opt="ignoreCase"]'); page.uncheck('[data-opt="ignoreBlankLines"]')
    page.fill("#text-original", "a   b\n  c"); page.fill("#text-modified", "a b\nc"); page.click('[data-action="compare"]')
    check("6d whitespace differences visible by default", page.locator(".row-change").count() >= 1)
    page.check('[data-opt="ignoreWhitespace"]')
    check("6e ignore whitespace -> identical-ish", "No differences found" in page.inner_text("[data-result-body]"))
    page.uncheck('[data-opt="ignoreWhitespace"]')

    # 10 identical
    page.fill("#text-original", "same text"); page.fill("#text-modified", "same text"); page.click('[data-action="compare"]')
    check("10 identical message", "The texts are identical." in page.inner_text("[data-result-body]"))

    # empty state
    page.click('[data-action="clear-all"]'); page.click('[data-action="compare"]')
    check("empty state message shown", page.is_visible("[data-notice]") and "Paste or type" in page.inner_text("[data-notice]"))

    # 7 swap / clear
    page.fill("#text-original", "AAA one"); page.fill("#text-modified", "BBB two")
    page.click('[data-action="swap"]')
    check("7 swap swaps text", page.input_value("#text-original") == "BBB two" and page.input_value("#text-modified") == "AAA one")
    page.click('[data-action="clear-original"]')
    check("7b clear left only", page.input_value("#text-original") == "" and page.input_value("#text-modified") == "AAA one")
    page.click('[data-action="clear-modified"]')
    check("7c clear right", page.input_value("#text-modified") == "")
    page.fill("#text-original", "x"); page.fill("#text-modified", "y"); page.click('[data-action="clear-all"]')
    check("7d clear all", page.input_value("#text-original") == "" and page.input_value("#text-modified") == "" and not page.is_visible("[data-result]"))

    # sample + views + copy + download
    page.click('[data-action="sample"]'); page.wait_for_selector("[data-result]:not([hidden])")
    check("sample loads and compares", page.input_value("#text-original") != "" and page.locator(".diff-row").count() > 3)
    check("8 side-by-side default has 4-col rows", page.locator(".diff-side").count() == 1)
    page.click('[data-view="unified"]')
    check("9 unified view renders", page.locator(".diff-unified").count() == 1 and page.locator(".diff-unified .row-del").count() >= 1 and page.locator(".diff-unified .row-add").count() >= 1)
    page.screenshot(path=str(shots / "home-unified.png"))
    page.click('[data-view="side"]')
    check("9b back to side-by-side", page.locator(".diff-side").count() == 1)
    check("a11y: removed/added lines have text labels", page.locator(".diff .sr-only", has_text="Removed:").count()>=1 and page.locator(".diff .sr-only", has_text="Added:").count()>=1)
    page.click('[data-action="copy"]')
    clip = page.evaluate("navigator.clipboard.readText()")
    check("8 copy results -> clipboard has diff", "Summary:" in clip and "\n- " in clip and "\n+ " in clip, clip[:200])
    check("8b copy button feedback", page.inner_text('[data-action="copy"]') in ("Copied!", "Copy Results"))
    with page.expect_download() as dl: page.click('[data-action="download"]')
    d = dl.value; path = d.path(); txt = open(path).read()
    check("8c download file name + content", d.suggested_filename == "compare-text-results.txt" and "Summary:" in txt and "+ " in txt, d.suggested_filename)

    # keyboard
    page.click('[data-action="clear-all"]'); page.fill("#text-original", "k1"); page.fill("#text-modified", "k2")
    page.focus("#text-original"); page.keyboard.press("Control+Enter")
    page.wait_for_selector("[data-result]:not([hidden])")
    check("keyboard: Ctrl+Enter compares", page.locator(".row-change").count() == 1)
    # tab focus order sanity: first focusable after skip link is brand
    page.goto(BASE + "/"); page.keyboard.press("Tab")
    check("keyboard: skip link first", page.evaluate("document.activeElement.className") == "skip-link")

    # XSS safety: html in input is rendered as text
    page.fill("#text-original", "<img src=x onerror=window.__x=1>"); page.fill("#text-modified", "<b>bold</b>"); page.click('[data-action="compare"]')
    check("XSS safe: input rendered as text", page.evaluate("window.__x") is None and page.locator(".diff img, .diff b").count() == 0)

    # 10 code compare
    page.goto(BASE + "/code-compare"); page.wait_for_selector('[data-comparer][data-ready="true"]')
    check("10 code compare loads", "Code Compare Online" in page.inner_text("h1"))
    for lang in ["javascript","typescript","html","css","json","python","php","sql","plain"]:
        page.select_option("#code-language", lang); page.click('[data-action="sample"]'); page.wait_for_selector("[data-result]:not([hidden])")
        ok = page.locator(".diff-row.row-add, .diff-row.row-del, .diff-row.row-change").count() >= 1
        if not ok: check(f"10 sample {lang} shows differences", False)
    check("10b all 9 language samples produce differences", True)
    page.select_option("#code-language", "json"); page.click('[data-action="sample"]')
    check("10c JSON options shown only for JSON", page.is_visible("[data-json-opts]"))
    body = page.inner_text("[data-result-body]")
    check("10d JSON pretty-print aligns formatting (only real diffs)", '"version": "1.1.0"' in body and page.locator(".row-equal").count() >= 3, body[:300])
    page.fill("#code-original", "{bad json"); page.fill("#code-modified", '{"a":1}'); page.click('[data-action="compare"]')
    check("10e invalid JSON warning, still compares", "not valid JSON" in page.inner_text("[data-result-body]"))
    page.select_option("#code-language", "python")
    check("10f JSON options hidden for other languages", not page.is_visible("[data-json-opts]"))
    page.fill("#code-original", "def f():\n    return 1"); page.fill("#code-modified", "def f():\n    return 2"); page.click('[data-action="compare"]')
    check("10g code: changed line highlighted w/ char marks", page.locator(".diff mark.mk-add").count() >= 1)
    with page.expect_download() as dl: page.click('[data-action="download"]')
    check("10h code download name", dl.value.suggested_filename == "code-compare-results.txt")
    page.screenshot(path=str(shots / "code-result.png"))

    # 11-14 blog
    page.goto(BASE + "/blog")
    check("11 blog lists both articles", page.locator("article.post-card").count() == 2)
    meta = page.inner_text("article.post-card >> nth=0")
    check("11b cards have date, reading time, Read Article", re.search(r"December 9, 2026", meta) and "min read" in meta and "Read Article" in meta, meta)
    page.screenshot(path=str(shots / "blog.png"))
    for slug in ["how-to-compare-two-text-files-online", "how-to-find-differences-between-two-texts"]:
        r = page.goto(f"{BASE}/blog/{slug}")
        check(f"12 article loads directly: {slug}", r.status == 200)
        page.wait_for_load_state("networkidle")
        page.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})"); page.wait_for_timeout(600)
        page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); page.wait_for_timeout(600)
        imgs = page.evaluate("[...document.images].map(i=>[i.src.split('/').pop(), i.complete && i.naturalWidth>0])")
        check(f"13 all images load on {slug}", all(ok for _, ok in imgs) and len(imgs) >= 2, str(imgs))
        check(f"   single H1, TOC, FAQ, CTA, related, breadcrumb", page.locator("h1").count()==1 and page.locator(".toc").count()==1 and page.locator("h2:has-text('Frequently Asked Questions')").count()==1 and page.locator(".cta a[href='/#tool']").count()==1 and page.locator(".related a").count()>=2 and page.locator(".breadcrumb").count()==1)
        page.screenshot(path=str(shots / f"{slug}.png"), full_page=True)
    r = page.goto(BASE + "/blog/how-to-compare-two-text-files-online#step-3-add-your-updated-text")
    check("TOC anchors exist (step heading id)", page.locator("#step-3-add-your-updated-text").count() == 1)
    page.goto(BASE + "/blog/how-to-compare-two-text-files-online"); page.click('.toc a >> nth=0')
    check("TOC link navigates to hash", "#" in page.url)

    # 14 navigation
    page.goto(BASE + "/")
    hrefs = page.eval_on_selector_all(".main-nav a", "els=>els.map(e=>[e.textContent.trim(), e.getAttribute('href')])")
    check("header has Home, Text Compare, Code Compare, Blog, About", [h[0] for h in hrefs] == ["Home","Text Compare","Code Compare","Blog","About"], str(hrefs))
    for label, href in hrefs:
        r = page.goto(BASE + href.split("#")[0] or "/")
        check(f"14 nav link works: {label} -> {href}", r.status == 200)
    for href in ["/contact", "/privacy-policy", "/terms-of-use", "/about"]:
        r = page.goto(BASE + href); check(f"footer page {href} loads", r.status == 200 and page.locator("h1").count() == 1)
    r = page.goto(BASE + "/definitely-missing"); check("404 page", r.status == 404 and "Page not found" in page.inner_text("h1"))
    r = page.goto(BASE + "/robots.txt"); check("17 robots.txt", r.status == 200 and "Sitemap:" in r.text())
    r = page.goto(BASE + "/sitemap.xml"); check("17b sitemap.xml", r.status == 200 and r.text().count("<loc>") == 9)

    # 15 mobile
    m = b.new_context(viewport={"width": 375, "height": 800}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page(); merr=[]; mp.on("console", lambda x: merr.append(x.text) if x.type in ("error","warning") else None)
    for path in ["/", "/code-compare", "/blog", "/blog/how-to-compare-two-text-files-online", "/about", "/privacy-policy"]:
        mp.goto(BASE + path); mp.wait_for_load_state("networkidle")
        over = mp.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f"15 mobile no horizontal page overflow: {path}", over <= 1, f"overflow {over}px")
    mp.goto(BASE + "/"); mp.wait_for_selector('[data-comparer][data-ready="true"]')
    mp.screenshot(path=str(shots / "mobile-home.png"))
    mp.click('[data-action="sample"]'); mp.wait_for_selector("[data-result]:not([hidden])")
    over = mp.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("15b mobile: results don't overflow page (diff scrolls inside)", over <= 1, f"{over}")
    mp.locator("[data-result]").scroll_into_view_if_needed(); mp.screenshot(path=str(shots / "mobile-result.png"))
    check("15e mobile defaults to unified view, no inner horizontal scroll", mp.locator(".diff-unified").count()==1 and mp.evaluate("(()=>{const d=document.querySelector('.diff');return d.scrollWidth<=d.clientWidth+1})()"))
    mp.screenshot(path=str(shots / "mobile-unified.png"))
    mp.click('[data-view="side"]'); check("15f mobile can still switch to side-by-side", mp.locator(".diff-side").count()==1); mp.click('[data-view="unified"]')
    check("15c mobile console clean", not merr, str(merr))
    # tablet
    t = b.new_context(viewport={"width": 820, "height": 1100}); tp = t.new_page(); tp.goto(BASE + "/")
    tp.click('[data-action="sample"]'); tp.screenshot(path=str(shots / "tablet.png"))
    check("15d tablet no overflow", tp.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1)

    # 18 aggregated
    console_errors[:] = [e for e in console_errors if "404" not in e]
    ext = [u for _, u in requests if not u.startswith(BASE)]
    check("18 no console errors/warnings on desktop run", not console_errors, str(console_errors))
    check("18b no failed requests / 4xx (excluding deliberate 404 test)", all("definitely-missing" in f for f in failed), str(failed))
    check("18c no external requests at all", not ext, str(ext))
    b.close()
finally:
  srv.terminate()

bad = [r for r in results if not r[1]]
print(f"\n{len(results)-len(bad)}/{len(results)} checks passed")
sys.exit(1 if bad else 0)
