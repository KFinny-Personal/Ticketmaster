from playwright.sync_api import sync_playwright,expect
import sys
from tempfile import gettempdir
url=sys.argv[1]
with sync_playwright() as pw:
 for engine in sys.argv[2:]:
  b=getattr(pw,engine).launch()
  p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,reduced_motion='reduce')
  p.set_default_timeout(5000)
  p.on("pageerror",lambda e:print(e))
  p.on("requestfailed",lambda r:print(r.url,r.failure))
  def tap(name): p.get_by_role("button",name=name,exact=True).tap()
  p.goto(url+'?preview=kings')
  expect(p.locator('.upcomingEventBody')).to_contain_text('Dallas Mavericks')
  p.screenshot(path=gettempdir()+'/'+engine+'-art.png')
  main = "Main Sections 1 + 2"
  backup = "Backup Section 121"
  expect(p.get_by_role("button", name=main)).to_have_attribute("aria-pressed", "true")
  tap("View Tickets")
  for is_main in (True, False):
   if not is_main:
    tap(backup)
   seats = ([("1","2","1"), ("1","2","2"), ("2","3","5"), ("2","3","6")]
            if is_main else [("121","B",str(i)) for i in range(1,5)])
   amounts = ["$4,485.96"]*2 + ["$1,210.00"]*2 if is_main else [""]*4
   expect(p.locator(".detailLocation b")).to_contain_text("4 Tickets")
   expect(p.locator(".orderFields b")).to_have_text([v for seat in seats for v in seat])
   expect(p.locator(".orderTicket > strong span")).to_have_text(amounts)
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
     expect(active.locator(".eventTicketType")).to_contain_text(amounts[i])
     tap("Ticket Info")
     expect(p.locator(".ticketDetails[open] dl")).to_contain_text(amounts[i])
     tap("Close ticket info")
     p.wait_for_function("!history.state?.previewLayer")
    else:
     expect(active.locator(".eventTicketType")).not_to_contain_text("$")
   expect(p.get_by_role("button",name="Next ticket")).to_be_disabled()
   tap("Back to Event Details")
   expect(p.locator(".pass")).to_have_count(0)
  tap("Back to My Events")
  expect(p.get_by_role("button",name=backup)).to_have_attribute("aria-pressed","true")
  tap(main)
  tap("View Tickets")
  expect(p.locator(".loungeOrder")).to_have_count(4)
  p.goto(url)
  print(p.get_by_text('Events from Ticketmaster',exact=False).first.text_content())
  tap('My Tickets')
  expect(p.locator('.upcomingEventBody')).to_contain_text('Dallas Mavericks')
  tap('Past (4)')
  p.locator('.summitPast').tap()
  expect(p.locator('.detailSummary h1')).to_contain_text('JOHN SUMMIT')
  expect(p.locator('.orderTicket')).to_have_count(6)
  tap('View Tickets')
  expect(p.locator('.ticketSlide:not([inert]) .seatInfo strong')).to_have_text(['107B','6','9'])
  expect(p.locator('.loungePerks')).to_have_count(0)
  print(engine,'passed')
  b.close()
