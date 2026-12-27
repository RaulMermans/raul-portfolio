# Deployment

Cloudflare Pages is the only place this site is deployed. IONOS is kept for the registration of `raulmermans.com` and nothing else: no hosting, uploads, workflow or credentials.

## How it works

- Cloudflare Pages is connected to this repository and publishes every push to `main`.
- Build command: `npm run build && npm run verify:export && npm run verify:canonical && npm run verify:cloudflare-pages`
- Output directory: `out/`
- Node version: 22
- Caching and `noindex` on `pages.dev` addresses: `public/_headers`
- Redirects from the old `/es` addresses: `public/_redirects`

GitHub Actions only checks the code. It never deploys and needs no deployment secrets. `main` accepts a pull request only when both CI jobs have passed on it.

A commit message that starts with `[CF-Pages-Skip]` creates no Cloudflare preview. Never use it on a merge into `main`, because the site would not be published.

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
