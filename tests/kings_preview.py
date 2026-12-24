from playwright.sync_api import sync_playwright,expect
import sys
from tempfile import gettempdir
url=sys.argv[1]
with sync_playwright() as pw:
 for engine in sys.argv[2:]:
  b=getattr(pw,engine).launch()
  viewport = dict(width=375,height=667) if engine == "webkit" else dict(width=390,height=844)
  p=b.new_page(viewport=viewport,is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(5000)
  p.on("pageerror",lambda e:print(e))
  p.on("requestfailed",lambda r:print(r.url,r.failure))
  def tap(name): p.get_by_role("button",name=name,exact=True).tap()
  def edit_order():
   tap("Order options")
   expect(p.locator(".orderOptions button")).to_have_text(["Edit seats or switch rows"])
   if p.locator(".orderOptions").is_visible():
    assert p.locator(".orderOptions button").evaluate("""button => {
      const r = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
    }"""), "Edit action is covered or off screen"
   tap("Edit seats or switch rows")
   expect(p.locator(".ticketEditor .quickSeats")).to_be_visible()
  p.goto(url+'?preview=kings')
  expect(p.locator('.upcomingEventBody')).to_contain_text('Dallas Mavericks')
  expect(p.locator(".seatSummary li")).to_have_text([
   "Sec 1 · Row 2 · Seats 1, 2$4,485.96 each", "Sec 2 · Row 3 · Seats 5, 6$1,210.00 each"])
  p.wait_for_load_state("networkidle")
  p.screenshot(path=gettempdir()+'/'+engine+'-art.png')
  main = "Main Sections 1 + 2"
  backup = "Backup Section 121"
  expect(p.get_by_role("button", name=main)).to_have_count(0)
  tap("View Tickets")
  for is_main in (True, False):
   if not is_main:
    edit_order()
    tap(backup)
    tap("Save changes")
   seats = ([("1","2","1"), ("1","2","2"), ("2","3","5"), ("2","3","6")]
            if is_main else [("121","B",str(i)) for i in range(1,5)])
   expect(p.locator(".detailLocation b")).to_contain_text("4 Tickets")
   expect(p.locator(".orderFields b")).to_have_text([v for seat in seats for v in seat])
   expect(p.locator(".eventDetails")).not_to_contain_text("$")
   expect(p.locator(".loungeOrder")).to_have_count(4 if is_main else 0)
   if is_main:
    p.locator(".loungeOrder .loungePerks").first.tap()
    expect(p.locator(".loungeDetails[open]")).to_contain_text("Access to Red Hawk Lounge. Includes F&B.")
    tap("Back to tickets")
   tap("View seat map")
   groups = p.locator("dialog[open] button[aria-pressed]")
   expect(groups).to_have_count(2 if is_main else 1)
   for section in (("1","2") if is_main else ("121",)):
    groups.filter(has_text="Section "+section+" ·").tap()
    expect(p.locator("dialog[open] polygon + text")).to_have_text(section)
   tap("Close")
   tap("View Tickets")
   expect(p.locator(".ticketSlide")).to_have_count(4)
   for i,seat in enumerate(seats):
    if i: tap("Next ticket")
    active=p.locator(".ticketSlide:not([inert])")
    expect(active.locator(".seatInfo strong")).to_have_text(list(seat))
    expect(active.locator(".loungePerks")).to_have_count(int(is_main))
    if is_main:
     assert active.locator(".loungePerks").evaluate("el => el.offsetHeight <= 44 && getComputedStyle(el).display === 'flex'")
    expect(active).not_to_contain_text("$")
    tap("Ticket Info")
    expect(p.locator(".ticketDetails[open]")).not_to_contain_text("$")
    tap("Close ticket info")
    p.wait_for_function("!history.state?.previewLayer")
    if is_main and i == 1:
     active.locator(".loungePerks").tap()
     expect(p.locator(".loungeDetails[open]")).to_be_visible()
     tap("Back to tickets")
   expect(p.get_by_role("button",name="Next ticket")).to_be_disabled()
   tap("Back to Event Details")
   expect(p.locator(".pass")).to_have_count(0)
  edit_order()
  expect(p.get_by_label("Ticket 1 Section",exact=True)).to_have_value("121")
  tap(main)
  expect(p.get_by_label("Ticket 1 Section",exact=True)).to_have_value("1")
  tap("Save changes")
  expect(p.locator(".loungeOrder")).to_have_count(4)
  tap("Back to My Events")
  tap("Account")
  tap("Edit Details")
  tap(backup)
  p.get_by_label("Ticket 1 Seat",exact=True).fill("2")
  expect(p.get_by_role("button",name="Save changes")).to_be_disabled()
  p.get_by_label("Ticket 1 Seat",exact=True).fill("12")
  tap("Save changes")
  tap("My Tickets")
  expect(p.locator(".seatSummary")).to_contain_text("Sec 121")
  expect(p.locator(".seatSummary")).not_to_contain_text("$")
  tap("View Tickets")
  expect(p.locator(".orderFields b").nth(2)).to_have_text("12")
  p.goto(url+"?preview=kings")
  tap("View Tickets")
  expect(p.locator(".orderFields b").first).to_have_text("1")
  edit_order()
  tap(backup)
  tap("Save changes")
  expect(p.locator(".orderFields b").nth(2)).to_have_text("12")
  p.goto(url)
  print(p.get_by_text('Events from Ticketmaster',exact=False).first.text_content())
  tap('My Tickets')
  expect(p.locator('.upcomingEventBody')).to_contain_text('Dallas Mavericks')
  tap('Past (4)')
  p.locator('.summitPast').tap()
  expect(p.locator('.detailSummary h1')).to_contain_text('JOHN SUMMIT')
  expect(p.locator('.orderTicket')).to_have_count(6)
  edit_order()
  expect(p.locator(".ticketEditor .editShow h2")).to_have_text("John Summit")
  tap("Close")
  tap('View Tickets')
  expect(p.locator('.ticketSlide:not([inert]) .seatInfo strong')).to_have_text(['107B','6','9'])
  expect(p.locator('.loungePerks')).to_have_count(0)
  print(engine,'passed')
  b.close()
