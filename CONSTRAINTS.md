# Behavior to preserve

Use this guide when reviewing a change. If the requested behavior changes, update its tests and the matching section together.

## Mobile layout and navigation

- Design for 430 × 932 CSS pixels at 3× and keep controls reachable on shorter screens. Test both browser and Home Screen layouts. [The app shell](src/app/page.tsx) measures standalone height and [global styles](src/app/globals.css) apply safe areas. Applying the same inset twice can leave a gap below the tabs.
- A sheet or dialog owns the next Back action. Closing it restores the underlying screen. A swipe between tickets should never create another history entry. Keep vertical scrolling usable during a horizontal gesture.
- Keep the bottom tabs tappable on the main screens, including after closing an overlay. In the full-screen order and viewer, provide a reachable route back to Upcoming.

## Ticket state

| When changing | Preserve |
| --- | --- |
| Show date | Saturday is the initial preview. A subsequent Friday or Saturday selection survives reload. The order, calendar, viewer, Ticket Info and official event link follow the chosen show. The Friday discovery listing has its own seat snapshot. |
| Seats | Preserve valid custom seats and their order. Reject duplicates after normalization. Accept one to eight selections. Derive counts and swipe bounds from the active group. |
| Presets | The seated starter uses 107B, row 6, seats 9–14. FLGA10 uses five distinct GA IDs. Gold All Access uses five numbered passes and opens the order directly. Keep GA and artist entries free of assigned row and seat values. |
| Storage | Check existing v3 and v4 seat data, legacy artist data, missing or invalid entries and blocked storage. Keep usable in-memory state if writes fail. Avoid rewriting saved seats on read. |

The [seat reader](src/app/tickets.tsx) and [preference reader](src/app/preferences.ts) define compatibility behavior. Keep gold styling scoped to [artist passes](src/app/artist-pass.css) when editing regular tickets.

## Data boundaries

- The seat map reflects timestamped captures. Label the source date. Keep uncertain and cropped seats distinct from captured availability. Switching the preview to Saturday does not create Saturday inventory.
- Match public price ranges by event ID **and** local date. Preserve [feed validation and fallback](src/app/pricing.tsx). A range cannot establish an individual price or group total. The saved per-seat price applies only to the five documented Friday seats in [the pricing notes](README.md#event-pricing).
- Ticket graphics are decorative. Keep the prototype separate from ticket issuance, admission, payments and real transfers. Opening Wallet on a supported device does not create a pass.

## Public build

- Keep the Discovery credential in ignored local configuration or GitHub Actions secrets. Keep all values in browser bundles, URLs, logs, examples and published artifacts suitable for public access.
- Preserve the [static export](next.config.ts) and the case-sensitive `/Ticketmaster/` base path. Test asset URLs, icon links, manifest scope and launch URL from that subpath.
- Keep the [site deployment](.github/workflows/deploy-pages.yml) independent of the [price refresh](.github/workflows/event-prices.yml). A documentation or layout change needs no feed write or catalog refresh.

Use [the checklist](CHECKLIST.md) to exercise the relevant paths and [the bug history](BUGS.md) to find earlier failure cases.
