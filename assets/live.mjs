// Draws the snake and the contribution city from the public contribution calendar.
// Run: node assets/live.mjs   (a GitHub Action also runs it every day)
import { writeFileSync } from 'node:fs';
const user = process.env.PROFILE_USER || 'Praneelpandey';
const res = await fetch(`https://github.com/users/${user}/contributions`);
if (!res.ok) throw new Error(`GitHub answered ${res.status}; keeping the existing graphics`);
const html = await res.text();
const counts = Object.fromEntries([...html.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>\s*(No|[\d,]+) contribution/g)].map((m) => [m[1], m[2] === 'No' ? 0 : +m[2].replace(/,/g, '')]));
const days = [...html.matchAll(/data-date="([\d-]+)" id="(contribution-day-component-(\d+)-(\d+))" data-level="(\d)"/g)].map((m) => ({ date: m[1], d: +m[3], w: +m[4], level: +m[5], n: counts[m[2]] ?? 0 })).sort((a, b) => (a.date < b.date ? -1 : 1));
if (days.length < 300) throw new Error('Could not read the contribution calendar; keeping the existing graphics');

const themes = {
  light: { panel: '#f5f5f7', line: '#dcdce1', ink: '#1d1d1f', soft: '#66666b', heat: ['#e4e4e9', '#f8c9b8', '#f59f84', '#ec6a4a', '#c9371f'] },
  dark: { panel: '#16181d', line: '#33363e', ink: '#f5f5f7', soft: '#a5a7ae', heat: ['#262930', '#6b3226', '#a8432c', '#e0593a', '#ff8a66'] },
};
const weeks = Math.max(...days.map((x) => x.w)) + 1;
const sans = `-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
for (const [theme, C] of Object.entries(themes)) {
const heat = C.heat;
const wrap = (h, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${h}" role="img" aria-label="${label}"><style>text{font-family:${sans};fill:${C.ink}}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect x="1" y="1" width="998" height="${h - 2}" rx="24" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>${body}</svg>\n`;

// ---------- snake ----------
{
  const s = (1000 - 72) / weeks, X = (w) => 36 + w * s, Y = (d) => 34 + d * s;
  const left = new Set(days.filter((x) => x.level)), path = [[-3, 3]], eaten = new Map();
  let [w, d] = path[0];
  while (left.size) {
    let best, bs = 1e9;
    for (const c of left) { const v = Math.abs(c.w - w) * 1.4 + Math.abs(c.d - d) + c.w * 0.6; if (v < bs) { bs = v; best = c; } }
    while (w !== best.w || d !== best.d) {
      if (w !== best.w) w += Math.sign(best.w - w); else d += Math.sign(best.d - d);
      path.push([w, d]);
      for (const c of left) if (c.w === w && c.d === d) { eaten.set(c, path.length - 1); left.delete(c); }
    }
  }
  while (w < weeks + 8) path.push([++w, d]);
  const last = path.length - 1, dur = +(last * 0.12).toFixed(1), pct = (i) => ((i / last) * 100).toFixed(2);
  const frames = path.map(([a, b], i) => {
    const p = path[i - 1], n = path[i + 1];
    if (p && n && a - p[0] === n[0] - a && b - p[1] === n[1] - b) return '';
    return `${pct(i)}%{transform:translate(${(a * s).toFixed(1)}px,${(b * s).toFixed(1)}px)}`;
  }).join('');
  const z = s - 3.4, body = 9;
  let css = `.b{animation:go ${dur}s linear infinite}@keyframes go{${frames}}`, cells = '', k = 0;
  for (const x of days) {
    const at = eaten.get(x);
    if (at) css += `.e${k}{animation:e${k} ${dur}s linear infinite}@keyframes e${k}{0%,${pct(at)}%{fill:${heat[x.level]}}${(+pct(at) + 0.15).toFixed(2)}%,99%{fill:${heat[0]}}}`;
    cells += `<rect${at ? ` class="e${k++}"` : ''} x="${X(x.w).toFixed(1)}" y="${Y(x.d).toFixed(1)}" width="${z.toFixed(1)}" height="${z.toFixed(1)}" rx="3.5" fill="${heat[x.level]}"/>`;
  }
  const seg = Array.from({ length: body }, (_, j) => {
    const i = body - 1 - j, g = z + 2 - i * 0.8, o = (z - g) / 2;
    const eyes = i ? '' : `<circle cx="${36 + z * 0.62}" cy="${34 + z * 0.28}" r="2.6" fill="${C.panel}"/><circle cx="${36 + z * 0.62}" cy="${34 + z * 0.72}" r="2.6" fill="${C.panel}"/>`;
    return `<g transform="translate(${-3 * s} 0)" style="transform:translate(${-3 * s}px,0);animation-delay:${(i * 0.11 - dur).toFixed(2)}s" class="b"><rect x="${(36 + o).toFixed(1)}" y="${(34 + o).toFixed(1)}" width="${g.toFixed(1)}" height="${g.toFixed(1)}" rx="5" fill="${i ? ['#ee4f2e', '#e0a83c', '#3f9468', '#3f74bd'][(i - 1) % 4] : C.ink}"/>${eyes}</g>`;
  }).join('');
  const h = Math.round(Y(7) + 32);
  writeFileSync(new URL(`snake-${theme}.svg`, import.meta.url), wrap(h, 'A snake eating my GitHub contributions from the last year', css, `<defs><clipPath id="c"><rect x="3" y="3" width="994" height="${h - 6}" rx="25"/></clipPath></defs>${cells}<g clip-path="url(#c)">${seg}</g>`));
}

