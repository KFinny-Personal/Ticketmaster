# MasterTicket decisions

This log explains choices that affect more than one screen. When a choice changes, record the reason, the behavior users should see and the check that covers it. Keep routine changes in Git history.

## Saturday is the ticket default. Friday owns the captured map.

Both shows share an artist and venue, but each has its own event ID, calendar date and official listing. The Los Angeles Home feed pins Friday, December 11, 2026 because the seat capture belongs to that event. My Tickets defaults to Saturday, December 12 at 8 PM. A date change applies to the existing preview group. The Friday map stays labeled as a historical snapshot when viewed from Saturday.

The earlier app wrote Friday to `ticketShowId` automatically. That value could represent an untouched default or a deliberate choice. The current reader ignores that legacy field. A choice saved through Edit Details now persists as `ticketShowOverride` and wins over the default on reload. [Change 4026aed](https://github.com/KFinny-Personal/Ticketmaster/commit/4026aed5c0181b7c6d4cbbb4489606d3acfa3bce) · [Show date check](tests/ticket_show_date.py)

## Preserve custom groups across preset changes

The starter group moved from five seats to six in section 107B, row 6, seats 9–14. The storage reader recognizes the exact old v3 starter and preserves valid custom groups in their original order. Current seated previews use section, row and seat for identity. FLGA10 uses a unique GA ID and All Access uses a pass number so five visually similar cards can be tracked independently. [Seat migration 4284d78](https://github.com/KFinny-Personal/Ticketmaster/commit/4284d78a719ab76354b3fdc9c48959140707f738) · [Seat checks](tests/ticket_integrity.py) · [GA checks](tests/ga_presale.py) · [Artist checks](tests/artist_pass.py)

## Back closes one level at a time

The ticket viewer gets one history entry. Swiping updates that entry so Forward can recover the last card without making users back through every swipe. A dialog keeps the underlying event, order or viewer marker. Reload clears stale order, viewer and dialog markers because those views start closed. [Change 5e78743](https://github.com/KFinny-Personal/Ticketmaster/commit/5e78743491c0978cddffdc45ccbeb8a84b680e77) · [History checks](tests/layer_history.py)

## Size the installed app from the visible viewport

Some iPhone Home Screen launches report a height short by exactly the top safe area. That leaves a gap below the tabs. The app uses full screen height only when the full-width portrait iPhone matches that discrepancy. In other standalone cases it measures the viewport. CSS positions controls within the safe areas. Keep browser and installed-mode checks separate. [Change 87515be](https://github.com/KFinny-Personal/Ticketmaster/commit/87515beda4e80c7ec27b29133d1ba72ac1e14eb2) · [Height checks](tests/standalone_height.py)

## Refresh price ranges independently of the site

GitHub Pages serves a public static export. Local catalog refreshes and a separate GitHub Actions job make the authenticated Discovery requests. Publishing only public price data lets the app refresh ranges without a new site build. The browser accepts a feed less than 48 hours old, at least as recent as the bundled catalog, with a matching event ID and date. An explicit empty range is valid.

An event range cannot establish an individual seat price. The saved $137.24 quote applies only to Friday section 107B, row 2, seats 1–5. For unknown prices the viewer links to the selected event. [Price feed 93b4ff5](https://github.com/KFinny-Personal/Ticketmaster/commit/93b4ff58ea7149d8e739b8526b9350f63b006f80) · [Pricing checks](tests/pricing.py)

## Publish the static export from main

Every push to `main` triggers the [Pages workflow](.github/workflows/deploy-pages.yml). It builds the source with the `/Ticketmaster/` prefix and deploys the resulting artifact directly. A root-path development server can hide broken asset paths, so verify the export under that same prefix. [Change dd7c16b](https://github.com/KFinny-Personal/Ticketmaster/commit/dd7c16b0d74645027f1cb61870da631cc4a987ca) · [Pages checks](tests/pages.py)
