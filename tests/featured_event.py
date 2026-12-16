"""Check a link import on the matching Pages export, including a returning profile."""
import json
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
event = json.loads((root / "src/app/featured-event.json").read_text())["event"]
if not event:
    print("No imported event. Use ticket_show_date.py for the default preview.")
    raise SystemExit(0)
engine = os.getenv("ENGINE", "webkit")
url = os.getenv("URL", "http://127.0.0.1:43842/Ticketmaster/")
with sync_playwright() as playwright:
    browser = getattr(playwright, engine).launch()
    for width, height in [(430, 932), (320, 568)]:
        page = browser.new_page(viewport={"width": width, "height": height}, is_mobile=True,
                                has_touch=True, device_scale_factor=3, reduced_motion="reduce")
        page.set_default_timeout(7000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        def tap(label):
            page.get_by_role("button", name=label, exact=True).tap()

        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_selector(".ready")
        hero = page.locator(".feature").first
        expect(hero).to_contain_text(event["title"].split(" - ")[-1])
        hero.locator("button").first.tap()
        expect(page.locator(".realEvent h1")).to_have_text(event["title"])
        expect(page.locator(".realEvent > section > a")).to_have_attribute("href", event["url"])
        page.locator(".eventFacts summary").tap()
        if event["seatMapUrl"]:
            expect(page.get_by_role("link", name="Official seating chart")).to_have_attribute("href", event["seatMapUrl"])
        if event["ticketLimit"]:
            expect(page.locator(".eventFacts")).to_contain_text(event["ticketLimit"])
        tap("Back to feed")
        tap("My Tickets")
        expect(page.locator(".upcomingEventBody h3")).to_have_text(event["title"])
        expect(page.locator(".upcomingEventLocation")).to_contain_text(event["venue"])
        with page.expect_download() as download:
            tap("Add event to calendar")
        calendar = Path(download.value.path()).read_text()
        assert event["localDate"].replace("-", "") in calendar
        assert event["id"] + "@masterticket.local" in calendar
        if event["localTime"]:
            assert event["localTime"].replace(":", "") in calendar
        if os.getenv("EVIDENCE"):
            page.screenshot(path=Path(os.environ["EVIDENCE"]) / f"{engine}-{width}.png", scale="css")
        tap("View event details")
        expect(page.locator(".realEvent")).to_contain_text(event["venue"])
        expect(page.locator(".arena")).to_have_count(0)
        page.go_back()
        expect(page.locator(".upcomingEventPoster")).to_be_visible()
        tap("Account")
        tap("Edit Details")
        expect(page.locator(".ticketEditor")).to_contain_text(event["title"])
        expect(page.locator(".quickSeats")).to_have_count(0)
        tap("Close")
        page.wait_for_function("!history.state?.previewLayer")
        seats = json.dumps([{"admission": "artist", "passNumber": 1, "Section": "Backstage", "Row": "", "Seat": ""}])
        key = "masterticket.preview.107b.v4"
        page.evaluate("""([key, seats]) => {
            localStorage.setItem(key, seats);
            localStorage.setItem("masterticket.preferences.v1", JSON.stringify({ticketShowOverride:"vvG1IZ_oAM_0ZM"}));
        }""", [key, seats])
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector(".ready")
        tap("My Tickets")
        expect(page.locator(".upcomingEventBody h3")).to_have_text(event["title"])
        expect(page.locator(".artistPass, .orderTicket, .sampleGraphic")).to_have_count(0)
        assert page.evaluate("key => localStorage.getItem(key)", key) == seats
        assert not errors, errors
        page.close()
        print(engine, width, "passed")
    browser.close()
