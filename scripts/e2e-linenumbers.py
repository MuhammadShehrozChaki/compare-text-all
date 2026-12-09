"""Line numbers beside input boxes on every tab. Usage: python3 scripts/e2e-linenumbers.py (after npm run build)."""
import subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
BASE = "http://127.0.0.1:4397"
srv = subprocess.Popen(["npx", "astro", "preview", "--port", "4397", "--host", "127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
for _ in range(60):
    try: urllib.request.urlopen(BASE + "/"); break
    except Exception: time.sleep(0.5)
ok = True
def check(name, cond, detail=""):
    global ok; ok &= bool(cond); print(("PASS " if cond else "FAIL ") + name + (f"  [{detail}]" if not cond else ""))
def nums(pg, sel):
    return pg.eval_on_selector(sel, "t => [...t.closest('.editor-wrap').querySelectorAll('.gutter-inner > div')].map(d => d.textContent)")
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome"); pg = b.new_page(viewport={"width":1300,"height":900})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    for path, ids in [("/", ["#text-original", "#text-modified"]), ("/code-compare", ["#code-original", "#code-modified"]), ("/alphabet-checker", ["#alpha-input"]), ("/counter-checker", ["#counter-input"])]:
        pg.goto(BASE + path); pg.wait_for_selector("textarea.editor")
        for sel in ids:
            check(f"{path} {sel}: gutter shows 1 when empty", nums(pg, sel) == ["1"], str(nums(pg, sel)))
            pg.fill(sel, "a\nb\n\nd")
            check(f"{path} {sel}: 4 lines -> 1..4", (time.sleep(0.15) or nums(pg, sel)) == ["1","2","3","4"], str(nums(pg, sel)))
            pg.fill(sel, "\n".join(str(i) for i in range(120)))
            time.sleep(0.15); n = nums(pg, sel)
            check(f"{path} {sel}: 120 lines numbered", len(n) == 120 and n[-1] == "120")
            gw = pg.eval_on_selector(sel, "t => t.closest('.editor-wrap').querySelector('.gutter').getBoundingClientRect().width")
            check(f"{path} {sel}: gutter wide enough for 3 digits", gw > 28, str(gw))
            pg.eval_on_selector(sel, "t => { t.scrollTop = 200; t.dispatchEvent(new Event('scroll')) }")
            tr = pg.eval_on_selector(sel, "t => t.closest('.editor-wrap').querySelector('.gutter-inner').style.transform")
            check(f"{path} {sel}: gutter scrolls with text", "-200" in tr, tr)
            pg.fill(sel, ""); time.sleep(0.15)
            check(f"{path} {sel}: back to 1 after clearing", nums(pg, sel) == ["1"])
    # wrapped long line keeps one number but takes extra height (text tab)
    pg.goto(BASE + "/"); pg.wait_for_selector("textarea.editor")
    pg.fill("#text-original", ("word " * 80).strip() + "\nshort"); time.sleep(0.2)
    hs = pg.eval_on_selector("#text-original", "t => [...t.closest('.editor-wrap').querySelectorAll('.gutter-inner > div')].map(d => d.getBoundingClientRect().height)")
    check("wrapped line: still 2 numbers", len(hs) == 2)
    check("wrapped line: first number taller than second", hs[0] > hs[1] * 2, str(hs))
    # Clear / Swap / Clear All update numbers
    pg.fill("#text-modified", "1\n2\n3"); pg.click('[data-action="swap"]'); time.sleep(0.2)
    check("swap updates numbers", len(nums(pg, "#text-original")) == 3 and len(nums(pg, "#text-modified")) == 2, f"{nums(pg,'#text-original')} {nums(pg,'#text-modified')}")
    pg.click('[data-action="clear-all"]'); time.sleep(0.2)
    check("Clear All resets both gutters", nums(pg, "#text-original") == ["1"] and nums(pg, "#text-modified") == ["1"])
    # typed value still intact (gutter is display only) and compare still works
    pg.fill("#text-original", "a\nb"); pg.fill("#text-modified", "a\nc"); pg.click('[data-action="compare"]'); pg.wait_for_selector("[data-result]:not([hidden])")
    check("textarea value has no line numbers in it", pg.input_value("#text-original") == "a\nb")
    # mobile: no horizontal overflow
    m = b.new_page(viewport={"width":375,"height":800}); m.goto(BASE + "/code-compare"); m.wait_for_selector("textarea.editor")
    m.fill("#code-original", "\n".join("line %d" % i for i in range(30))); time.sleep(0.2)
    check("mobile: no horizontal overflow", m.evaluate("document.documentElement.scrollWidth <= window.innerWidth"))
    pg.screenshot(path="/tmp/ln-desktop.png"); m.screenshot(path="/tmp/ln-mobile.png")
    check("no console errors", not errs, str(errs))
    b.close()
finally:
    srv.terminate()
print("ALL PASSED" if ok else "SOME FAILED")
