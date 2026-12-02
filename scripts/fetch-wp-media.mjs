/**
 * Pull every WordPress upload the rebuild references into `public/`, so the
 * site stops depending on the old domain being alive.
 *
 * Before this existed, migrated imagery pointed at
 * `https://alleviatepainclinic.com/wp-content/uploads/…`. That was broken two
 * ways: `next/image` rejects an unconfigured remote host (a hard 500 in dev, a
 * 400 from the optimizer in production), and the moment the rebuild takes over
 * the domain and WordPress goes away, every one of those images 404s.
 *
 * Media keeps its original `/wp-content/uploads/YYYY/MM/name.ext` path, so the
 * files answer at the same URLs the old site served them from — anything still
 * linking to them from outside keeps working.
 *
 * Idempotent: a file already on disk is left alone, so re-runs only fetch what
 * is new. Run after any migrate-*.mjs that can introduce new imagery.
 */
import fs from 'fs';
import path from 'path';
import { uploadPaths } from './lib/wp-extract.mjs';

const ORIGIN = 'https://alleviatepainclinic.com';
const PUBLIC = 'public';
const CONCURRENCY = 10;
const ATTEMPTS = 3;

const wanted = [...uploadPaths(fs.readdirSync('data').map(f => fs.readFileSync(path.join('data', f), 'utf8')))].sort();
console.log(`${wanted.length} unique uploads referenced by data/`);

const missing = wanted.filter(p => !fs.existsSync(path.join(PUBLIC, p)));
console.log(`${wanted.length - missing.length} already on disk, ${missing.length} to fetch\n`);

let ok = 0, failed = [], bytes = 0;
const queue = [...missing];

async function fetchOne(rel) {
  const dest = path.join(PUBLIC, rel);
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      // The source filenames are already percent-decoded in the data files;
      // re-encode each segment so spaces and stray characters survive the URL.
      const url = ORIGIN + '/' + rel.split('/').filter(Boolean).map(encodeURIComponent).join('/');
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (!buf.length) throw new Error('empty body');
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      ok++; bytes += buf.length;
      return;
    } catch (e) {
      // The origin sits behind Cloudflare and intermittently 5xxs under load;
      // a short backoff clears it far more often than not.
      if (attempt === ATTEMPTS) { failed.push({ rel, err: e.message }); return; }
      await new Promise(r => setTimeout(r, 800 * attempt));
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length) {
    const rel = queue.shift();
    await fetchOne(rel);
    if ((ok + failed.length) % 25 === 0) console.log(`  ${ok + failed.length}/${missing.length}…`);
  }
}));

console.log(`\nfetched ${ok} files, ${(bytes / 1048576).toFixed(1)} MB`);
if (failed.length) {
  console.log(`\n${failed.length} FAILED — these will render as a broken image:`);
  for (const f of failed) console.log(`  ${f.err.padEnd(12)} ${f.rel}`);
  process.exitCode = 1;
} else {
  console.log('every referenced upload is present in public/');
}
