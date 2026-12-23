# Deploying to Cloudflare Pages

The app is a static site: `npm run build` writes everything to `apps/web/dist`.
Cloudflare Pages builds it from GitHub on every push, with a preview link for every branch and pull request.

## One-time setup in the Cloudflare dashboard

1. **Workers & Pages → Create → Pages → Import an existing Git repository.**
   Authorise the Cloudflare GitHub app for `Joeb1603/LanguageApp` if asked, then pick the repo.
2. **Project name:** `tokipona` (this gives `tokipona.pages.dev`).
3. **Production branch:** `main`.
4. **Build settings:**
   | Setting | Value |
   | --- | --- |
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `apps/web/dist` |
   | Root directory | *(leave empty: the repo root, so the workspace packages install)* |
5. **Environment variables** (Production and Preview): `NODE_VERSION` = `22`.
6. **Save and Deploy.** The first build takes a minute or two.
7. **Custom domain:** in the project, **Custom domains → Set up a custom domain → `tokipona.joe-bainbridge.com`**.
   Because `joe-bainbridge.com` is on Cloudflare, it adds the CNAME record for you. HTTPS is issued automatically.

After that, every push to `main` deploys to production, and every other branch or PR gets its own preview URL
(shown on the PR as a Cloudflare check).

## Notes

- `apps/web/public/_headers` stops the service worker and `index.html` from being cached, so updates reach installed apps.
  Installed apps pick up a new version on the next launch.
- Each build writes `version.json` (its commit, PR number and date). The path's version label compares it with the running
  build, so it must never be cached or precached by the service worker.
- `apps/web/public/404.html` must stay: without it Pages answers a missing file with the home page and `200 OK`, and an app
  updating in the middle of a deploy saves that as its code. For the same reason `/assets/*` has no long cache time.
- Progress lives in each browser's IndexedDB. Moving to another domain later means people would need to export and
  import their progress, so pick the final domain before sharing the link widely.
- Cloudflare now also offers Workers Builds for Git-connected sites. Pages is still supported and is simpler for a static site;
  switching later only changes hosting, not the app.
