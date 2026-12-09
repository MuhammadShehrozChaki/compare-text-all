"""Worst-case data: long strings, Urdu (RTL), emoji, 20,000 lines. Usage: python3 scripts/e2e-worstcase.py (after npm run build)."""
import subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
BASE = "http://127.0.0.1:4414"
srv = subprocess.Popen(["npx", "astro", "preview", "--port", "4414", "--host", "127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try: urllib.request.urlopen(BASE + "/"); break
    except Exception: time.sleep(0.5)
ok = True
def check(n, c, d=""):
    global ok; ok &= bool(c); print(("PASS " if c else "FAIL ") + n + (f"  [{d}]" if not c else ""))
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    pg = b.new_page(viewport={"width":320,"height":800}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "/"); pg.wait_for_selector('[data-ready="true"]')
    url = "https://www.example-company-holdings.com/products/" + "very-long-segment-" * 12 + "?utm_source=newsletter"
    pg.fill("#text-original", url + "\n" + "a" * 600); pg.fill("#text-modified", url.replace("products", "items") + "\n" + "a" * 600 + "b")
    pg.click('[data-action="compare"]'); pg.wait_for_selector("[data-result]:not([hidden])")
    check("320px: long URL and 600-letter word cause no sideways scroll", pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
    pg.fill("#text-original", "یہ ایک ٹیسٹ جملہ ہے"); pg.fill("#text-modified", "یہ ایک جانچ جملہ ہے"); pg.click('[data-action="compare"]'); time.sleep(.3)
    check("Urdu input is right-to-left", pg.evaluate("getComputedStyle(document.querySelector('#text-original')).direction") == "rtl")
    check("Urdu result cell is right-to-left", pg.evaluate("[...document.querySelectorAll('.diff-row.row-change .txt')].every(e => getComputedStyle(e).direction === 'rtl')"))
    pg.fill("#text-original", "Launch 🚀 day 👨‍👩‍👧 🇵🇰"); time.sleep(.2)
    check("emoji counted as one character each", "16 chars" in pg.inner_text('[data-count="original"]'), pg.inner_text('[data-count="original"]'))
    big = "\n".join(f"line {i} of the document" for i in range(20000))
    pg.evaluate("(v)=>{for(const [id,t] of [['#text-original',v],['#text-modified',v.replace('line 10000','CHANGED 10000')]]){const a=document.querySelector(id);a.value=t;a.dispatchEvent(new Event('input'))}}", big); time.sleep(1.5)
    t = time.time(); pg.click('[data-action="compare"]'); pg.wait_for_selector("[data-result]:not([hidden])", timeout=30000); dt = time.time() - t
    check("20,000 lines: result in under 2 seconds", dt < 2, f"{dt:.1f}s")
    rows = pg.locator(".diff-row").count(); check("20,000 lines: unchanged runs are folded", rows < 40, str(rows))
    folds = pg.locator(".diff-fold button").all_inner_texts(); check("fold buttons say how many lines", len(folds) == 2 and all("unchanged lines" in f for f in folds), str(folds))
    pg.locator(".diff-fold button").nth(1).click(); time.sleep(.5)
    check("expanding a fold reveals its lines", pg.locator(".diff-row").count() > 5000, str(pg.locator(".diff-row").count()))
    allchg_a = "\n".join(f"line {i} original" for i in range(20000)); allchg_b = "\n".join(f"row {i} different" for i in range(20000))
    pg.evaluate("([x,y])=>{for(const [id,t] of [['#text-original',x],['#text-modified',y]]){const a=document.querySelector(id);a.value=t;a.dispatchEvent(new Event('input'))}}", [allchg_a, allchg_b]); time.sleep(1.5)
    t = time.time(); pg.click('[data-action="compare"]'); pg.wait_for_selector('.diff-fold button:has-text("remaining")', timeout=30000); dt = time.time() - t
    check("every line changed: first page only (400 changes), under 3s", pg.locator(".diff-row").count() <= 801 and dt < 3, f"{pg.locator('.diff-row').count()} rows {dt:.1f}s")
    pager = pg.locator('.diff-fold button:has-text("remaining changes")'); check("pager says how many changes remain", pager.count() == 1 and "19,600" in pager.first.inner_text(), pager.first.inner_text())
    pager.first.click(); time.sleep(.3)
    check("pager loads the next page and focuses its first row", pg.locator(".diff-row").count() > 800 and "diff-row" in pg.evaluate("document.activeElement.className"), pg.evaluate("document.activeElement.className"))
    check("no page errors", not errs, str(errs))
    b.close()
finally:
    srv.terminate()
print("ALL PASSED" if ok else "SOME FAILED")
