# Working on MasterTicket

This repository contains a mobile event browser and ticket preview. Start with [the handover](HANDOVER.md) for current work and [the constraints](CONSTRAINTS.md) for behavior to preserve. The live site is [GitHub Pages](https://kfinny-personal.github.io/Ticketmaster/).

## Pick up a task

1. Check the checkout with `git status --short --branch`, `git remote -v` and `git log -1 --oneline`. For integration, fetch the target branch and compare its history with your starting commit. Preserve local edits and commits from other contributors.
2. Trace the affected screen through [the architecture](ARCHITECTURE.md) and [file guide](EDITING.md). Check [past bugs](BUGS.md) for a reproduction and [decisions](DECISIONS.md) for the reason behind the current design.
3. For a UI bug, reproduce it before editing. Record the device dimensions, browser, launch mode, date selection and preset. A saved account and a fresh browser can open different screens.
4. If work is split between agents, assign each a distinct set of files. Use one checkout owner for the combined build and release. Concurrent builds in one directory share `.next/` and `out/`.

## Make the change

- Keep changes scoped to the requested behavior. Use the existing state, components and styles. Trace both the caller and the stored data before changing a default or adding a field.
- Use Node 24 from [.nvmrc](.nvmrc) and the npm lockfile. Run `npm ci` for a fresh checkout and `npm run dev` for a development server. The bundled snapshot supports local work without credentials.
- Edit source files. The build regenerates `out/`. Keep local secrets, browser profiles, test artifacts and personal file paths out of commits.
- For a regression, extend the closest existing test when it misses the failure. Keep checks specific to the affected flow. Update the relevant guide when a command, contract or decision changes.

## Verify and deliver

Follow [the release checklist](CHECKLIST.md). For documentation edits, verify paths, links and commands against the current repository. For app changes, run lint, typecheck, the Pages build and relevant browser tests. Review `git diff --cached` before committing.

A push to `main` starts [the Pages workflow](.github/workflows/deploy-pages.yml). Publish only when requested. Check the workflow for the pushed commit, then open the public URL and repeat the affected flow. If a release breaks a working flow, use [the rollback guide](ROLLBACK.md).

Report what changed, the revision, checks performed and any remaining gaps. Identify simulated device checks explicitly. For unfinished work, leave the next reproducible step in [the handover](HANDOVER.md).
