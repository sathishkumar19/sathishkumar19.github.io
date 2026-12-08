// Build: content/*.yaml → dist/ (website + resume.pdf) and build/ (linkedin.md, report.md).
//   node src/build.mjs            full build, fails if resume > MAX_PAGES or LinkedIn limits exceeded
//   node src/build.mjs --no-pdf   skip Playwright (fast site iteration)
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PDFDocument } from 'pdf-lib';
import { loadContent, ROOT } from './content.mjs';
import { renderSite } from './templates/site.mjs';
import { renderResume, DENSITIES } from './templates/resume.mjs';
import { renderLinkedIn } from './templates/linkedin.mjs';

const MAX_PAGES = 2;
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'build');
const noPdf = process.argv.includes('--no-pdf');

const c = loadContent();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'fonts'), { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

// Static assets + fonts
for (const f of fs.readdirSync(path.join(ROOT, 'src/assets'))) {
  const src = path.join(ROOT, 'src/assets', f);
  if (fs.statSync(src).isFile()) fs.copyFileSync(src, path.join(DIST, f));
}
const fontDir = path.join(ROOT, 'node_modules/@fontsource/inter/files');
for (const w of [400, 500, 600, 700, 800]) {
  fs.copyFileSync(path.join(fontDir, `inter-latin-${w}-normal.woff2`), path.join(DIST, 'fonts', `inter-${w}.woff2`));
}
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

fs.writeFileSync(path.join(DIST, 'index.html'), renderSite(c));
console.log('✓ dist/index.html');

const li = renderLinkedIn(c);
fs.writeFileSync(path.join(OUT, 'linkedin.md'), li.markdown);
console.log('✓ build/linkedin.md');

const report = [`## Portfolio build report`, '', `- Projects: ${c.projects.length} · Learnings: ${c.learnings.length} · Certifications: ${c.certifications.length}`];
const errors = [...li.errors];

if (!noPdf) {
  const { chromium } = await import('playwright');
  let browser;
  try { browser = await chromium.launch(); }
  catch { browser = await chromium.launch({ channel: 'chrome' }); } // local fallback: installed Google Chrome
  const page = await browser.newPage();
  let pages, density;
  for (density = 0; density < DENSITIES.length; density++) {
    fs.writeFileSync(path.join(DIST, 'resume.html'), renderResume(c, density));
    await page.goto(pathToFileURL(path.join(DIST, 'resume.html')).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
    pages = (await PDFDocument.load(pdf)).getPageCount();
    fs.writeFileSync(path.join(DIST, 'resume.pdf'), pdf);
    if (pages <= MAX_PAGES) break;
  }
  await browser.close();
  density = Math.min(density, DENSITIES.length - 1);
  const ok = pages <= MAX_PAGES;
  console.log(`${ok ? '✓' : '✗'} dist/resume.pdf — ${pages} page(s), density level ${density}/${DENSITIES.length - 1}`);
  report.push(`- Resume: **${pages} page(s)** (limit ${MAX_PAGES}) at density ${density}/${DENSITIES.length - 1}${density === DENSITIES.length - 1 ? ' — ⚠️ at tightest spacing, trim content before adding more' : ''}`);
  if (!ok) errors.push(`Resume is ${pages} pages even at the tightest density — trim bullets or set \`resume: false\` on lower-value items.`);
}

report.push(`- LinkedIn copy: ${li.errors.length ? '❌ over limit' : '✅ within character limits'}`);
if (errors.length) report.push('', '### Errors', ...errors.map((e) => `- ${e}`));
fs.writeFileSync(path.join(OUT, 'report.md'), report.join('\n') + '\n');

if (errors.length) {
  console.error('\n' + errors.map((e) => `✗ ${e}`).join('\n'));
  process.exit(1);
}
