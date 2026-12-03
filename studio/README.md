# Alleviate content studio (Sanity)

Where the clinic edits blog posts, doctors and clinics. Every publish rebuilds
the website on Vercel, and the change is live in a few minutes.

## Run or deploy the studio

```bash
cd studio
npm install
export SANITY_STUDIO_PROJECT_ID=<your project id>   # sanity.io/manage
npm run dev       # http://localhost:3333
npm run deploy    # publishes it at https://alleviate.sanity.studio
```

The project id (`cp17rdst`) is set in `sanity.config.js` and `sanity.cli.js`.

## From GitHub (no terminal needed)

GitHub → Actions → **Sanity** → Run workflow:
- `import` copies the existing content in (needs the repository secret `SANITY_AUTH_TOKEN`, an Editor token)
- `deploy-studio` publishes the studio (needs `SANITY_DEPLOY_TOKEN`, a Deploy Studio token)

## One-time content import

Copies the site's existing 346 blog posts, 10 doctors and 5 clinics into Sanity.
Safe to run again: documents are matched by slug, so they are replaced, not doubled.

```bash
cd studio
node scripts/build-import.mjs          # writes import.ndjson
npx sanity login                       # or set SANITY_AUTH_TOKEN (Editor token)
npx sanity dataset import import.ndjson production --replace
```

Migrated pictures keep their existing paths (served from the website). New
pictures uploaded in the studio are served from Sanity's image CDN.
