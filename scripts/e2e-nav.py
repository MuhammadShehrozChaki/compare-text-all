"""Header Home / Text Compare links. Usage: python3 scripts/e2e-nav.py (after npm run build)."""
import subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
BASE = "http://127.0.0.1:4402"
srv = subprocess.Popen(["npx", "astro", "preview", "--port", "4402", "--host", "127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try: urllib.request.urlopen(BASE + "/"); break
    except Exception: time.sleep(0.5)
ok = True
def check(n, c, d=""):
    global ok; ok &= bool(c); print(("PASS " if c else "FAIL ") + n + (f"  [{d}]" if not c else ""))
cur = lambda pg: pg.eval_on_selector_all('.main-nav a[aria-current="page"]', "e=>e.map(x=>x.textContent.trim())")
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = b.new_page(viewport={"width":1300,"height":700})
    errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(BASE + "/"); pg.wait_for_selector('[data-ready="true"]')
    check("home: Home is active", cur(pg) == ["Home"], str(cur(pg)))
    pg.click('.main-nav a[href="/#tool"]'); time.sleep(0.8)
    check("click Text Compare: it becomes active", cur(pg) == ["Text Compare"], str(cur(pg)))
    check("click Text Compare: URL has #tool", pg.url.endswith("/#tool"), pg.url)
    top = pg.eval_on_selector("#tool", "e=>e.getBoundingClientRect().top")
    check("click Text Compare: tool sits just below the header", 40 <= top <= 90, str(top))
    pg.mouse.wheel(0, 1500); time.sleep(0.5)
    pg.click('.main-nav a[href="/"]'); time.sleep(1.0)
    check("click Home: scrolls to top", pg.evaluate("window.scrollY") < 5, str(pg.evaluate("window.scrollY")))
    check("click Home: Home active, URL /", cur(pg) == ["Home"] and pg.url.rstrip("/") == BASE, f"{cur(pg)} {pg.url}")
    pg.go_back(); time.sleep(0.4)
    check("Back returns to Text Compare state", cur(pg) == ["Text Compare"], str(cur(pg)))
    # from another page
    pg.goto(BASE + "/code-compare"); pg.click('.main-nav a[href="/#tool"]'); pg.wait_for_selector('[data-ready="true"]'); time.sleep(0.8)
    check("from Code Compare: lands on home, Text Compare active", pg.url.endswith("/#tool") and cur(pg) == ["Text Compare"], f"{pg.url} {cur(pg)}")
    pg.goto(BASE + "/blog"); pg.click('.main-nav a[href="/"]'); pg.wait_for_selector('[data-ready="true"]')
    check("from Blog: Home goes to / with Home active", pg.url.rstrip("/") == BASE and cur(pg) == ["Home"], f"{pg.url} {cur(pg)}")
    check("no page errors", not errs, str(errs))
    b.close()
finally:
    srv.terminate()
print("ALL PASSED" if ok else "SOME FAILED")
