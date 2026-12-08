// Renders the A4 resume HTML that Playwright prints to dist/resume.pdf.
// `density` (0..2) tightens type/spacing; build.mjs steps it up until the PDF fits 2 pages.
import { esc, md, join } from '../html.mjs';
import { fmtMonth, bulletText, onResume } from '../content.mjs';

export const DENSITIES = [
  { fs: 9.3, lh: 1.4, gap: 1 },
  { fs: 9.0, lh: 1.36, gap: 0.85 },
  { fs: 8.7, lh: 1.32, gap: 0.7 },
];

const I = {
  phone: '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/>',
  mail: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.2L4.3 7H3.9v.6L12 13l8.1-5.4V7h-.4z"/>',
  in: '<path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm2.5 7v7.5H9V10zm1.25-4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM11 10v7.5h2.5v-4c0-1 .5-1.6 1.3-1.6s1.2.6 1.2 1.6v4h2.5V13c0-2.2-1.1-3.2-2.7-3.2-1.1 0-1.9.5-2.3 1.2V10z"/>',
  web: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.8a15 15 0 0 0-1.3-3.6A8 8 0 0 1 18.9 8zM12 4.1c.8 1.1 1.5 2.4 1.9 3.9h-3.8c.4-1.5 1.1-2.8 1.9-3.9zM4.3 14a8 8 0 0 1 0-4h3.2a16 16 0 0 0 0 4zm.8 2h2.8c.3 1.3.8 2.5 1.3 3.6A8 8 0 0 1 5.1 16zM7.9 8H5.1a8 8 0 0 1 4.1-3.6C8.7 5.5 8.2 6.7 7.9 8zM12 19.9c-.8-1.1-1.5-2.4-1.9-3.9h3.8c-.4 1.5-1.1 2.8-1.9 3.9zM14.3 14H9.7a14 14 0 0 1 0-4h4.6a14 14 0 0 1 0 4zm.5 5.6c.5-1.1 1-2.3 1.3-3.6h2.8a8 8 0 0 1-4.1 3.6zm1.7-5.6a16 16 0 0 0 0-4h3.2a8 8 0 0 1 0 4z"/>',
  pin: '<path d="M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7zm0 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" class="ic">${I[k]}</svg>`;
const bare = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const years = (e) => `${fmtMonth(e.start).split(' ')[1]} – ${e.end === 'present' ? 'Present' : fmtMonth(e.end).split(' ')[1]}`;

export function renderResume(c, density = 0) {
  const d = DENSITIES[density];
  const b = c.basics;
  const featured = c.projects.filter((p) => p.resume);
  const full = c.experience.filter((e) => (e.groups?.length || e.bullets?.length));
  const early = c.experience.filter((e) => !(e.groups?.length || e.bullets?.length));
  const ul = (items) => `<ul>${items.filter(onResume).map((x) => `<li>${md(bulletText(x))}</li>`).join('')}</ul>`;

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(b.name)} — Resume</title>
<style>
@font-face { font-family: Inter; font-weight: 400; src: url(fonts/inter-400.woff2); }
@font-face { font-family: Inter; font-weight: 500; src: url(fonts/inter-500.woff2); }
@font-face { font-family: Inter; font-weight: 600; src: url(fonts/inter-600.woff2); }
@font-face { font-family: Inter; font-weight: 700; src: url(fonts/inter-700.woff2); }
@font-face { font-family: Inter; font-weight: 800; src: url(fonts/inter-800.woff2); }
@page { size: A4; margin: 11mm 0 10mm; }
@page :first { margin-top: 0; }
:root { --navy: #0f2747; --blue: #1d5fbf; --cyan: #0e9fb8; --ink: #1f2933; --muted: #52606d; --line: #d9e2ec; --g: ${d.gap}; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
html { font-family: Inter, sans-serif; font-size: ${d.fs}pt; line-height: ${d.lh}; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
strong { font-weight: 600; color: #102a43; }
a { color: inherit; text-decoration: none; }

header { background: linear-gradient(110deg, var(--navy) 0%, #163d6e 70%, #1b4d85 100%); color: #fff; padding: 9mm 13mm 7mm; display: flex; gap: 6mm; align-items: center; }
header img { width: 25mm; height: 25mm; border-radius: 50%; object-fit: cover; border: 2px solid rgba(255,255,255,.85); flex-shrink: 0; }
header h1 { font-size: 2.35em; font-weight: 800; letter-spacing: -.02em; line-height: 1.1; }
header .title { font-size: 1.08em; font-weight: 500; color: #9fd8ff; margin: 1mm 0 2.6mm; }
.contact { display: flex; flex-wrap: wrap; gap: 1.2mm 5mm; font-size: .9em; color: #e3ecf7; }
.contact span { display: inline-flex; align-items: center; gap: 1.4mm; }
.ic { width: 1.05em; height: 1.05em; fill: #7cc7f2; }

.cols { display: grid; grid-template-columns: 60mm 1fr; }
aside { padding: calc(5.5mm * var(--g)) 6mm 0 13mm; }
main { padding: calc(5.5mm * var(--g)) 13mm 0 6mm; border-left: 1px solid var(--line); }

h2 { font-size: .92em; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; color: var(--navy); margin: calc(4.2mm * var(--g)) 0 calc(2mm * var(--g)); display: flex; align-items: center; gap: 2mm; break-after: avoid; }
h2::after { content: ''; flex: 1; height: 1.5px; background: linear-gradient(90deg, var(--blue), transparent); }
aside > h2:first-child, main > h2:first-child { margin-top: 0; }

.sk { margin-bottom: calc(2.4mm * var(--g)); break-inside: avoid; }
.sk h3 { font-size: .93em; font-weight: 700; color: var(--blue); margin-bottom: .6mm; }
.sk li { list-style: none; font-size: .9em; color: var(--ink); padding-left: 2.6mm; position: relative; line-height: 1.33; margin-bottom: .35mm; }
.sk li::before { content: ''; position: absolute; left: 0; top: .55em; width: 1.1mm; height: 1.1mm; border-radius: 50%; background: var(--cyan); }

.cert { margin-bottom: calc(1.8mm * var(--g)); break-inside: avoid; padding-left: 2.6mm; border-left: 2px solid var(--cyan); }
.cert b { display: block; font-size: .92em; font-weight: 600; line-height: 1.3; }
.cert span { font-size: .84em; color: var(--muted); }

.summary { color: #334e68; text-align: justify; hyphens: auto; }

.job { margin-bottom: calc(3.2mm * var(--g)); }
.job-head { display: flex; justify-content: space-between; align-items: baseline; gap: 3mm; break-after: avoid; }
.job-head h3 { font-size: 1.1em; font-weight: 700; color: var(--navy); }
.job-head h3 small { font-size: .8em; font-weight: 500; color: var(--muted); }
.when { font-size: .86em; color: var(--muted); white-space: nowrap; font-weight: 500; }
.role { display: flex; justify-content: space-between; gap: 3mm; font-weight: 600; color: var(--blue); font-size: .96em; break-after: avoid; }
.role span { font-weight: 400; font-size: .9em; color: var(--muted); white-space: nowrap; }
.prog { font-size: .84em; color: var(--muted); font-style: italic; margin-top: .3mm; }
.group { font-size: .88em; font-weight: 700; color: var(--cyan); text-transform: uppercase; letter-spacing: .06em; margin: calc(1.6mm * var(--g)) 0 .5mm; break-after: avoid; }
main ul { padding-left: 3.6mm; margin-top: .8mm; }
main li { margin-bottom: calc(.9mm * var(--g)); padding-left: .6mm; break-inside: avoid; }
main li::marker { color: var(--blue); }

.early { display: grid; grid-template-columns: auto 1fr auto; gap: .8mm 3mm; font-size: .93em; align-items: baseline; }
.early b { color: var(--navy); font-weight: 700; }
.early span { color: var(--muted); }

.proj { margin-bottom: calc(1.8mm * var(--g)); break-inside: avoid; }
.proj b { color: var(--navy); }
.proj a { color: var(--blue); font-size: .88em; }

.edu { margin-bottom: calc(1.8mm * var(--g)); break-inside: avoid; }
.edu b { display: block; font-size: .92em; font-weight: 600; line-height: 1.3; }
.edu span { display: block; font-size: .84em; color: var(--muted); }
</style></head>
<body>
<header>
  <img src="${esc(b.photo)}" alt="">
  <div>
    <h1>${esc(b.name)}</h1>
    <div class="title">${esc(b.title)} · ${esc(b.title_items.slice(2).join(' · ') || '')}</div>
    <div class="contact">
      <span>${icon('phone')}${esc(b.phone)}</span>
      <span>${icon('mail')}<a href="mailto:${esc(b.email)}">${esc(b.email)}</a></span>
      <span>${icon('pin')}${esc(b.location)}</span>
      <span>${icon('in')}<a href="${esc(b.linkedin)}">${esc(bare(b.linkedin))}</a></span>
      <span>${icon('web')}<a href="${esc(b.website)}">${esc(bare(b.website))}</a></span>
    </div>
  </div>
</header>
<div class="cols">
<aside>
  <h2>Skills</h2>
  ${join(c.skill_groups, (g) => `<div class="sk"><h3>${esc(g.name)}</h3><ul>${g.items.map((i) => `<li>${md(i)}</li>`).join('')}</ul></div>`)}
  <h2>Certifications</h2>
  ${join(c.certifications.filter(onResume), (x) => `<div class="cert"><b>${esc(x.name)}</b><span>${esc(x.issuer)}${x.year ? ` · ${esc(x.year)}` : ''}</span></div>`)}
  <h2>Education</h2>
  ${join(c.education, (x) => `<div class="edu"><b>${esc(x.degree)}</b><span>${esc(x.school)}</span><span>${esc(x.dates)}${x.note ? ` · ${esc(x.note)}` : ''}</span></div>`)}
</aside>
<main>
  <h2>Profile</h2>
  <p class="summary">${md(b.summary)}</p>

  <h2>Experience</h2>
  ${join(full, (e) => `<div class="job">
    <div class="job-head"><h3>${esc(e.company)}${e.formerly ? ` <small>(formerly ${esc(e.formerly)})</small>` : ''}</h3><span class="when">${fmtMonth(e.start)} – ${fmtMonth(e.end)}</span></div>
    <div class="role">${esc(e.role)}<span>${esc(e.location)}</span></div>
    ${e.progression ? `<div class="prog">${esc(e.progression)}</div>` : ''}
    ${(e.groups || []).map((g) => `<div class="group">${esc(g.name)}</div>${ul(g.bullets)}`).join('')}
    ${e.bullets?.length ? ul(e.bullets) : ''}
  </div>`)}
  ${early.length ? `<div class="early">${early.map((e) => `<b>${esc(e.company)}</b><span>${esc(e.role)} — ${md(e.summary)}</span><span class="when">${years(e)}</span>`).join('')}</div>` : ''}

  ${featured.length ? `<h2>Selected Projects</h2>
  ${join(featured, (p) => `<div class="proj"><b>${esc(p.title)}</b> — ${md(p.resume_bullet || p.summary)}${p.links?.github ? ` <a href="${esc(p.links.github)}">${esc(bare(p.links.github))}</a>` : ''}</div>`)}` : ''}
</main>
</div>
</body></html>`;
}
