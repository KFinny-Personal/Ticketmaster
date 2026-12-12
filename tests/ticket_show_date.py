"""Switch the preview night without losing the selected tickets."""
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from ticket_navigation import open_order

FRIDAY = "vvG1IZ_oAM_0ZM"
SATURDAY = "vvG1IZ_2TeSLQM"
url = os.getenv("URL", "http://127.0.0.1:43842/Ticketmaster/")
engine = os.getenv("ENGINE", "webkit")

with sync_playwright() as playwright:
    browser = getattr(playwright, engine).launch()
    page = browser.new_page(viewport={"width": 430, "height": 932}, device_scale_factor=3,
                            is_mobile=True, has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))

    def tap(label):
        page.get_by_role("button", name=label, exact=True).tap()

    def edit():
        tap("Account")
        tap("Edit Details")
        return page.get_by_label("Show date")

    def reload_tickets():
        page.reload(wait_until="domcontentloaded")
        page.locator(".ready").first.wait_for()
        tap("My Tickets")

    page.goto(url, wait_until="domcontentloaded")
    page.locator(".ready").first.wait_for()
    tap("My Tickets")
    expect(page.locator(".upcomingEventDate")).to_contain_text("Sat • Dec 12")
    # The previous release wrote Friday even for users who never chose a date.
    page.evaluate("""friday => {
        const key = 'masterticket.preferences.v1';
        const prefs = JSON.parse(localStorage.getItem(key));
        localStorage.setItem(key, JSON.stringify({...prefs, ticketShowId: friday}));
    }""", FRIDAY)
    reload_tickets()
    expect(page.locator(".upcomingEventDate")).to_have_text("Sat • Dec 12, 2026 • 8:00 PM")
    with page.expect_download() as event:
        tap("Add event to calendar")
    calendar = Path(event.value.path()).read_text()
    assert "DTSTART;TZID=America/Los_Angeles:20261212T200000" in calendar
    assert f"UID:{SATURDAY}@" in calendar
    open_order(page)
    expect(page.locator(".detailDate")).to_contain_text("Sat • Dec 12")
    expect(page.locator(".orderTicket")).to_have_count(6)
    tap("Open ticket 1")
    expect(page.locator(".ticketDateLine")).to_contain_text("Sat • Dec 12")
    tap("Ticket Info")
    info = page.get_by_role("dialog", name="Ticket Info")
    expect(info).to_contain_text("Sat 12 Dec")
    expect(info.locator(".officialPriceLink")).to_have_attribute("href", re.compile("0A0064FFC2CDF6B7", re.I))
    tap("Close ticket info")
    page.wait_for_function("!history.state?.previewLayer")
    reload_tickets()
    selector = edit()
    expect(selector).to_have_value(SATURDAY)
    selector.select_option(FRIDAY)
    tap("Use 5 FLGA10 General Admission tickets")
    expect(page.locator(".upcomingEventDate")).to_contain_text("Fri • Dec 11")
    reload_tickets()
    expect(page.locator(".upcomingEventDate")).to_contain_text("Fri • Dec 11")
    selector = edit()
    selector.select_option(SATURDAY)
    tap("Save changes")
    reload_tickets()
    open_order(page)
    expect(page.locator(".detailDate")).to_contain_text("Sat • Dec 12")
    expect(page.locator(".orderTicket")).to_have_count(5)
    expect(page.locator(".orderTicket").first).to_contain_text("FLGA10")
    assert not errors, errors
    browser.close()
    print(f"{engine}: date switch, persistence, calendar, order, viewer, event link and retained GA preset passed")
