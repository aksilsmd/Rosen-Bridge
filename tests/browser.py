"""Optional smoke checks. Install Playwright and its Chromium browser separately."""
import json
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
    before = page.evaluate("__S.Vie.W.step")
    page.click("#advanceOne")
    assert page.evaluate("__S.Vie.W.step") == before + 10
    assert page.locator("#traceList li").count() > 0
    with page.expect_download() as events:
        page.click("#saveLog")
    report = json.loads(events.value.path().read_text())
    assert any(p["decisions"] for p in report["people"] if p["species"] == "humain")
    page.click("#anim_")
    assert page.evaluate("__S.Vie.W.A.find(a=>a.id===__S.CAV.id).e !== 'humain'")
    page.click("#inspectToggle")
    assert page.is_hidden("#fieldRead")
    page.click("#inspectToggle")
    assert page.is_visible("#fieldRead")
    page.select_option("#meadow", value="1.55")
    page.evaluate("window.beforeTest = __S.Vie.W.A; document.getElementById('ver').click()")
    assert page.evaluate("beforeTest === __S.Vie.W.A"), "Checks replaced the simulated population"
    assert page.evaluate("__tests.length >= 100 && __tests.every(t=>t.ok===true)")
    page.click("#fer")
    page.click("#launch")
    page.fill("#searchLab", "elements")
    page.locator("#labHits button").filter(has_text="Éléments").click()
    assert page.is_hidden("#fieldRead")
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
        page.locator("#shot").evaluate("img=>img.decode()")
    assert not errors, errors
    print("WebGL checks, field observations, world state, elements, mobile CSV and design gallery passed.")
    browser.close()
