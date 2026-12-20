"""E2E tests for the ECD dashboard (Playwright + Chrome; the chat webhook is mocked).
Usage: python3 tests/e2e.py .     (optional: TW_CSS=path/to/tailwind.css if the Tailwind CDN is blocked)"""
import sys, json, subprocess, time, os
from playwright.sync_api import sync_playwright

SITE = sys.argv[1]
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765"], cwd=SITE,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
results = []
def check(name, ok, info=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + (" — " + str(info) if info else ""))

TW_PATH = os.environ.get("TW_CSS")  # optional: locally compiled Tailwind CSS if cdn.tailwindcss.com is blocked
TW_CSS = open(TW_PATH, encoding="utf-8").read() if TW_PATH else None
TW_JS = "" if not TW_CSS else "window.tailwind={config:{}};(function(){var s=document.createElement('style');s.textContent=" + json.dumps(TW_CSS) + ";document.head.appendChild(s);})();"
def offline_cdn(page):
    if not TW_CSS:
        return
    # cdn.tailwindcss.com is blocked in this sandbox: serve a locally compiled build of the same config
    page.route("https://cdn.tailwindcss.com/**", lambda r: r.fulfill(status=200, content_type="application/javascript", body=TW_JS))
    page.route("https://cdn.tailwindcss.com", lambda r: r.fulfill(status=200, content_type="application/javascript", body=TW_JS))
    page.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, content_type="text/css", body=""))
    page.route("https://lh3.googleusercontent.com/**", lambda r: r.abort())
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 1366, "height": 900})
        errors, posts = [], []
        offline_cdn(pg)
        pg.on("pageerror", lambda e: errors.append(str(e)))
        # Mock the n8n webhook so the test never hits the live server
        mode = {"m": "ok"}
        def handle(route):
            posts.append(route.request.post_data)
            if mode["m"] == "ok":
                route.fulfill(status=200, content_type="application/json",
                              body=json.dumps({"reply": "Test reply\nline2 <b>x</b>"}))
            elif mode["m"] == "empty":
                route.fulfill(status=200, content_type="application/json", body="{}")
            else:
                route.abort()
        pg.route("**/webhook/consultancy-demo-chat", handle)
        # External CDNs (tailwind, fonts) may be unreachable here — don't block on them
        pg.goto("http://localhost:8765/", wait_until="domcontentloaded")
        pg.wait_for_timeout(2500)

        check("No JS errors on load", not errors, errors)
        check("Chat view visible by default", pg.is_visible("#view-chat"))
        check("City selector present, default Faisalabad", pg.input_value("#citySelect") == "Faisalabad")
        check("35 Punjab cities in selector", pg.locator("#citySelect option").count() == 35)
        check("AI banner rendered", pg.locator("#aiFeatureBanner").count() == 1)

        # Navigation
        for path, sec in [("market-research", "view-market"), ("competitors", "view-competitors"),
                          ("feasibility", "view-feasibility"), ("location", "view-location"),
                          ("services", "view-services"), ("reports", "view-reports"), ("chat", "view-chat")]:
            pg.click(f'nav a[data-path="{path}"]')
            others_hidden = all(not pg.is_visible("#" + s) for s in
                                ["view-chat","view-market","view-competitors","view-feasibility","view-location","view-services","view-reports"] if s != sec)
            check(f"Nav → {path}", pg.is_visible("#" + sec) and others_hidden)
            check(f"Title updates for {path}", pg.inner_text("#pageTitle") != "")

        # Module content counts
        check("Desktop: no menu button, sidebar visible", not pg.is_visible("#menuToggle") and pg.is_visible("aside"))
        check("Dashboard: 'Fees to verify' badge is red (text-error)", pg.locator("#competitorsView span.badge.toverify", has_text="Fees to verify").count() == 1)
        check("Icons render as SVG (no raw icon names)", pg.locator("i[data-icon] svg").count() >= 10 and "chat_bubble" not in pg.inner_text("body"))
        check("Competitors: no Lahore data", "Lahore" not in pg.inner_text("#competitorsView") and "Johar" not in pg.inner_text("#locationView"))
        check("Location recommends Madina Town", "Madina Town first" in pg.inner_text("#locationView"))
        check("Overview KPIs rendered (4)", pg.locator("#kpiRow .kpi").count() == 4)
        check("Fee chart rendered (8 bars)", pg.locator("#feeChartCard .hbar").count() == 8)
        check("Competitors: 10 rows", pg.locator("#competitorsView details.comp-row").count() == 10)
        check("No fake status / internal labels", all(t not in pg.inner_text("body") for t in ["AI connected", "Phase 1", "Growth framework"]))
        check("Services: 12 rendered", pg.locator("#servicesView >> text=Professional:").count() == 12)
        check("Location: 6 areas", pg.locator("#locationView >> text=Mapped:").count() == 6)

        pg.click('nav a[data-path="competitors"]')
        pg.click("#competitorsView details.comp-row >> nth=0 >> summary")
        check("Competitor row expands to show source", pg.locator("#competitorsView details.comp-row[open] .src a").count() == 1)

        # Feasibility calculator
        pg.click('nav a[data-path="feasibility"]')
        res = pg.inner_text("#calcResults")
        check("Standard preset revenue Rs 648,000", "648,000" in res, res.replace("\n", " | "))
        check("Standard preset cost Rs 810,000", "810,000" in res)
        check("Break-even 324 sessions · 41 children", "324 sessions" in res and "41 children" in res)
        pg.click('button[data-preset="package"]')
        res2 = pg.inner_text("#calcResults")
        check("Package preset switches results", "1,008,000" in res2, res2.replace("\n", " | "))
        pg.eval_on_selector("#cOcc", "e => { e.value = 90; e.dispatchEvent(new Event('input')); }")
        check("Slider updates label", pg.inner_text("#cOccVal") == "90%")
        res3 = pg.inner_text("#calcResults")
        check("Slider updates results (profit → Profitable)", "Profitable" in res3, res3.replace("\n", " | "))

        # Report download
        pg.click('nav a[data-path="reports"]')
        with pg.expect_download() as d:
            pg.click("#downloadReportBtn")
        path = d.value.path()
        html = open(path, encoding="utf-8").read()
        check("Report downloads", len(html) > 5000, f"{len(html)} bytes, name={d.value.suggested_filename}")
        check("Report reflects custom calculator (Custom model)", "Custom" in html)
        check("Report summary says 'custom settings'", "On the custom settings" in html)
        check("Report: competitor badges use known classes", "badge feesconfirmed" not in html and "badge toverify" in html)
        check("Report summary not mislabelled as 'Standard model' for custom settings",
              "On the Standard model" not in html)

        # Chat — success
        pg.click('nav a[data-path="chat"]')
        n0 = pg.locator("#chatStream > div").count()
        pg.fill("#userQueryInput", "Hello <script>alert(1)</script>")
        pg.press("#userQueryInput", "Enter")
        pg.wait_for_timeout(1500)
        check("Chat POSTs exactly once per question", len(posts) == 1, f"{len(posts)} posts")
        body = json.loads(posts[0]) if posts else {}
        check("Chat payload has message + city", body.get("city") == "Faisalabad" and "Hello" in body.get("message", ""), body)
        stream = pg.inner_html("#chatStream")
        check("User input escaped (no raw <script>)", "<script>alert(1)" not in stream)
        check("AI reply shown with line breaks, HTML escaped", "Test reply<br>line2 &lt;b&gt;" in stream)
        check("'Thinking…' removed", "Thinking…" not in pg.inner_text("#chatStream"))
        check("Input cleared after send", pg.input_value("#userQueryInput") == "")

        # Suggested chips use selected city
        pg.select_option("#citySelect", "Multan")
        chips = pg.inner_text("#suggestedRow")
        check("Suggested prompts follow city", "Multan" in chips, chips.replace("\n", " | "))
        posts.clear()
        pg.click("#suggestedRow button >> nth=0")
        pg.wait_for_timeout(1000)
        check("Chip click sends question with city=Multan", posts and json.loads(posts[0])["city"] == "Multan")

        # Chat — empty + network failure
        mode["m"] = "empty"
        pg.fill("#userQueryInput", "x"); pg.press("#userQueryInput", "Enter"); pg.wait_for_timeout(1000)
        check("Empty reply handled", "empty reply" in pg.inner_text("#chatStream"))
        mode["m"] = "fail"
        pg.fill("#userQueryInput", "y"); pg.press("#userQueryInput", "Enter"); pg.wait_for_timeout(1000)
        check("Network failure shows honest error", "Could not reach the AI" in pg.inner_text("#chatStream"))
        posts.clear()
        pg.fill("#userQueryInput", "   "); pg.press("#userQueryInput", "Enter"); pg.wait_for_timeout(500)
        check("Blank input not sent", len(posts) == 0)

        # Mobile layout
        mp = b.new_page(viewport={"width": 390, "height": 844})
        offline_cdn(mp)
        mp.route("**/webhook/**", lambda r: r.abort())
        mp.goto("http://localhost:8765/", wait_until="domcontentloaded"); mp.wait_for_timeout(2500)
        check("Mobile: sidebar hidden by default", mp.evaluate("document.querySelector('aside').getBoundingClientRect().right") <= 1)
        check("Mobile: menu button visible", mp.is_visible("#menuToggle"))
        mp.click("#menuToggle"); mp.wait_for_timeout(400)
        check("Mobile: menu opens sidebar", mp.evaluate("document.querySelector('aside').getBoundingClientRect().left") >= -1 and mp.get_attribute("#menuToggle", "aria-expanded") == "true")
        mp.screenshot(path="mobile-menu.png")
        mp.click('nav a[data-path="competitors"]'); mp.wait_for_timeout(400)
        check("Mobile: picking a view opens it and closes menu", mp.is_visible("#view-competitors") and mp.evaluate("document.querySelector('aside').getBoundingClientRect().right") <= 1)
        mp.click("#menuToggle"); mp.wait_for_timeout(400); mp.click(".sidebar-overlay", position={"x": 350, "y": 400}); mp.wait_for_timeout(400)
        check("Mobile: tapping overlay closes menu", mp.get_attribute("#menuToggle", "aria-expanded") == "false")
        mp.evaluate("showView('chat')")
        mp.evaluate("document.body.classList.remove('sidebar-open')"); mp.wait_for_timeout(300)
        cl = mp.evaluate("document.querySelector('#chatForm').getBoundingClientRect().left"); check("Mobile: chat content uses full width", cl < 40, cl)
        sw = mp.evaluate("document.documentElement.scrollWidth")
        check("Mobile: no horizontal overflow", sw <= 392, f"scrollWidth={sw}")
        mp.screenshot(path="mobile.png", full_page=False)
        pg.set_viewport_size({"width": 1366, "height": 900}); pg.click('nav a[data-path="chat"]')
        pg.screenshot(path="desktop.png")
        check("No JS errors overall", not errors, errors)
        b.close()
finally:
    srv.terminate()
ok = sum(1 for _, r in results if r)
print(f"\n{ok} passed, {len(results) - ok} failed")
