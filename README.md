# MN Plow Finder

[Live directory](https://mnplowfinder.com/) · [Deployment history](https://github.com/petersfandf/MnPlowFinder.com/actions/workflows/static.yml) · [Email templates](docs/PROVIDER-EMAILS.md) · [Next build](docs/NEXT-BUILD.md) · [Recovery guide](docs/RECOVERY.md) · [AI rebuild prompt](docs/MASTER-PROMPT.md)

MN Plow Finder helps southeast Minnesota residents and businesses find winter service providers by town and service. This guide is for the person maintaining the directory.

## Add a provider

1. **Check the inbox.** Add Business and [Claim or Update](https://mnplowfinder.com/claim-listing) open an email addressed to providers@mnplowfinder.com. The sender must send it. Nothing posts automatically. Use [reply 1](docs/PROVIDER-EMAILS.md) to acknowledge receipt.
2. **Verify the request.** Compare the public phone, URL, towns and services with the business website. Search [providers.json](client/src/data/providers.json) for the name, phone and domain to avoid duplicates. Confirm discrepancies with the business using an established contact. Keep private notes and permission records out of Git.
3. **Start a branch.** Open this repository in VS Code. Pull the latest main and create a branch such as `provider/example`. For a GitHub-only edit, use the pencil on the file and select a new branch when saving. Use the local steps below for generated files.
4. **Add one record** inside the JSON array. Separate records with commas. The email’s JSON is a draft. Replace `NEXT_ID` with a positive number above the highest ID in use. Never reuse an old ID. Replace all sample values below. Use only confirmed public information.
5. **Check every town** using the three-file checklist below. Include the main town in `serviceAreas`.
6. **Preview and publish** using the checklist below. After the live checks pass, copy the URL from **View Details** and send [reply 3](docs/PROVIDER-EMAILS.md).

<details>
<summary>Example record and field rules</summary>

```json
{
  "id": 999999,
  "name": "Example Snow Service",
  "city": "Rochester",
  "serviceAreas": ["Rochester", "Byron"],
  "services": ["Driveway plowing", "Sidewalk clearing"],
  "residential": true,
  "commercial": false,
  "ruralDriveways": false,
  "twentyFourSeven": false,
  "phoneEncoded": "NTA3LTU1NS0wMTAw",
  "website": "https://example.com/",
  "description": "Residential driveway plowing and sidewalk clearing in Rochester and Byron.",
  "featured": false,
  "accepting": false,
  "limited": false,
  "waitlist": false,
  "closed": false
}
```

- Generate the public phone value locally with `node -p "Buffer.from('507-555-0100').toString('base64')"`. Replace the example number. Remove the draft `phone` field. Base64 is reversible and provides no confidentiality.
- Use existing service spellings so filters match. Separate rooftop work from plowing. For a coverage town without a local office use `"serviceAreaOnly": true`. For a 24-hour emergency line only, pair `twentyFourSeven` with `"emergencyCallsOnly": true`.
- Set at most one availability flag. All four false means unknown. Check the rendered card before promising a particular badge. Leave `featured` false for ordinary listings. It can display a verification and insurance claim. Omit unsupported ratings and reviews.
- Optional `summary` is short card copy. `description` is the full profile. Use `email` only for an approved public contact. Use an empty website string if none is confirmed. Omit placeholder coordinates.
- After written logo approval, save a small optimized image in `client/public/` and add `"logo": "/example.png"`. Keep the thumbnail within 76 × 50 pixels and preserve its proportions. Never copy another provider’s contact details or permissions.

</details>

## Add or change a service town

| File | What to change |
| --- | --- |
| [providers.json](client/src/data/providers.json) | Add the exact town name to the provider’s `serviceAreas`. Use the same spelling and capitalization everywhere. |
| [cities.ts](client/src/data/cities.ts) | Add missing towns to `SUGGESTED_CITIES` so the default selectors and dedicated city routes include them. |
| [cityCoordinates.ts](client/src/constants/cityCoordinates.ts) | Add a verified town center latitude and longitude for a missing map marker. Use a negative longitude for Minnesota. |

Review [city copy](client/src/data/cityContent.ts) for accuracy. A city route alone does not guarantee a map marker. Test the city selector, direct city URL and map separately.

## Preview and publish

Run from the folder containing `package.json` using the VS Code terminal. Match the Node version in [the workflow](.github/workflows/static.yml). Install dependencies on first use or after lockfile changes.

```sh
npm ci
npm run dev:client
```

Open the URL printed in the terminal. Stop with Ctrl+C. Run each check and fix failures before continuing.

```sh
npm run check
npm run test:static
npm run build:static
git status --short
```

1. Review the changes, including the generated `client/public/sitemap.xml`. Commit intended files on your branch and push. Keep `dist` and `node_modules` out of Git.
2. Open a pull request into `main`. Its build creates a `static-preview` artifact. Check it before merging. Merging into main triggers GitHub Pages publication.
3. In [Actions](https://github.com/petersfandf/MnPlowFinder.com/actions/workflows/static.yml), match the commit and wait for both build and deploy to succeed.
4. On mobile and desktop, search the name, select each town and service, and try one unrelated town. Check map popups, thumbnail, contact links and hold-to-reveal number without placing a call. Open View Details and refresh the direct link. Confirm the canonical link in [sitemap.xml](https://mnplowfinder.com/sitemap.xml).
5. Record the commit and live URL in your private maintenance log. Refresh the [independent backup](docs/RECOVERY.md).

## Other routine work

| Task | Steps |
| --- | --- |
| Correct a listing | Verify the requester through an established contact. Edit the existing record. Keep its ID. If the name changes, test the old URL and preserve a redirect where needed. |
| Withdraw a logo or listing | Remove the logo field and unused asset, or remove the requested record. Review links, route tests and sitemap. Check that other providers remain. Git history may retain earlier files. |
| Change contact routing | Edit [config.ts](client/src/config.ts). Test both email drafts and check actual mailbox delivery separately with an authorized test. |
| Update design | Start with [card](client/src/components/ProviderCard.tsx), [profile](client/src/pages/ProviderPage.tsx), [map](client/src/components/ProviderMap.tsx) or [footer](client/src/components/Footer.tsx). Check small screens. |
| Before winter | Reconfirm contacts, territory, availability and permissions. Check domain renewal, HTTPS, inboxes and a backup restore. |
| Site broken | Stop publishing. See [rollback and recovery](docs/RECOVERY.md). |
