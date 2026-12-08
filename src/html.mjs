// Tiny HTML helpers shared by the site and resume templates.
export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Escape, then turn **bold** into <strong>.
export const md = (s = '') => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

// Strip **bold** markers for plain-text outputs (LinkedIn).
export const plain = (s = '') => String(s).replace(/\*\*(.+?)\*\*/g, '$1');

export const join = (arr, fn) => (arr || []).map(fn).join('\n');
