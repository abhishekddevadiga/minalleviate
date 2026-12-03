# Alleviate content studio (Sanity)

Where the clinic edits the website: the home page, the site settings (phone,
WhatsApp, footer, social links), the 10 condition pages and their 45
sub-condition pages, the 44 treatment pages, the about, contact, awards,
fellowship, courses, management, affiliates, testimonials, media and video
pages, the staff profiles, the 20 clinic-by-condition pages, the ad landing pages, the patient reviews, blog posts, doctors and clinics.

Ad landing pages (/lp/..., /lp-knee-pain/, ...) are checked for the words
Google Ads refuses (cure, guarantee, best, PRP, stem cell, regenerative,
prolotherapy, percentages). If an edit uses one, the website build stops and
the live page stays as it was: change the word and publish again. Every publish rebuilds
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
- `both` (the default) does the two below, in order. Run it after a change that makes more of the site editable.
- `import` copies the existing content in (needs the repository secret `SANITY_AUTH_TOKEN`, an Editor token)
- `deploy-studio` publishes the studio (needs `SANITY_DEPLOY_TOKEN`, a Deploy Studio token)

## Content import

Copies the site's existing content into Sanity: blog posts, doctors, clinics,
condition, sub-condition and treatment pages, the home page and the site settings. It only adds documents Sanity does not
have yet (`--missing`), so running it again after more of the site becomes
editable brings in the new pages and leaves every edit made in the studio
alone. `--replace` instead overwrites Sanity with the copy in the code, edits
included: use it only on purpose.

```bash
cd studio
node scripts/build-import.mjs          # writes import.ndjson
npx sanity login                       # or set SANITY_AUTH_TOKEN (Editor token)
npx sanity dataset import import.ndjson production --missing
```

Migrated pictures keep their existing paths (served from the website). New
pictures uploaded in the studio are served from Sanity's image CDN.

## Headlines

In a heading, put `*stars*` around words to show them in the section's accent
style (the italic or coloured words), and `**two stars**` for bold. A new line
is a line break.

## Content modules

Smaller pages whose content lives in a data module of the website
(`data/aboutPage.ts`, `data/fellowship.ts`, ...) are listed in
`content-modules.mjs`, one Sanity document each (or one per page, for a set of pages such as the ad landing pages). Their schema is generated
from the values the module exports:

```bash
node scripts/gen-content-schema.mjs   # writes schemaTypes/contentModules.generated.js
```

Run it after adding a module or changing the shape of its exports, and wrap
each listed export in `fromCms(cms, "<name>", ...)` (see `lib/cms.ts`).
