import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
await p.goto('http://localhost:3001', { waitUntil: 'networkidle', timeout: 90000 });
await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await p.waitForTimeout(2500);
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(1500);
const ids = ['conditions','treatments','how','trust','about','team','awards','locations'];
for (const id of ids) {
  const el = await p.$('#' + id);
  if (!el) { console.log('missing', id); continue; }
  await el.screenshot({ path: `${process.env.CLAUDE_JOB_DIR}/tmp/${id}.png` });
  console.log('ok', id);
}
await b.close();