// ---------- city ----------
{
  const total = days.reduce((a, x) => a + x.n, 0), active = days.filter((x) => x.n).length;
  let run = 0, streak = 0;
  for (const x of days) streak = Math.max(streak, (run = x.n ? run + 1 : 0));
  const top = Math.max(...days.map((x) => x.n), 1);
  const shade = (hex, f) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const sx = 888 / weeks, bw = sx * 0.66, dx = 4.5, dy = 8;
  let out = '';
  for (const x of [...days].sort((a, b) => a.d - b.d || a.w - b.w)) {
    const px = 72 + x.w * sx - x.d * 5, py = 300 + x.d * 12, c = heat[x.level];
    const f = (n) => n.toFixed(1), h = x.n ? 16 + 150 * Math.sqrt(x.n / top) : 0;
    const roof = `<path d="M${f(px)} ${f(py - h)}l${dx}-${dy}h${f(bw)}l-${dx} ${dy}z" fill="${c}"/>`;
    if (!h) { out += roof; continue; }
    let win = '';
    if (h > 40) for (let y = py - h + 9; y < py - 7; y += 11) win += `<path d="M${f(px + 2.5)} ${f(y)}h${f(bw - 5)}" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-dasharray="2.4 2"/>`;
    out += `<g class="up" style="animation-delay:${(x.w * 0.03 + x.d * 0.04).toFixed(2)}s"><path d="M${f(px)} ${f(py)}v-${f(h)}h${f(bw)}v${f(h)}z" fill="${shade(c, theme === 'light' ? 0.9 : 0.72)}"/><path d="M${f(px + bw)} ${f(py)}v-${f(h)}l${dx}-${dy}v${f(h)}z" fill="${shade(c, theme === 'light' ? 0.74 : 0.45)}"/>${roof}${win}</g>`;
  }
  const stat = [[total, 'contributions in 12 months', C.ink], [active, 'active days', C.ink], [streak, 'day longest streak', C.ink], [top, 'on my best day', C.ink]];
  writeFileSync(new URL(`city-${theme}.svg`, import.meta.url), wrap(410, `My year on GitHub as a city: ${stat.map((q) => q[0] + ' ' + q[1]).join(', ')}`, `.up{transform-box:fill-box;transform-origin:bottom;animation:up .9s cubic-bezier(.2,.9,.3,1.15) backwards}@keyframes up{from{transform:scaleY(0)}}`,
    `${out}${stat.map(([n, t, c], i) => `<text x="${44 + i * 238}" y="70" font-size="46" font-weight="800" style="fill:${c}">${n}</text><text x="${45 + i * 238}" y="97" font-size="18" style="fill:${C.soft}">${t}</text>`).join('')}`));
}
}
