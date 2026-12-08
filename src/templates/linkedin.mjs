// Renders build/linkedin.md — copy/paste text for each LinkedIn profile section.
// LinkedIn has no API for editing a personal profile, so this is applied by hand.
import { plain } from '../html.mjs';
import { fmtMonth, bulletText } from '../content.mjs';

export const LIMITS = { headline: 220, about: 2600, position: 2000, project: 2000, post: 3000 };

export function renderLinkedIn(c) {
  const errors = [];
  const check = (label, text, max) => {
    if (text.length > max) errors.push(`LinkedIn ${label}: ${text.length}/${max} characters`);
    return `<!-- ${text.length}/${max} chars -->`;
  };
  const block = (s) => '```text\n' + s + '\n```';

  const headline = plain(c.linkedin.headline).replace(/\s+/g, ' ').trim();
  const about = plain(c.linkedin.about).trim();

  const positions = c.experience.map((e) => {
    const bullets = [...(e.groups || []).flatMap((g) => g.bullets), ...(e.bullets || [])].map((b) => `• ${plain(bulletText(b))}`);
    const desc = [plain(e.summary), ...bullets].join('\n');
    const titles = e.linkedin_roles || [e.role];
    return `### ${e.company}${e.formerly ? ` (formerly ${e.formerly})` : ''} — ${fmtMonth(e.start)} to ${fmtMonth(e.end)}
**Title(s):** ${titles.join(' · ')}  \n**Location:** ${e.location}  \n**Skills to tag:** ${(e.tags || []).join(', ')}
${check(`${e.company} description`, desc, LIMITS.position)}
${block(desc)}`;
  });

  const projects = c.projects.map((p) => {
    const desc = [plain(p.summary), ...(p.highlights || []).map((h) => `• ${plain(h)}`)].join('\n');
    const url = p.links?.github || p.links?.demo || p.links?.article || '';
    return `### ${p.title} (${fmtMonth(p.date)})${url ? `\n**URL:** ${url}` : ''}  \n**Skills:** ${(p.tags || []).join(', ')}
${check(`project "${p.title}"`, desc, LIMITS.project)}
${block(desc)}`;
  });

  const posts = [...c.projects, ...c.learnings, ...c.certifications]
    .filter((x) => x.linkedin_post)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .map((x) => `### ${x.title || x.name}\n${check(`post "${x.title || x.name}"`, x.linkedin_post, LIMITS.post)}\n${block(plain(x.linkedin_post).trim())}`);

  const skills = [...new Set([
    ...c.linkedin.top_skills,
    ...c.tools.hot, ...c.tools.other,
    ...c.experience.flatMap((e) => e.tags || []),
  ])].slice(0, 100);

  const md = `# LinkedIn copy pack — ${c.basics.name}
_Generated from content/ on ${c.generatedAt.toISOString().slice(0, 10)}. Paste each block into the matching section at ${c.basics.linkedin}_

## Headline
${check('headline', headline, LIMITS.headline)}
${block(headline)}

## About
${check('about', about, LIMITS.about)}
${block(about)}

## Experience
${positions.join('\n\n')}

## Certifications (Licenses & certifications)
${c.certifications.map((x) => `- **${x.name}** — ${x.issuer}${x.year ? ` (${x.year})` : ''}${x.url ? ` — ${x.url}` : ''}`).join('\n')}

## Education
${c.education.map((x) => `- **${x.degree}** — ${x.school}, ${x.dates}${x.note ? ` (${x.note})` : ''}`).join('\n')}

## Projects
${projects.join('\n\n') || '_None yet_'}

## Skills
**Pin as top skills:** ${c.linkedin.top_skills.join(', ')}

${skills.join(', ')}

## Featured section
- Portfolio — ${c.basics.website}
- Resume (PDF) — ${c.basics.website}resume.pdf
${c.projects.filter((p) => p.links?.github).slice(0, 3).map((p) => `- ${p.title} — ${p.links.github}`).join('\n')}

## Post drafts
${posts.join('\n\n') || '_No drafts — add `linkedin_post:` to a project, learning or certification._'}
`;
  return { markdown: md, errors };
}
