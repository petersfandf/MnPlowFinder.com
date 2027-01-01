# MN Plow Finder recovery guide

Owner context — Destin Peters, Peters Field & Frontier Enterprises, LLC. Public identity — MN Plow Finder. Reference release [3b159bf](https://github.com/petersfandf/MnPlowFinder.com/commit/3b159bf2d92cd4d5d6ad10bf29d2af3fd1abb070), January 1, 2027. Later verified repository files take precedence over this snapshot.

## Choose the smallest recovery

| What was lost | Start here |
| --- | --- |
| ChatGPT history | Open [README](../README.md) and [pending work](NEXT-BUILD.md). Give a new assistant [the master prompt](MASTER-PROMPT.md) and access to the latest trusted source. Leave the working site alone. |
| A recent change broke production | Find the last successful deployment in [Actions](https://github.com/petersfandf/MnPlowFinder.com/actions/workflows/static.yml). Revert only the faulty change as described below. |
| GitHub repository | Extract the latest offline source into a new directory. Preserve hidden files, especially `.github/workflows/static.yml`. Follow the restore drill. |
| Source missing, published files survive | Serve the saved static directory intact for temporary access. Recover source from another clone, backup or Git history. Use the prompt for reconstruction if those fail. |
| Domain, email or analytics access | Use the private account inventory below. Publishing code does not restore accounts. |

## Roll back a bad release

Record the current main SHA and last good SHA. Check for intervening edits. For a merged pull request, use its Revert action when available. For an ordinary single-parent commit, run the following on a clean clone, substituting the actual failed commit.

```sh
git switch main
git pull --ff-only
git switch -c repair/revert-bad-release
git revert BAD_COMMIT_SHA
npm run check
npm run test:static
npm run build:static
```

If conflicts are unclear, run `git revert --abort` during the conflict and review with the maintainer. Check generated files and commit any needed sitemap correction. Push the repair branch and open a pull request. After merging, verify the deployed commit and affected URLs. Avoid force-pushing shared history. The release before Ice Dam USA was `2dcf889`. Reverting to it removes the provider and map improvements.

## Restore drill

1. Work in a fresh directory. Keep the original archive untouched. If the archive includes `SHA256SUMS`, run `sha256sum -c SHA256SUMS` from its root on a system with that tool. Inspect any mismatch before proceeding.
2. For a quick offline inspection, run `python -m http.server 8080 --bind 127.0.0.1 --directory site` at the archive root. Open [local preview](http://127.0.0.1:8080/). External map tiles and analytics require connectivity. Stop with Ctrl+C.
3. Open `source`, or the project root in a repository clone. Match the workflow’s Node version and run the four commands below. Dependency installation requires a working npm registry or populated cache.
4. Preview `dist/public` with the same server command, replacing `site` with `dist/public`. Check direct links, search, map, email drafts and phone controls. Avoid sending test messages to providers.
5. If rebuilding GitHub, create a repository in the owner's verified account. Preserve folder structure with `package.json` at root. Before pushing main, confirm the destination, GitHub Pages source (GitHub Actions), custom domain ownership, workflow permissions and production environment. Restore branch rules separately. Check the generated site on a preview before switching traffic.
6. Verify HTTPS, direct refresh, [sitemap](https://mnplowfinder.com/sitemap.xml), [robots](https://mnplowfinder.com/robots.txt), contact routing and deployment status. Compare counts with the release being restored. Keep the previous working copy until validation is complete.

```sh
npm ci
npm run check
npm run test:static
npm run build:static
```

## What the site depends on

- **Production** — [petersfandf/MnPlowFinder.com](https://github.com/petersfandf/MnPlowFinder.com), main → GitHub Actions → GitHub Pages at https://mnplowfinder.com/. The workflow builds `dist/public`. Production is static. The included Express and database scaffolding is unnecessary for serving the directory.
- **Data** — `client/src/data/providers.json` is the provider source. Keep IDs, service names, permission-sensitive images, city lists, coordinates and city copy together. Private inbox requests do not update this file automatically.
- **Routes** — `client/src/lib/routes.ts`, `App.tsx` under `client/src`, `script/static-routes.ts` and `script/post-build.ts` must agree. Keep the 404 fallback and redirect handling in `client/index.html`. A blank deep link often means generated folders were omitted or a route changed.
- **Appearance** — Keep the original winter hero in `attached_assets/generated_images`, public assets, compact cards and neutral directory branding. Logo thumbnails are optional. Avoid full provider banners.
- **Contacts** — `client/src/config.ts` routes provider and partner inquiries to providers@mnplowfinder.com and general inquiries to info@mnplowfinder.com. Both submission flows require a working mail client and manual sending.
- **Tracking** — Rybbit script and public site ID are in `client/index.html`. Preserve the existing property when authorized. Dashboard history is external.
- **Reference checks** — 16 providers, 14 city routes, 33 canonical sitemap entries, 64 HTML entry points. [Ice Dam USA](https://mnplowfinder.com/provider/106/ice-dam-usa/) serves Rochester, Byron, Stewartville and Kasson. Its presence on all four city pages and absence from Lake City are regression checks. Update these tests when verified coverage changes.

## Maintain an independent backup

After a verified release, save the commit SHA, source and freshly built site outside GitHub and ChatGPT. From a clean verified checkout, after the build, run these commands with unique filenames.

```sh
git rev-parse HEAD
git archive --format=zip --output=../mnplow-source-RELEASE.zip HEAD
python -m zipfile -c ../mnplow-site-RELEASE.zip dist/public
```

The second archive contains the `public` folder. Serve its contents. For Git history, also run `git bundle create ../mnplow-RELEASE.bundle --all` from a complete clone and `git bundle verify ../mnplow-RELEASE.bundle`. A source snapshot alone has no commit history. Store archives privately, including any historical attachments. Keep two independent copies, one offline. Repeat the restore drill before winter.

## Private inventory to maintain outside this repository

Keep the following in an owner-controlled password manager or encrypted business records. Never place credentials, recovery codes, customer correspondence or permission evidence in this repository or an AI prompt.

- GitHub owner and recovery methods, access roles, Actions settings, Pages domain and branch protections.
- Domain registrar, renewal date, DNS host and a dated zone export including web, verification and mail records. Preserve mail records during hosting changes. Do not guess missing DNS values.
- Mail provider, alias destinations, mailbox recovery and exports of requests, listing approvals, logo permissions and withdrawals.
- Analytics and search dashboard ownership, verification methods, renewal reminders, backup locations and date of the last restore test.
