# MasterTicket bug log

## Open test issue

### Friday seat total checked against Saturday

**Reproduced December 15, 2026** on [Pages build 4026aed](https://github.com/KFinny-Personal/Ticketmaster/actions/runs/49023593508) in mobile WebKit and Chromium at 430 × 932.

Run the following from the repository root with the [browser test dependencies](CHECKLIST.md) installed.

```sh
URL=https://kfinny-personal.github.io/Ticketmaster/ ENGINE=webkit python3 tests/ticket_integrity.py
URL=https://kfinny-personal.github.io/Ticketmaster/ ENGINE=chromium python3 tests/ticket_integrity.py
```

The test restores four distinct seats in Section 107B, Row 2 and opens the seat map. [The total assertion](tests/ticket_integrity.py#L103) expects $548.96. The app correctly omits the total because My Tickets defaults to Saturday and [the saved $137.24 price](src/app/tickets.tsx#L68) applies only to Friday.

**Diagnostic result.** Selecting Friday before **Save changes** in an in-memory copy made the full script pass in both engines. The checked-in test still fails.

**Close when** the test explicitly selects Friday for the four-seat total and separately checks that Saturday shows no saved total. Run both engines against the same build. Keep the Friday price scoped to the captured show.

## Previously addressed issues

These entries link the original fixes to current checks. Use the steps to reproduce a suspected regression on the affected build.

| Symptom | How to check | Fix and regression test |
| --- | --- | --- |
| Pages assets failed after the repository rename | Load `/Ticketmaster/` directly. Check fonts, icons, manifest scope and Past artwork under that path. | [6c43fce](https://github.com/KFinny-Personal/Ticketmaster/commit/6c43fce) · [pages.py](tests/pages.py) |
| For You titles overlapped venue details | Switch cities at 320, 375 and 430 px. Check that each card's title, venue and menu fit. | [20503cd](https://github.com/KFinny-Personal/Ticketmaster/commit/20503cd) · [featured.py](tests/featured.py) |
| Bottom tabs missed taps or event content clipped | Tap through all tabs, open an event, scroll to the final listing and go back. Check the header, controls and terms banner. | [07703cf](https://github.com/KFinny-Personal/Ticketmaster/commit/07703cf) · [mobile_navigation.py](tests/mobile_navigation.py) |
| The installed layout ended 59 px early and actions covered seats | Simulate a 932 px screen with an 873 px viewport. Check the bottom edge and tap targets for every seat after scrolling. | [87515be](https://github.com/KFinny-Personal/Ticketmaster/commit/87515be) · [standalone_height.py](tests/standalone_height.py) |
| Forward lost the selected ticket or reload restored stale order history | Open ticket 3, go Back then Forward and verify ticket 3. Reload and check that the old viewer no longer intercepts navigation. | [5e78743](https://github.com/KFinny-Personal/Ticketmaster/commit/5e78743) · [layer_history.py](tests/layer_history.py) |

## Recording a new issue

Include the affected revision and URL, browser or device, viewport, saved state, exact steps, expected result and observed result. Link a sanitized capture or failing test. Once fixed, record the commit and which local, public or physical-device checks passed.
