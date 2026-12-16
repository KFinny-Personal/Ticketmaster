# MasterTicket architecture

MasterTicket is a Next.js static export. One React page runs the four tabs and opens events, orders, the ticket viewer and dialogs in the browser. The app has no account server, booking database or ticket issuance service.

## Follow a screen

| Starting point | Code and responsibilities |
| --- | --- |
| Launch and navigation | [layout.tsx](src/app/layout.tsx) sets viewport and Home Screen metadata and mounts the price provider. [page.tsx](src/app/page.tsx) owns launch timing, active tab, event, editor and shared seat selection. [globals.css](src/app/globals.css) and [tab-icon.tsx](src/app/tab-icon.tsx) control the shell and navigation. |
| Home and Watchlist | [events.ts](src/app/events.ts) builds the catalog and market lists. The page renders search, favorites and recently viewed events. [artwork.tsx](src/app/artwork.tsx) chooses the imagery. |
| Event browsing | [event-page.tsx](src/app/event-page.tsx) displays the selected listing. The pinned Friday event also has quantity and section filters, [venue overview](src/app/venue-map.tsx) and [interactive seat map](src/app/seat-map.tsx). |
| My Tickets | [MyTickets](src/app/tickets.tsx) owns Upcoming, Past and viewer state. For seated and FLGA10 previews, the [Upcoming poster](src/app/upcoming-event-card.tsx) opens the [order](src/app/event-details.tsx). All Access opens the order directly. |
| Viewer and actions | [ticket-carousel.tsx](src/app/ticket-carousel.tsx) handles gestures across [regular tickets](src/app/ticket-card.tsx) or [artist passes](src/app/artist-pass.tsx). [ticket-actions.tsx](src/app/ticket-actions.tsx) renders local Wallet, Upgrade, Sell and Transfer previews. Regular tickets on supported Apple devices request the Wallet app via a link. |
| Account → Edit Details | [TicketEditor](src/app/tickets.tsx) edits a draft. Saving updates the name, show and seats. Tapping a preset applies that group and the selected night immediately, then opens My Tickets. |

## Where state lives

- **Show date.** [preferences.ts](src/app/preferences.ts) restores `masterticket.preferences.v1` after hydration. It stores the profile, settings, market, saved and recent event IDs, favorite artist names and optional `ticketShowOverride`. The page resolves that ID against `ticketShows`, falls back to Saturday and supplies the show through [TicketShowContext](src/app/ticket-show.ts). The poster, calendar download, order, viewer and actions all consume that selection.
- **Seats.** [readSeats and storeSeats](src/app/tickets.tsx) use `masterticket.preview.107b.v4` in local storage, with a v3 fallback. The map edits a draft. Applying it saves the selected group and returns to My Tickets. The group is shared across nights. Changing the show date alone preserves it.
- **Temporary state.** The page holds the previous group for Undo. The Wallet preview tracks each show and ticket while My Tickets is mounted. Switching tabs unmounts My Tickets. Reloading clears both temporary states.
- **Back and Forward.** The page tracks `eventPreview`, My Tickets tracks `orderDetails` and `ticketPreview`, and [dialog-history.ts](src/app/dialog-history.ts) adds `previewLayer` for modal dialogs. Swiping replaces the current ticket position in history so Back exits the viewer in one step.

## Data and release paths

| Source | How it reaches the phone |
| --- | --- |
| Event catalog | The local [Discovery updater](scripts/refresh-events.mjs) writes [discovery.json](src/app/discovery.json). A Pages build bundles this snapshot. |
| Event price ranges | A [scheduled or manual workflow](.github/workflows/event-prices.yml) runs [refresh-prices.mjs](scripts/refresh-prices.mjs) and writes [prices.json on event-data](https://github.com/KFinny-Personal/Ticketmaster/blob/event-data/prices.json). [pricing.tsx](src/app/pricing.tsx) fetches that public file on mount and falls back to the catalog if no valid match exists. |
| Seat snapshots | [venue-shapes.json](src/app/venue-shapes.json) describes the venue overview. [seat-data.json](src/app/seat-data.json) supplies seat coordinates. [section107b.ts](src/app/section107b.ts) overlays the December 11 capture on section 107B. Other sections use December 10 data. These captures describe historical availability. |
| Public site | [GitHub Actions](.github/workflows/deploy-pages.yml) runs `npm run build:pages` on pushes to `main` or a manual run. [Next.js](next.config.ts) exports `out/` for [the /Ticketmaster/ site](https://kfinny-personal.github.io/Ticketmaster/). The [manifest](public/manifest.webmanifest) uses relative paths so Home Screen launches stay under that prefix. |

See [DECISIONS.md](DECISIONS.md) for the reasoning behind these boundaries and [EDITING.md](EDITING.md) for local setup.
