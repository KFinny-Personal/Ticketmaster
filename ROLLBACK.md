# Recover a MasterTicket release

## Identify the failure

Record the public URL, failing device or browser, steps, and last verified working commit. Compare the failing release with [Pages runs](https://github.com/KFinny-Personal/Ticketmaster/actions/workflows/deploy-pages.yml). A failed build can leave the previous deployment live.

| Symptom | Check first |
| --- | --- |
| Failed build or deploy | Inspect the failing step. Retry the same job for a transient failure only after confirming the target revision is still intended. |
| Missing assets or blank page | Check the exact `/Ticketmaster/` path and run `tests/pages.py` against the public URL. |
| Wrong date or seats on one device | Compare a fresh browser context with the affected profile. Preserve saved choices while diagnosing. |
| Missing prices | Check the [price refresh](.github/workflows/event-prices.yml), event ID, local date and `event-data` feed. Reverting the app leaves this independent feed in place. |

## Revert a confirmed regression

Use a separate worktree so the current checkout keeps its changes. Start from the repository root. Confirm `origin` points to `KFinny-Personal/Ticketmaster`.

```sh
git remote get-url origin
git fetch origin main
git log --oneline --first-parent -15 origin/main
```

Replace the placeholder with the **offending commit**, then inspect its diff and parents. Verify that reversing it preserves later changes. If the commit mixes a regression with unrelated work, prepare a focused fix instead.

```sh
bad_commit=REPLACE_WITH_OFFENDING_SHA
git show --stat --format=fuller "$bad_commit"
git show "$bad_commit"
git rev-list --parents -n 1 "$bad_commit"
git merge-base --is-ancestor "$bad_commit" origin/main
```

Proceed only if the ancestry check succeeds and the commit has one parent. A merge commit requires a separate review of which parent to retain. Run each step in order and stop on errors.

```sh
recovery_root=$(mktemp -d)
recovery_branch="revert/$(git rev-parse --short "$bad_commit")"
git worktree add -b "$recovery_branch" "$recovery_root/site" origin/main
cd "$recovery_root/site"
git revert --no-edit "$bad_commit"
git diff --check origin/main...HEAD
git diff origin/main...HEAD
```

If the revert conflicts, inspect `git status`. Resolve only the intended changes, stage the resolved paths and use `git revert --continue`. To abandon an in-progress revert, use `git revert --abort` in the recovery worktree. Preserve the original checkout and shared branch history.

## Review and verify

1. Run the [release checklist](CHECKLIST.md) from the recovery worktree. Serve its own export on a free port. Reproduce the original failure on the bad version and verify the fix with the same steps. Check saved preferences as well as a fresh profile.
2. When authorized, push the recovery branch with `git push -u origin "$recovery_branch"`. Open a pull request against `main` with the failing SHA, reproduction, scope and evidence. Review any intervening changes before merging.
3. Merging triggers [Pages deployment](.github/workflows/deploy-pages.yml). Confirm the deployed SHA and run the public checks in [CHECKLIST.md](CHECKLIST.md). Record the recovery commit, run URL and results in [BUGS.md](BUGS.md) and the [handover](HANDOVER.md).
