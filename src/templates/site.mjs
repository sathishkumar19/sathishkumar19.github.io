// Renders dist/index.html — keeps the original portfolio's markup & class names so
// src/assets/style.css and script.js keep working unchanged.
import { esc, md, join } from '../html.mjs';
import { fmtMonth, fmtRange, bulletText } from '../content.mjs';

const BADGE_CLASSES = new Set(['togaf', 'gcp', 'azure', 'vmware', 'aws']);
const badgeClass = (b) => (BADGE_CLASSES.has(b) ? b : 'default');

const dots = (level) =>
  [1, 2, 3, 4, 5].map((i) => `<span class="dot ${level >= i ? 'filled' : level >= i - 0.5 ? 'half' : ''}"></span>`).join('');

const ring = (label, pct, i) => {
  const cls = ['', ' fill-green', ' fill-purple', ' fill-orange'][i % 4];
  return `<div class="breakdown-item">
          <svg class="circle-svg" viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" class="track"/><circle cx="30" cy="30" r="24" class="fill${cls}" style="--pct:${pct}"></circle><text x="30" y="35" class="pct-text">${pct}%</text></svg>
          <span>${esc(label)}</span></div>`;
};

const LINK_LABELS = { github: 'GitHub', demo: 'Live', article: 'Article', video: 'Video' };

function sectionHeader(eyebrow, title, subtitle) {
  return `<div class="section-header">
      <span class="section-eyebrow">${esc(eyebrow)}</span>
      <h2 class="section-title">${esc(title)}</h2>
      ${subtitle ? `<p class="section-subtitle">${md(subtitle)}</p>` : ''}
    </div>`;
}

