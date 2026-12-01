# Phase 1 — protect your work BEFORE applying any update

Run these in your project folder (PowerShell / Terminal). Nothing here deletes your work.

## 0. Look first
    git status
    git stash list

Your repo currently has only 2 commits on `master`, **no remote** (nothing is backed up off your computer),
and ~100 uncommitted changes (the Order System work, moved components, the AI function moved to /api, etc.).

## 1. Fix the RAIN/rain case problem and snapshot everything on a backup branch
Git tracks `src/assets/RAIN/` but your code imports `src/assets/rain/`. Windows/macOS hide this; Vercel (Linux) does not.
`core.ignorecase=true` can also make Git silently skip the images, so turn it off for this repo:

    git config core.ignorecase false
    git checkout -b backup/pre-artist-platform
    git rm -r --cached src/assets/RAIN
    git add -A
    git status                      # check: .env.local must NOT be listed
    git commit -m "SNAPSHOT: everything as of before the artist platform work"
    git tag baseline-snapshot
    git ls-files src/assets         # you should see src/assets/rain/... only (24 images), no RAIN

## 2. Work on a feature branch (master and the backup stay untouched)
    git checkout -b feature/artist-platform

## 3. Off-machine backup (strongly recommended)
Create a PRIVATE empty repo on GitHub, then:

    git remote add origin <your-private-repo-url>
    git push -u origin backup/pre-artist-platform feature/artist-platform master --tags

## 4. Updating package-lock.json
`package.json` gained `@supabase/supabase-js`. Vercel runs `npm ci`, which fails if the lockfile is out of sync.
Either run `npm install` yourself, or copy the `package-lock.json` in this ZIP over yours (it was generated from your
lockfile + that one dependency and verified with `npm ci` in a clean folder).

## 5. Security
Your ZIP contained `.env.local` with a live `VERCEL_OIDC_TOKEN`. It is gitignored (good) — don't share it; rotate it.

## To undo everything later
    git checkout master            # your original committed state
    git checkout backup/pre-artist-platform   # your work exactly as it was before this project
