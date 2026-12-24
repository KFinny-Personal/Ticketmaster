# Kings preview release

Open [Kings](https://kfinny-personal.github.io/Ticketmaster/?preview=kings) or My Tickets → Upcoming. Choose the three dots → Edit seats or switch rows. Tap Main (Sections 1 and 2) or Backup (Section 121) to apply immediately. Valid edits to the outgoing group are saved automatically. Use Save changes to edit without switching. Account → Edit Details has the same editor with a separate event selector. Save changes stores both four-seat groups locally under `masterticket.kings.v1`. Each page load starts on Main. Both groups come from `src/app/kings.ts`. The venue pin opens Apple Maps. The event chart highlights sections only. The Red Hawk Lounge text is supplied preview copy for sections 1 and 2. The original Summit order and its saved settings now open under Past. Use Account → Edit Details for Summit changes. Earlier walkthroughs that assume Summit is upcoming predate this release.

Run `python3 tests/kings_preview.py http://127.0.0.1:43666/Ticketmaster/ chromium webkit` against the Pages export. The Pages build attempts a Discovery refresh using the existing repository secret, retaining bundled data on failure. Check the Home footer and workflow logs for freshness. The refresh changes only the runner’s copy of discovery.json.

# MasterTicket handover

## Start here

1. Check `git status --short --branch`, `git remote -v` and `git log -1 --oneline`. Fetch `origin/main` and compare it with the working branch before integrating changes. Preserve local edits and coordinate any parallel work.
2. Compare the source revision with the most recent successful **deploy** job in [Pages runs](https://github.com/KFinny-Personal/Ticketmaster/actions/workflows/deploy-pages.yml). Open the [public preview](https://kfinny-personal.github.io/Ticketmaster/) to check behavior.
3. Read [AGENTS.md](AGENTS.md) and [CONSTRAINTS.md](CONSTRAINTS.md). Use the [architecture map](ARCHITECTURE.md) to locate the feature and [decision notes](DECISIONS.md) to check its assumptions.

## Last reviewed application behavior

The baseline is [4026aed](https://github.com/KFinny-Personal/Ticketmaster/commit/4026aed), deployed [December 12, 2026](https://github.com/KFinny-Personal/Ticketmaster/actions/runs/49023593508).

- **My Tickets** defaults to the Saturday, December 12, 2026 show at 8 PM Los Angeles time. **Account → Edit Details → Show date** saves subsequent choices in the current browser. Earlier builds stored Friday automatically. Check both a fresh visit and a returning profile when touching preferences.
- **Upcoming → View Tickets** opens the order. A second tap opens the carousel. The default is six seated previews in 107B, Row 6, seats 9–14. FLGA10 has five general admission previews. Gold All Access opens its five-pass order directly.
- **Home → For You** in Los Angeles pins the Friday show for the captured seat map. Map availability comes from December 10–11 snapshots. Saturday has no captured seat prices. The [price workflow](.github/workflows/event-prices.yml) updates event ranges separately on `event-data`.
- Orders, seat edits and ticket actions are simulations. An iPhone Wallet launch only opens the app. The prototype cannot issue an admission credential.

## Outstanding work and release checks

The [bug log](BUGS.md) records a reproducible date mismatch in the seat total test. Keep the test failure visible until both show dates are covered.

Pushing to `main` triggers the [Pages workflow](.github/workflows/deploy-pages.yml). It builds the static export. Run the [release checklist](CHECKLIST.md) separately for browser coverage and record physical iPhone checks separately from emulation. See [rollback](ROLLBACK.md) for recovery.

## Next handoff

Update this file when the baseline changes. Record the source revision, deployment run, tested URL, checks and devices, remaining failures and the next concrete action. Link the relevant bug entries and identify any pending work in another branch.
