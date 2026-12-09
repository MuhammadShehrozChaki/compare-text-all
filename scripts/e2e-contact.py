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
                sent.append(route.request.post_data)
                nxt = [x.split("=", 1)[1] for x in route.request.post_data.split("&") if x.startswith("_next=")][0]
                from urllib.parse import unquote
                route.fulfill(status=302, headers={"Location": unquote(nxt)})
            pg.route("https://formsubmit.co/**", handle)
            pg.goto("http://127.0.0.1:4450/contact"); pg.wait_for_selector("form[data-contact-form]")
            check(f"{w}: form posts to the owner address", "muhammadshehrozchaki@gmail.com" in pg.get_attribute("form", "action"))
            check(f"{w}: three required fields", pg.locator("form [required]").count() == 3)
            pg.click("[data-submit]")
            check(f"{w}: empty submit sends nothing", not sent)
            errs_shown = [pg.inner_text(f"#cf-{n}-err") for n in ("name", "email", "message")]
            check(f"{w}: each empty field shows its error", all(errs_shown), str(errs_shown))
            check(f"{w}: focus goes to first invalid field", pg.evaluate("document.activeElement.id") == "cf-name")
            pg.fill("#cf-name", "Ali"); pg.fill("#cf-email", "not-an-email"); pg.fill("#cf-message", "Hello there")
            pg.click("[data-submit]"); check(f"{w}: bad email is rejected", not sent and "valid email" in pg.inner_text("#cf-email-err"))
            ov = pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth"); check(f"{w}: no horizontal overflow", not ov)
            pg.fill("#cf-email", "ali@example.com"); pg.click("[data-submit]")
            pg.wait_for_function("document.querySelector('[data-status]') && document.querySelector('[data-status]').textContent.includes('Thank you')", timeout=10000)
            body = sent[0] if sent else ""
            check(f"{w}: valid form is posted once with all fields", len(sent) == 1 and "name=Ali" in body and "email=ali%40example.com" in body and "message=Hello+there" in body, body)
            check(f"{w}: returns to the contact page with a thank-you and a clean URL", pg.url.endswith("/contact") and "sent=1" not in pg.url, pg.url)
            check(f"{w}: form is empty again and button is usable", pg.input_value("#cf-name") == "" and not pg.is_disabled("[data-submit]") and pg.inner_text("[data-submit]") == "Send message")
            # a request that never answers must not leave the button stuck forever
            pg.unroute("https://formsubmit.co/**")
            hp = b.new_page(viewport={"width": w, "height": h}); hp.clock.install()
            hp.route("https://formsubmit.co/**", lambda r: r.fulfill(status=204))  # request ends but the page never navigates away
            hp.goto("http://127.0.0.1:4450/contact"); hp.wait_for_selector("form[data-contact-form]")
            hp.fill("#cf-name", "Ali"); hp.fill("#cf-email", "ali@example.com"); hp.fill("#cf-message", "Keep me")
            hp.click("[data-submit]"); check(f"{w}: shows Sending while waiting", hp.inner_text("[data-submit]").startswith("Sending") and hp.is_disabled("[data-submit]"))
            hp.clock.run_for(21000)
            check(f"{w}: if the page never leaves, it ends in an error after 20 seconds, not a stuck button", not hp.is_disabled("[data-submit]") and "could not be sent" in hp.inner_text("[data-status]") and hp.input_value("#cf-message") == "Keep me", hp.inner_text("[data-status]"))
            hp.close()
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
