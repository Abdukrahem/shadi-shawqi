# Vercel deployment

The existing Vercel address is https://shadi-shawqii.vercel.app/.
The separate GitHub Pages address is https://abdukrahem.github.io/shadi-shawqi/.
Updating one hosting provider does not establish that the other has published the same build.

## Source and build

Vercel must use the source repository `Abdukrahem/shadi-shawqi`, with the Production environment tracking `main` and the repository root as Root Directory (blank or `.`).

The root `vercel.json` declares:

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Source branch enabled | `main` |
| Artifact branch disabled | `gh-pages` |

`gh-pages` contains a built static site. It has no source `package.json`, so it must not be built as the Vite application. `scripts/prepare-pages.mjs` writes a separate Vercel deployment-disable configuration into that artifact branch. GitHub Pages continues to serve those static files normally.

## Existing project settings

Repository files cannot change a Vercel project's connected repository, Root Directory, Production branch tracking, or which deployment owns a domain. In the existing **shadi-shawqii** project, confirm those settings match the source configuration above. Then open Deployments and select the newest deployment of `main`. A successful Preview still needs promotion to Production to update the production domain.

A source push triggers a deployment only if the Vercel Git integration is connected and enabled. If the deployment reports an error, the Build Logs are needed to identify it; a successful local Vite build is not proof of a completed Vercel deployment.

## Verification limits

This cloud task has no Vercel tool connection, project link, or Vercel credentials. Direct requests to the Vercel domain and Vercel API are blocked by its network policy. Repository updates and local production builds can be verified here; Vercel's build status, project settings and live production alias cannot.
