# MasterTicket release checklist

The [Pages workflow](.github/workflows/deploy-pages.yml) builds and publishes every push to `main`. It skips browser tests. Run these checks before releasing a site change and repeat the affected flows on [the public site](https://kfinny-personal.github.io/Ticketmaster/).

## Build the Pages export

- [ ] Check `git status --short --branch`, `git diff` and `git diff --cached`. Confirm the intended files and keep credentials, generated output and private test captures out of the commit.
- [ ] From the repository root, use Node 24 and npm. Stop on any failure. The checked-in catalog is enough for the build.

```sh
npm ci
npm run lint
npm run typecheck
npm run build:pages
```

- [ ] Serve only the exported site under its case-sensitive Pages path. Leave this terminal running.

```sh
preview_root=$(mktemp -d)
ln -s "$PWD/out" "$preview_root/Ticketmaster"
python3 -m http.server 43842 --bind 127.0.0.1 --directory "$preview_root"
```

## Exercise mobile browsers

In another terminal at the repository root, use a Python environment with Playwright, Pillow and both browser engines. For a fresh environment run these commands once.

```sh
test_env=$(mktemp -d)
python3 -m venv "$test_env/venv"
. "$test_env/venv/bin/activate"
python3 -m pip install playwright Pillow
python3 -m playwright install webkit chromium
```

For the original John Summit demo, run the core checks below. For a link selected with `npm run event:set`, run `ENGINE=webkit URL=http://127.0.0.1:43842/Ticketmaster/ python3 -B tests/featured_event.py` and repeat with `ENGINE=chromium` instead of running Summit-specific tests. Check the exact venue, date and official URL. For a published selection use the same test with the public URL. The explicit URL overrides the different development ports in the [test scripts](tests/). Keep the trailing slash and omit query strings because `pages.py` compares the manifest scope with the exact URL.

```sh
check_masterticket() (
  set -e
  export URL="$1" PYTHONDONTWRITEBYTECODE=1
  shift
  for engine in webkit chromium
  do
    for suite in "$@"
    do
      ENGINE="$engine" python3 "tests/$suite.py"
    done
  done
)

preview_url=http://127.0.0.1:43842/Ticketmaster/
check_masterticket "$preview_url" pages ticket_show_date standalone_height layer_history
URL="$preview_url" python3 -B tests/mobile_navigation.py
URL="$preview_url" python3 -B tests/gestures.py
```

- [ ] Verify assets, icons, fonts and manifest. Check the six seated previews, Saturday default, Friday selection after reload, calendar date, Back and swipe. The navigation script launches both browsers. The touch gesture script uses Chromium.
- [ ] Add suites for the areas changed, for example `check_masterticket "$preview_url" ga_presale artist_pass ticket_actions`. The file `ticket_navigation.py` is a shared helper.
- [ ] Compare failures with [BUGS.md](BUGS.md), including the Friday pricing assumption in `ticket_integrity.py`. Report any failures explicitly. After a fix, rebuild and repeat the affected cases.

| Area | Additional suite names |
| --- | --- |
| Layout, order, motion | `mobile_matrix` `event_details` |
| Seats and presets | `seat_map` `seat_sync` `ga_map` `ga_presale` `artist_pass` |
| Ticket editor and actions | `ticket_integrity` `ticket_previews` `ticket_actions` |
| Discovery and data | `featured` `discovery_controls` `preferences` `venue` `pricing` |

- [ ] Review captures in `test-results/` at 430 × 932 and a short viewport. Check all four tab targets, the last seat above the action bar and the event header. Exercise normal and reduced motion. Record physical iPhone Safari and Home Screen checks separately from simulated safe areas.

## Verify the release

- [ ] After publication, match the intended `main` commit to the successful **deploy** job in [Pages runs](https://github.com/KFinny-Personal/Ticketmaster/actions/workflows/deploy-pages.yml). After a PR merge use the resulting commit on `main`.
- [ ] In the same test shell, run the public checks and repeat the changed flow.

```sh
live_url=https://kfinny-personal.github.io/Ticketmaster/
check_masterticket "$live_url" pages ticket_show_date
```

- [ ] Record the SHA, run link, URL, browser results, evidence and any untested device behavior in the handoff. For a failure, capture the exact steps in [BUGS.md](BUGS.md) and follow [ROLLBACK.md](ROLLBACK.md) if needed.
