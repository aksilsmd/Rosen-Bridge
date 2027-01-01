"""Optional smoke checks. Install Playwright and its Chromium browser separately."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1120, "height": 760}, reduced_motion="reduce")
    page.set_default_timeout(90000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((root / "index.html").as_uri() + "#onglet=Vie&ep=0.1")
    page.locator("#closeActor").wait_for()
    assert page.evaluate("__S.get().ep") == 0
    assert not page.evaluate("__S.gpu()[0]")
    page.click("#closeActor")
    page.select_option("#meadow", value="1.55")
    page.evaluate("window.beforeTest = __S.Vie.W.A; document.getElementById('ver').click()")
    assert page.evaluate("beforeTest === __S.Vie.W.A"), "Checks replaced the simulated population"
    assert page.evaluate("__tests.length >= 100 && __tests.every(t=>t.ok===true)")
    page.click("#fer")
    page.evaluate("__S.ouvre(__S.TB.findIndex(t=>t.n==='Éléments'))")
    assert page.locator("[data-atomic]").count() == 118
    page.fill("#matterSearch", "26")
    assert "Hématite" in page.inner_text("#biblio")
    page.set_viewport_size({"width": 390, "height": 844})
    page.click("#orbitOpen")
    page.select_option("#orbitMode", index=1)
    page.click("#orbitFrame")
    with page.expect_download() as download:
        page.click("#orbitCSV")
    assert len(download.value.path().read_text().splitlines()) == 10
    page.select_option("#orbitMode", index=2)
    assert page.is_hidden("#orbitCSV")
    page.click("#orbitClose")
    assert page.is_hidden("#orbitBox")
    page.goto((root / "docs/studio.html").as_uri())
    for button in page.locator("nav button").all():
        button.click()
        page.wait_for_function("document.querySelector('#shot').naturalWidth > 0")
    assert not errors, errors
    print("WebGL checks, world state, elements, mobile CSV and design gallery passed.")
    browser.close()
