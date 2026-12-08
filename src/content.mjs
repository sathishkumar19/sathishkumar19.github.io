// Loads + validates content/*.yaml and derives computed values.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const CONTENT = path.join(ROOT, 'content');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// js-yaml parses `2022-02` as a string but `2022` as a number — normalise to "YYYY-MM".
const ym = (v) => {
  if (v == null || v === 'present') return v;
  const s = String(v);
  if (!/^\d{4}(-\d{2})?$/.test(s)) throw new Error(`Bad date "${s}" — use YYYY-MM`);
  return s.length === 4 ? `${s}-01` : s;
};
export const fmtMonth = (v) => {
  if (v === 'present') return 'Present';
  const [y, m] = ym(v).split('-');
  return `${MONTHS[+m - 1]} ${y}`;
};
export const fmtRange = (a, b) => `${fmtMonth(a)} – ${fmtMonth(b)}`;

function loadDir(dir) {
  const full = path.join(CONTENT, dir);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full)
    .filter((f) => /\.ya?ml$/.test(f) && !f.startsWith('_'))
    .map((f) => {
      const item = yaml.load(fs.readFileSync(path.join(full, f), 'utf8'));
      for (const k of ['title', 'date', 'summary']) {
        if (!item?.[k]) throw new Error(`content/${dir}/${f}: missing "${k}"`);
      }
      return { ...item, date: ym(item.date), file: `content/${dir}/${f}` };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// Recursively replace {years} in every string.
function interpolate(node, vars) {
  if (typeof node === 'string') return node.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  if (Array.isArray(node)) return node.map((n) => interpolate(n, vars));
  if (node && typeof node === 'object') {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, interpolate(v, vars)]));
  }
  return node;
}

// A bullet may be a string or { text, resume: false }.
export const bulletText = (b) => (typeof b === 'string' ? b : b.text);
export const onResume = (b) => typeof b === 'string' || b.resume !== false;

export function loadContent(now = new Date()) {
  const raw = yaml.load(fs.readFileSync(path.join(CONTENT, 'profile.yaml'), 'utf8'));
  const [sy, sm] = ym(raw.basics.career_start).split('-').map(Number);
  const years = Math.floor((now.getFullYear() * 12 + now.getMonth() - (sy * 12 + sm - 1)) / 12);

  const profile = interpolate(raw, { years });
  for (const e of profile.experience) {
    e.start = ym(e.start);
    e.end = ym(e.end);
    if (!e.company || !e.role || !e.start || !e.end) throw new Error(`Experience entry missing company/role/start/end: ${JSON.stringify(e).slice(0, 80)}`);
  }
  const projects = interpolate(loadDir('projects'), { years });
  const learnings = interpolate(loadDir('learnings'), { years });

  const stats = {
    years,
    organizations: new Set(profile.experience.map((e) => e.company)).size,
    certifications: profile.certifications.length,
    clouds: 3,
  };
  return { ...profile, projects, learnings, stats, generatedAt: now };
}