export function renderSite(c) {
  const b = c.basics;
  const nav = [
    ['hero', 'Home'], ['architecture', 'Architecture'], ['agentic-ai', 'Agentic AI'],
    c.projects.length && ['projects', 'Projects'], ['skills', 'Skills'], ['experience', 'Experience'],
    ['certifications', 'Certifications'], c.learnings.length && ['learning', 'Learning'], ['contact', 'Contact'],
  ].filter(Boolean);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(b.short_name)} — ${esc(b.title)}</title>
  <meta name="description" content="${esc(c.linkedin.headline)}" />
  <meta property="og:title" content="${esc(b.short_name)} — ${esc(b.title)}" />
  <meta property="og:description" content="${esc(c.linkedin.headline)}" />
  <meta property="og:image" content="${esc(b.website)}${esc(b.photo)}" />
  <meta property="og:url" content="${esc(b.website)}" />
  <link rel="canonical" href="${esc(b.website)}" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>

  <nav id="navbar">
    <div class="nav-logo">${esc(b.initials)}</div>
    <ul class="nav-links">
      ${join(nav, ([id, label]) => `<li><a href="#${id}">${label}</a></li>`)}
      <li><a href="resume.pdf" class="nav-resume" target="_blank" rel="noopener">Resume ↓</a></li>
    </ul>
    <button class="nav-hamburger" id="hamburger" aria-label="menu">&#9776;</button>
  </nav>

  <!-- HERO -->
  <section id="hero">
    <div class="hero-bg-rings"><div class="ring ring1"></div><div class="ring ring2"></div><div class="ring ring3"></div></div>
    <div class="hero-content fade-in">
      <div class="hero-inner">
        <div class="hero-text">
          <div class="hero-badge-row">
            ${join(c.certifications, (x) => `<span class="badge badge-${badgeClass(x.badge)}">${esc(x.code || x.name)}</span>`)}
          </div>
          <h1 class="hero-name">${esc(b.short_name)}</h1>
          <div class="hero-title-row">
            ${b.title_items.map((t) => `<span class="hero-title-item">${esc(t)}</span>`).join('<span class="hero-title-sep">·</span>')}
          </div>
          <p class="hero-summary">${md(b.summary)}</p>
          <div class="hero-stats">
            <div class="stat-card"><span class="stat-num">${c.stats.years}<sup>+</sup></span><span class="stat-label">Years Experience</span></div>
            <div class="stat-card"><span class="stat-num">${c.stats.organizations}</span><span class="stat-label">Organizations</span></div>
            <div class="stat-card"><span class="stat-num">${c.stats.certifications}</span><span class="stat-label">Certifications</span></div>
            <div class="stat-card"><span class="stat-num">${c.stats.clouds}</span><span class="stat-label">Cloud Platforms</span></div>
          </div>
          <div class="hero-cta-row">
            <a href="resume.pdf" class="cta-btn cta-primary" target="_blank" rel="noopener">Download Resume (PDF)</a>
            <a href="#experience" class="cta-btn cta-secondary">Experience Timeline</a>
          </div>
        </div>
        <div class="hero-photo-wrap"><div class="hero-photo-ring"><img src="${esc(b.photo)}" alt="${esc(b.short_name)}" class="hero-photo" /></div></div>
      </div>
    </div>
  </section>

  <!-- ARCHITECTURE -->
  <section id="architecture" class="section">
    ${sectionHeader('Core Competency', 'Architecture Expertise', 'Enterprise-grade solutions spanning AI, Edge, Cloud Native and Hybrid platforms — with a strong focus on governance, patterns and resilience.')}
    <div class="arch-grid">
      ${join(c.expertise, (x, i) => `<div class="arch-card" data-index="${i}">
        <div class="arch-icon">${x.icon}</div>
        <h3>${esc(x.title)}</h3>
        <p>${md(x.text)}</p>
        ${x.tags.map((t) => `<div class="arch-tag">${esc(t)}</div>`).join('')}
      </div>`)}
    </div>
  </section>

  <!-- CLOUD -->
  <section id="cloud" class="section section-dark">
    ${sectionHeader('Platforms', 'Cloud Profile', 'Hands-on expertise across major public cloud, container and IaC platforms.')}
    <div class="cloud-grid">
      ${join(c.platforms, (x) => `<div class="cloud-card">
        <div class="cloud-logo cloud-${esc(x.style)}">${esc(x.logo)}</div>
        <h3>${esc(x.name)}</h3>
        <div class="cloud-dots">${dots(x.level)}</div>
        <p>${md(x.text)}</p>
      </div>`)}
    </div>
  </section>

  <!-- AGENTIC AI -->
  <section id="agentic-ai" class="section">
    ${sectionHeader('Cutting Edge', 'Agentic AI Experience', 'Architecture and delivery experience with enterprise AI platforms — from GPU infrastructure to multi-agent orchestration and production deployments.')}
    <div class="ai-platform-grid">
      ${join(c.ai_platforms, (x) => `<div class="ai-platform-card ai-${esc(x.style)}">
        <div class="ai-platform-logo"><span class="ai-logo-text">${esc(x.logo[0])}</span><span class="ai-logo-sub">${esc(x.logo[1])}</span></div>
        <h3>${esc(x.title)}</h3>
        <p>${md(x.text)}</p>
        <div class="ai-feats">${x.features.map((f) => `<span>${esc(f)}</span>`).join('')}</div>
      </div>`)}
    </div>
    <div class="ai-tooling-section">
      <h3 class="ai-tooling-title">Agentic AI Tooling &amp; Architectural Patterns</h3>
      <p class="ai-tooling-subtitle">Current-generation frameworks, orchestrators and infrastructure patterns used to design and build production Agentic AI systems.</p>
      <div class="ai-tooling-grid">
        ${join(c.ai_tooling, (x) => `<div class="ai-tool-card">
          <div class="ai-tool-icon">${x.icon}</div>
          <h4>${esc(x.title)}</h4>
          <ul>${x.items.map((i) => `<li>${md(i)}</li>`).join('')}</ul>
        </div>`)}
      </div>
    </div>
  </section>

  ${c.projects.length ? `<!-- PROJECTS -->
  <section id="projects" class="section section-dark">
    ${sectionHeader('Portfolio', 'Projects & Case Studies', 'Selected work — open-source projects, labs and client case studies.')}
    <div class="project-grid">
      ${join(c.projects, (p) => `<article class="project-card reveal">
        <div class="project-meta"><span class="project-kind">${esc(p.kind || 'Project')}</span><span class="project-date">${fmtMonth(p.date)}</span></div>
        <h3>${esc(p.title)}</h3>
        <p>${md(p.summary)}</p>
        ${p.highlights?.length ? `<ul class="project-highlights">${p.highlights.map((h) => `<li>${md(h)}</li>`).join('')}</ul>` : ''}
        <div class="pskill-tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        ${Object.keys(p.links || {}).length ? `<div class="project-links">${Object.entries(p.links).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${LINK_LABELS[k] || esc(k)} ↗</a>`).join('')}</div>` : ''}
      </article>`)}
    </div>
  </section>` : ''}

  <!-- SKILLS -->
  <section id="skills" class="section">
    ${sectionHeader('Hands-on', 'Skills & Competencies', 'Deep practical experience across infrastructure, cloud, AI platforms, leadership and stakeholder management.')}
    <div class="skills-layout">
      <div class="skills-bars">
        ${join(c.skill_bars, (s) => `<div class="skill-row">
          <div class="skill-info"><span class="skill-name">${esc(s.name)}</span><span class="skill-pct">${s.pct}%</span></div>
          <div class="skill-bar-track"><div class="skill-bar-fill${s.color ? ` bar-${esc(s.color)}` : ''}" data-pct="${s.pct}"></div></div>
        </div>`)}
      </div>
      <div class="skills-tags-col">
        <h3 class="skills-tags-title">Tools &amp; Technologies</h3>
        <div class="skills-tags">
          ${c.tools.hot.map((t) => `<span class="stag stag-hot">${esc(t)}</span>`).join('')}
          ${c.tools.other.map((t) => `<span class="stag">${esc(t)}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="people-skills-grid">
      ${join(c.people_skills, (x) => `<div class="pskill-card">
        <div class="pskill-icon">${x.icon}</div>
        <h3>${esc(x.title)}</h3>
        <p>${md(x.text)}</p>
        <div class="pskill-tags">${x.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
      </div>`)}
    </div>
  </section>

  <!-- EXPERIENCE -->
  <section id="experience" class="section section-dark">
    ${sectionHeader('Career', 'Work Experience', `${c.stats.years}+ years across global organizations — from systems administration to cloud architecture to AI platform delivery.`)}
    <div class="timeline">
      ${join(c.experience, (e, i) => {
        const bullets = [...(e.groups || []).flatMap((g) => g.bullets), ...(e.bullets || [])];
        const small = !bullets.length && !e.breakdown;
        return `<div class="timeline-item ${i % 2 ? 'tl-right' : 'tl-left'} reveal">
        <div class="tl-dot${e.end === 'present' ? ' tl-dot-current' : ''}"></div>
        <div class="tl-card${small ? ' tl-card-small' : ''}">
          <div class="tl-header">
            <div>
              <h3 class="tl-company">${esc(e.company)}${e.formerly ? ` <span class="tl-formerly">(formerly ${esc(e.formerly)})</span>` : ''}</h3>
              <span class="tl-role">${esc(e.role)}</span>
            </div>
            <div class="tl-meta"><span class="tl-date">${fmtRange(e.start, e.end)}</span><span class="tl-location">${esc(e.location)}</span></div>
          </div>
          <p class="tl-desc">${md(e.summary)}</p>
          ${e.progression ? `<p class="tl-progression">${esc(e.progression)}</p>` : ''}
          ${bullets.length ? `<details class="tl-details"><summary>Key contributions</summary><ul>${bullets.map((x) => `<li>${md(bulletText(x))}</li>`).join('')}</ul></details>` : ''}
          ${e.breakdown ? `<div class="tl-breakdown">${Object.entries(e.breakdown).map(([k, v], j) => ring(k, v, j)).join('')}</div>` : ''}
          <div class="tl-tags">${(e.tags || []).map((t) => `<span class="tl-tag">${esc(t)}</span>`).join('')}</div>
        </div>
      </div>`;
      })}
    </div>
  </section>

  <!-- CERTIFICATIONS -->
  <section id="certifications" class="section">
    ${sectionHeader('Credentials', 'Certifications & Education')}
    <div class="cert-grid">
      ${join(c.certifications, (x) => `<div class="cert-card">
        <div class="cert-badge cert-badge-${badgeClass(x.badge)}">${esc(x.code || '★')}</div>
        <h3>${esc(x.name)}</h3>
        <p class="cert-body">${esc(x.detail || '')}${x.year ? ` · ${esc(x.year)}` : ''}</p>
        <div class="cert-issuer">${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.issuer)} ↗</a>` : esc(x.issuer)}</div>
      </div>`)}
    </div>
    <div class="edu-list">
      ${join(c.education, (x) => `<div class="edu-item">
        <div><h4>${esc(x.degree)}${x.note ? ` <span class="edu-note">${esc(x.note)}</span>` : ''}</h4><span>${esc(x.school)}</span></div>
        <span class="edu-dates">${esc(x.dates)}</span>
      </div>`)}
    </div>
  </section>

  ${c.learnings.length ? `<!-- LEARNING -->
  <section id="learning" class="section section-dark">
    ${sectionHeader('Always Learning', 'Learning Journal', 'Notes, experiments and takeaways from what I am currently exploring.')}
    <div class="learning-list">
      ${join(c.learnings, (l) => `<article class="learning-item reveal">
        <span class="project-date">${fmtMonth(l.date)}</span>
        <div>
          <h3>${l.link ? `<a href="${esc(l.link)}" target="_blank" rel="noopener">${esc(l.title)} ↗</a>` : esc(l.title)}</h3>
          <p>${md(l.summary)}</p>
          <div class="pskill-tags">${(l.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        </div>
      </article>`)}
    </div>
  </section>` : ''}

  <!-- CONTACT -->
  <section id="contact" class="section${c.learnings.length ? '' : ' section-dark'}">
    ${sectionHeader('Get in touch', 'Contact')}
    <div class="contact-grid">
      <a href="tel:${esc(b.phone.replace(/\s/g, ''))}" class="contact-card"><div class="contact-icon">📞</div><div><div class="contact-label">Phone</div><div class="contact-value">${esc(b.phone)}</div></div></a>
      <a href="mailto:${esc(b.email)}" class="contact-card"><div class="contact-icon">✉️</div><div><div class="contact-label">Email</div><div class="contact-value">${esc(b.email)}</div></div></a>
      <a href="${esc(b.linkedin)}" target="_blank" rel="noopener" class="contact-card"><div class="contact-icon">🔗</div><div><div class="contact-label">LinkedIn</div><div class="contact-value">${esc(b.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</div></div></a>
      <a href="${esc(b.github)}" target="_blank" rel="noopener" class="contact-card"><div class="contact-icon">💻</div><div><div class="contact-label">GitHub</div><div class="contact-value">${esc(b.github.replace(/^https?:\/\//, ''))}</div></div></a>
    </div>
  </section>

  <footer>
    <p>&copy; ${c.generatedAt.getFullYear()} ${esc(b.short_name)} — ${esc(b.title)} · ${esc(b.location)} · Updated ${fmtMonth(`${c.generatedAt.getFullYear()}-${String(c.generatedAt.getMonth() + 1).padStart(2, '0')}`)}</p>
  </footer>
  <script src="script.js"></script>
</body>
</html>
`;
}
