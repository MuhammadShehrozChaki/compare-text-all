import json, subprocess, time, sys
from playwright.sync_api import sync_playwright
ok = True
def check(name, cond, extra=""):
    global ok
    print(("PASS " if cond else "FAIL ") + name + (f"  [{extra}]" if (extra and not cond) else ""))
    ok = ok and bool(cond)
srv = subprocess.Popen(["npx", "astro", "preview", "--port", "4450", "--host", "127.0.0.1"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(4)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
        for w, h in [(1440, 900), (390, 844)]:
            pg = b.new_page(viewport={"width": w, "height": h}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            sent = []
            def handle(route):
                sent.append(json.loads(route.request.post_data)); route.fulfill(status=200, content_type="application/json", body='{"success":"true","message":"ok"}')
            pg.route("https://formsubmit.co/ajax/**", handle)
            pg.goto("http://127.0.0.1:4450/contact"); pg.wait_for_selector("form[data-contact-form]")
            check(f"{w}: form posts to the owner address", "muhammadshehrozchaki@gmail.com" in pg.get_attribute("form", "data-endpoint"))
            check(f"{w}: three required fields", pg.locator("form [required]").count() == 3)
            pg.click("[data-submit]")
            check(f"{w}: empty submit sends nothing", not sent)
            errs_shown = [pg.inner_text(f"#cf-{n}-err") for n in ("name", "email", "message")]
            check(f"{w}: each empty field shows its error", all(errs_shown), str(errs_shown))
            check(f"{w}: focus goes to first invalid field", pg.evaluate("document.activeElement.id") == "cf-name")
            pg.fill("#cf-name", "Ali"); pg.fill("#cf-email", "not-an-email"); pg.fill("#cf-message", "Hello there")
            pg.click("[data-submit]"); check(f"{w}: bad email is rejected", not sent and "valid email" in pg.inner_text("#cf-email-err"))
            pg.fill("#cf-email", "ali@example.com"); pg.click("[data-submit]"); pg.wait_for_function("document.querySelector('[data-status]').textContent.length>0")
            check(f"{w}: valid form is sent once with all fields", len(sent) == 1 and sent[0]["name"] == "Ali" and sent[0]["email"] == "ali@example.com" and sent[0]["message"] == "Hello there" and "_honey" not in sent[0], str(sent))
            check(f"{w}: success message and cleared form", "Thank you" in pg.inner_text("[data-status]") and pg.input_value("#cf-name") == "")
            ov = pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth"); check(f"{w}: no horizontal overflow", not ov)
            # failure keeps the text
            pg.unroute("https://formsubmit.co/ajax/**"); pg.route("https://formsubmit.co/ajax/**", lambda r: r.fulfill(status=500, body="{}"))
            pg.fill("#cf-name", "Ali"); pg.fill("#cf-email", "ali@example.com"); pg.fill("#cf-message", "Keep me"); pg.click("[data-submit]")
            pg.wait_for_function("document.querySelector('[data-status]').textContent.includes('could not')")
            check(f"{w}: failed send keeps the typed message", pg.input_value("#cf-message") == "Keep me" and not pg.is_disabled("[data-submit]"))
            # footer
            fh = pg.evaluate("document.querySelector('.site-footer').getBoundingClientRect().height")
            print(f"  footer height {w}px: {fh:.0f}")
            col = pg.evaluate("getComputedStyle(document.querySelector('.footer-links a')).color")
            check(f"{w}: footer links are dark", col == "rgb(28, 33, 48)", col)
            # click feedback
            pg.evaluate("window.__stop = e => e.preventDefault(); window.addEventListener('click', window.__stop)")
            pg.click('.footer-links a[href="/privacy-policy"]')
            time.sleep(.25)
            st = pg.evaluate("[document.documentElement.classList.contains('is-navigating'), !!document.querySelector('a.is-pending'), getComputedStyle(document.querySelector('.nav-progress')).opacity]")
            check(f"{w}: link shows pending state right after click", st[0] and st[1] and st[2] == "1", str(st))
            pg.evaluate("window.removeEventListener('click', window.__stop)")
            pg.click('.footer-links a[href="/privacy-policy"]'); pg.wait_for_url("**/privacy-policy"); check(f"{w}: click redirects", pg.url.endswith("/privacy-policy"))
            check(f"{w}: no page errors", not errs, str(errs)); pg.close()
        b.close()
finally:
    srv.terminate()
print("ALL PASSED" if ok else "SOME FAILED")
