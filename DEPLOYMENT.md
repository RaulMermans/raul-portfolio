# Deployment

Cloudflare Pages is the only deployment target. IONOS is to keep the registration of `raulmermans.com` and nothing else.

**Checked on 27 December 2026: the domain has not been switched yet.** Its nameservers and web address still belong to IONOS, so visitors to `raulmermans.com` get the last version uploaded there. Releases from `main` reach only the Cloudflare address, `raul-portfolio.pages.dev`.

## How it works

- Cloudflare Pages is connected to this repository and publishes every push to `main`.
- Build command: `npm run build && npm run verify:export && npm run verify:canonical && npm run verify:cloudflare-pages`
- Output directory: `out/`
- Node version: 22
- Caching and `noindex` on `pages.dev` addresses: `public/_headers`
- Redirects from the old `/es` addresses: `public/_redirects`

GitHub Actions only checks the code. It never deploys and needs no deployment secrets. `main` accepts a pull request only when both CI jobs have passed on it.

A commit message that starts with `[CF-Pages-Skip]` creates no Cloudflare preview. Never use it on a merge into `main`, because the site would not be published.

## Switching the domain to Cloudflare

These steps happen in the Cloudflare and IONOS accounts, not in this repository.

1. In Cloudflare, open the zone `raulmermans.com`. Compare it with the IONOS record list and keep the mail records (MX, SPF, DKIM, autodiscover) if any address on the domain is in use.
2. Remove the imported web records (A and AAAA for the domain and for `www`) that point to IONOS. Add `www.raulmermans.com` and `raulmermans.com` as custom domains of the Pages project `raul-portfolio`.
3. Redirect `raulmermans.com` to `https://www.raulmermans.com`, keeping path and query, with status 301.
4. At IONOS, check that DNSSEC is off, then change only the nameservers to the pair that Cloudflare shows for the zone.
5. Check both addresses, HTTPS, the redirects and mail. The change can take a day or two to reach everyone.
6. Only then end the IONOS web hosting. The domain was an item inside the hosting contract, so first have IONOS confirm that it can stay without it. Also delete the old upload secrets in the GitHub repository settings.

## Before merging

```bash
npm ci
npm run lint
npm run type-check
npm run build
npm run verify:export
npm run verify:canonical
npm run verify:cloudflare-pages
```

The site is a static export, so there are no API routes or middleware. Contact uses `mailto:` links.

## If a release is faulty

Return to the last good version with the [Cloudflare Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/), then correct `main`.

Never commit credentials, account identifiers or private machine paths.
