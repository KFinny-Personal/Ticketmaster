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
  tap("View Tickets")
  seats=[('121','B',str(i)) for i in range(1,5)]+[('2','3','5'),('2','3','6'),('1','2','1'),('1','2','2')]
  expect(p.locator('.orderFields b')).to_have_text([v for seat in seats for v in seat])
  expect(p.locator('.orderTicket > strong span')).to_have_text(['']*4+['$1,210.00']*2+['$4,485.96']*2)
  expect(p.locator('.loungeOrder')).to_have_count(4)
  p.locator('.loungeOrder .loungePerks').first.tap()
  expect(p.locator('.loungeDetails[open]')).to_contain_text('Access to Red Hawk Lounge. Includes F&B.')
  p.screenshot(path=gettempdir()+'/'+engine+'-perks.png')
  tap('Back to tickets')
  p.locator('.kingsLocation').scroll_into_view_if_needed()
  p.wait_for_load_state("networkidle")
  p.locator('.kingsLocation').screenshot(path=gettempdir()+'/'+engine+'-street.png')
  tap("View seat map")
  for section in ('121','1','2'):
   p.locator('dialog[open] button').filter(has_text='Section '+section+' ·').tap()
   expect(p.locator('dialog[open] polygon + text')).to_have_text(section)
  p.screenshot(path=gettempdir()+'/'+engine+'-chart.png')
  tap('Close')
  tap('View Tickets')
  for i,seat in enumerate(seats):
   if i: tap('Next ticket')
   expect(p.locator('.ticketSlide:not([inert]) .seatInfo strong')).to_have_text(list(seat))
   perk=p.locator('.ticketSlide:not([inert]) .loungePerks')
   expect(perk).to_have_count(int(i>=4))
   amount = "$1,210.00" if i in (4,5) else "$4,485.96" if i in (6,7) else ""
   if amount:
    expect(p.locator('.ticketSlide:not([inert]) .eventTicketType')).to_contain_text(amount)
    tap('Ticket Info')
    expect(p.locator('.ticketDetails[open] dl')).to_contain_text(amount)
    tap('Close ticket info')
    p.wait_for_function("!history.state?.previewLayer")
   else:
    expect(p.locator('.ticketSlide:not([inert]) .eventTicketType')).not_to_contain_text('$')
   if i==5:
    p.screenshot(path=gettempdir()+'/'+engine+'-viewer.png')
    perk.tap()
    expect(p.locator('.loungeDetails[open]')).to_be_visible()
    tap('Back to tickets')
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
