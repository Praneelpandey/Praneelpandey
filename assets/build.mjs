// Draws the profile graphics in light and dark. Run: node assets/build.mjs
// (The snake and the contribution city come from live.mjs.)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const icons = JSON.parse(readFileSync(here('icons.json'), 'utf8'));
for (const d of ['cards/', 'links/']) mkdirSync(here(d), { recursive: true });

const themes = {
  light: { panel: '#f5f5f7', tile: '#ffffff', line: '#dcdce1', ink: '#1d1d1f', soft: '#66666b', swift: '#e2432a', eye: '#ffffff', blue: '#2b6cd4', green: '#23875a', amber: '#b3740e', rose: '#bf3d63', violet: '#6b50bd', teal: '#16808a' },
  dark: { panel: '#16181d', tile: '#1f2228', line: '#33363e', ink: '#f5f5f7', soft: '#a5a7ae', swift: '#ff6b4a', eye: '#0d1117', blue: '#6ea3f5', green: '#58c493', amber: '#e3ad4f', rose: '#ee7d9c', violet: '#a490ec', teal: '#58bfc9' },
};
const sans = `-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const save = (f, s) => writeFileSync(here(f), s);
const svg = (w, h, title, ink, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}"><style>text{font-family:${sans};fill:${ink}}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>${body}</svg>\n`;
const icon = (k, x, y, s, col) => `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${icons[k].path}" fill="${col}"/>`;

// ---------- award poster (same in both themes, after the confetti folder the award came in) ----------
{
  let seed = 26;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tones = ['#e5533d', '#4d86c6', '#5aa37b', '#e9e2d3', '#d9a441', '#8a8f99'];
  // Keep confetti clear of the lettering.
  const busy = [[40, 34, 560, 96], [40, 118, 965, 356], [40, 366, 690, 500]];
  let bits = '';
  for (let i = 0; i < 330; i++) {
    const x = r() * 1000, y = r() * 530;
    if (busy.some(([a, b, c, d]) => x > a - 10 && x < c + 10 && y > b - 8 && y < d + 8)) continue;
    const w = 3 + r() * 8, h = 2.5 + r() * 3.5, a = (r() * 180) | 0;
    bits += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})"><rect class="c" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.2" fill="${tones[(r() * 6) | 0]}" style="animation-duration:${(5 + r() * 6).toFixed(1)}s;animation-delay:-${(r() * 9).toFixed(1)}s"/></g>`;
  }
  save('hero.svg', svg(1000, 530, 'Praneel Pandey. Apple WWDC26 Swift Student Challenge winner, one of 350 worldwide.', '#fff', `.c{animation:c 7s ease-in-out infinite alternate}@keyframes c{to{transform:translate(5px,9px) rotate(70deg)}}${[1, 2, 3, 4].map((n) => `.l${n}{transform:translate(${n * 6}px,${n * 6}px);animation:l${n} 5s ease-in-out infinite alternate}@keyframes l${n}{0%,15%{transform:translate(${n * 6}px,${n * 6}px)}85%,100%{transform:translate(${n * 2.5}px,${n * 7.5}px)}}`).join('')}`,
    `<defs><clipPath id="r"><rect width="1000" height="530" rx="28"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="1000" height="530" fill="#0d0d0f"/>${bits}</g>
<text x="54" y="84" font-size="42" font-weight="700" letter-spacing="-.6">Praneel Pandey</text>
${[[4, '#3f74bd'], [3, '#3f9468'], [2, '#e0a83c'], [1, '#ee4f2e']].map(([n, c]) => `<text class="l${n}" x="50" y="318" font-size="250" font-weight="800" textLength="876" lengthAdjust="spacingAndGlyphs" style="fill:${c}">WWDC26</text>`).join('')}
<text x="50" y="318" font-size="250" font-weight="800" textLength="876" lengthAdjust="spacingAndGlyphs" stroke="#0d0d0f" stroke-width="3" paint-order="stroke">WWDC26</text>
${icon('Swift', 54, 384, 92, '#f05138')}
<text x="168" y="426" font-size="47" font-weight="700" letter-spacing="-1">Swift Student Challenge</text>
<text x="169" y="472" font-size="30" style="fill:#b9babf">Winner. One of 350 worldwide.</text>`));
}

const jpg = (f) => 'data:image/jpeg;base64,' + readFileSync(here(`photos/${f}.jpg`)).toString('base64');
const orbit = (fg, hub) => `<g class="spin">${[0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><path d="M0-14V-38" stroke="${fg}" stroke-width="2.2" opacity=".7"/><circle cy="-46" r="8" fill="none" stroke="${fg}" stroke-width="2.8"/></g>`).join('')}</g><circle r="14" fill="${hub}"/>`;
const phone = (id, f, x, y, w, h) => `<g transform="translate(${x} ${y})"><rect x="-7" y="-7" width="${w + 14}" height="${h + 60}" rx="34" fill="#0d0d0f" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><clipPath id="${id}"><rect width="${w}" height="${h + 60}" rx="27"/></clipPath><image clip-path="url(#${id})" width="${w}" height="${(w * 744) / 362}" href="${jpg(f)}"/></g>`;

// ---------- BlinkBreak: the eye flies the ship ----------
{
  const eye = 'M56 290Q196 165 336 290Q196 415 56 290Z', red = '#e2452a', ink = '#0d0d0f';
  const hit = (n, a) => `@keyframes s${n}{0%,${a - 0.1}%{opacity:0;transform:none}${a}%{opacity:1;transform:none}${a + 3}%{opacity:1;transform:translateX(270px)}${a + 3.1}%,100%{opacity:0;transform:translateX(270px)}}@keyframes b${n}{0%,${a + 3}%{opacity:0;transform:scale(.3)}${a + 3.1}%{opacity:1;transform:scale(.3)}${a + 11}%,100%{opacity:0;transform:scale(1.6)}}@keyframes h${n}{0%,${a + 3}%{opacity:1}${a + 3.1}%,90%{opacity:0}98%,100%{opacity:1}}`;
  save('blinkbreak.svg', svg(1000, 560, 'BlinkBreak, the space shooter you play with your eyes. An eye looks up and down to steer a ship, and blinks to fire. Two iPhones show the game.', '#fff', `
.g,.sh,.lid,.s1,.s2,.h1,.h2,.b1,.b2{animation:8s infinite}.g{animation-name:g;animation-timing-function:cubic-bezier(.4,0,.2,1)}.sh{animation-name:sh;animation-timing-function:cubic-bezier(.4,0,.2,1)}.lid{transform-origin:196px 290px;animation-name:lid}.s1,.s2,.b1,.b2{opacity:0}.s1{animation-name:s1}.s2{animation-name:s2}.h1{animation-name:h1}.h2{animation-name:h2}.b1,.b2{transform-box:fill-box;transform-origin:center;animation-name:b1}.b2{animation-name:b2}.p1,.p2{animation:p 5s ease-in-out infinite alternate}.p2{animation-duration:6.5s;animation-direction:alternate-reverse}
@keyframes p{to{transform:translateY(-14px)}}
@keyframes g{0%,10%{transform:none}17%,42%{transform:translate(12px,-22px)}50%,76%{transform:translate(12px,22px)}86%,100%{transform:none}}
@keyframes sh{0%,11%{transform:none}20%,43%{transform:translateY(-32px)}53%,77%{transform:translateY(32px)}88%,100%{transform:none}}
@keyframes lid{0%,28%,32%,63%,67%,100%{transform:none}30%,65%{transform:scaleY(.05)}}
${hit(1, 30)}${hit(2, 65)}`,
    `<defs><clipPath id="r"><rect width="1000" height="560" rx="28"/></clipPath><clipPath id="e"><path d="${eye}"/></clipPath></defs><g clip-path="url(#r)"><rect width="1000" height="560" fill="${red}"/><circle cx="800" cy="420" r="330" fill="#f0623f"/>
<text x="52" y="112" font-size="80" font-weight="800" letter-spacing="-3">BlinkBreak</text><text x="55" y="156" font-size="25" font-weight="500">The space shooter you play with your eyes</text>
<g class="lid"><g clip-path="url(#e)"><rect x="40" y="160" width="320" height="260" fill="#fff"/><g class="g"><circle cx="196" cy="290" r="54" fill="#2f69c4"/><circle cx="196" cy="290" r="40" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.5"/><circle cx="196" cy="290" r="25" fill="${ink}"/><circle cx="214" cy="272" r="8.5" fill="#fff"/></g></g><path d="${eye}" fill="none" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/></g>
${[[438, 1], [502, 2]].map(([y, n]) => `<path class="s${n}" d="M132 ${y}h40" stroke="#fff" stroke-width="6" stroke-linecap="round"/><g class="h${n}"><rect x="431" y="${y - 14}" width="28" height="28" rx="6" transform="rotate(45 445 ${y})" fill="none" stroke="${ink}" stroke-width="5"/><circle cx="445" cy="${y}" r="4" fill="${ink}"/></g><circle class="b${n}" cx="445" cy="${y}" r="26" fill="none" stroke="#fff" stroke-width="4"/>`).join('')}
<g class="sh"><path d="M122 470L66 446L79 470L66 494Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>
<g class="p1">${phone('q1', 'screen-1', 512, 200, 200, 400)}</g><g class="p2">${phone('q2', 'screen-2', 736, 92, 236, 480)}</g></g>`));
}

for (const [theme, C] of Object.entries(themes)) {
  const out = (f, ...a) => save(`${f}-${theme}.svg`, svg(...a.slice(0, 3), C.ink, ...a.slice(3)));
  const panel = (w, h, r = 24) => `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>`;

  // ---------- recognition ----------
  const rec = [['Finalist', 'Smart India Hackathon', 'Nationals 2026'], ['92/100', 'OpenEnv Hackathon', 'Meta × Hugging Face'], ['Top 400', 'Google PromptWars', 'Challenge 3'], ['Top 15K', 'Google Big Code', 'Round 1, 2026']];
  out('recognition', 1000, 170, rec.map((q) => q.join(', ')).join('; '), '', panel(1000, 170) + rec.map(([n, a, b], i) => { const x = 28 + i * 247; return `${i ? `<path d="M${x - 16} 34V136" stroke="${C.line}" stroke-width="1.5"/>` : ''}<text x="${x}" y="76" font-size="44" font-weight="800" letter-spacing="-1.4" style="fill:${[C.blue, C.green, C.swift, C.violet][i]}">${n}</text><text x="${x}" y="112" font-size="19.5" font-weight="600">${a}</text><text x="${x}" y="138" font-size="18.5" style="fill:${C.soft}">${b}</text>`; }).join(''));

  // ---------- 2026 in photos ----------
  const year = [['February', 'Built BlinkBreak', 'My Swift Student Challenge app'], ['March', 'Won at WWDC26', 'One of 350 winners worldwide'], ['June', 'Spoke on stage', 'Swift Mumbai watch party', 'stage'], ['July', 'Visited Apple', 'Developer Center, Bengaluru', 'bengaluru'], ['July', 'Built BlinkZo', '24 hours at SwiftDidLoad, Delhi', 'delhi'], ['September', 'SIH Nationals', 'Smart India Hackathon']];
  year[1][3] = 'award';
  out('year', 1000, 826, 'My 2026: ' + year.map((q) => q.slice(0, 3).join(', ')).join('; '), '.spin{animation:sp 24s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}.fl{animation:fl 5s ease-in-out infinite alternate}@keyframes fl{to{transform:translateY(-12px)}}',
    year.map(([m, t, d, f], i) => {
      const win = i === 1, inner = f ? `<image width="320" height="300" preserveAspectRatio="xMidYMid slice" href="${jpg(f)}"/>` : i ? `<rect width="320" height="300" fill="#2857b0"/><g transform="translate(160 150) scale(2.3)">${orbit('#fff', '#f0b440')}</g>` : `<rect width="320" height="300" fill="#e2452a"/><g class="fl">${phone('ph', 'screen-1', 75, 46, 170, 300)}</g>`;
      return `<g transform="translate(${(i % 3) * 340} ${i < 3 ? 0 : 420})"><clipPath id="y${i}"><rect width="320" height="300" rx="22"/></clipPath><g clip-path="url(#y${i})">${inner}</g><g transform="translate(14 14)"><rect width="${26 + m.length * 10.2}" height="34" rx="17" fill="${win ? '#e2452a' : '#0d0d0f'}"/><text x="13" y="23" font-size="17.5" font-weight="650" style="fill:#fff">${m}</text></g><text x="2" y="340" font-size="27" font-weight="750" letter-spacing="-.5">${t}</text><text x="2" y="368" font-size="19" style="fill:${C.soft}">${d}</text></g>`;
    }).join(''));

  // ---------- tools ----------
  const names = { Jetpackcompose: 'Compose', Openjdk: 'Java', Cplusplus: 'C++', Javascript: 'JavaScript', Threedotjs: 'Three.js', Springboot: 'Spring Boot', Postgresql: 'PostgreSQL', Githubactions: 'Actions', Huggingface: 'Hugging Face', Googlegemini: 'Gemini', React: 'React Native' };
  const rows = [['Swift', 'Xcode', 'Kotlin', 'Jetpackcompose', 'Flutter', 'React', 'Python', 'Openjdk', 'Cplusplus', 'Javascript', 'Threedotjs'], ['Springboot', 'Postgresql', 'Firebase', 'Flask', 'Pydantic', 'Docker', 'Linux', 'Githubactions', 'Vercel', 'Huggingface', 'Googlegemini']];
  const tint = (h) => (h === '000000' ? C.ink : theme === 'dark' ? ({ '02569B': '#46b4f5', '00599C': '#5aa9e6', '4169E1': '#7d9bff', '3776AB': '#5fa3dd', EE0000: '#ff5a5a' }[h] || '#' + h) : ({ F7DF1E: '#c9a800', FCC624: '#c79200', FFD21E: '#c79a00', '61DAFB': '#1398bd' }[h] || '#' + h));
  const step = 194, rw = step * 11;
  out('stack', 1000, 148, 'Tools: ' + rows.flat().map((k) => names[k] || k).join(', '), `.r0{animation:mv 60s linear infinite}.r1{animation:mv 70s linear infinite reverse}@keyframes mv{to{transform:translateX(-${rw}px)}}`,
    `<defs><linearGradient id="f"><stop stop-color="#000"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="148"><rect width="1000" height="148" fill="url(#f)"/></mask>${rows.map((q, j) => `<g id="g${j}">${q.map((k, i) => `<g transform="translate(${i * step + 1} 0)"><rect y="1" width="${step - 12}" height="62" rx="16" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>${icon(k, 17, 19, 26, tint(icons[k].hex))}<text x="55" y="39" font-size="18.5" font-weight="600">${names[k] || k}</text></g>`).join('')}</g>`).join('')}</defs><g mask="url(#m)">${[4, 80].map((y, j) => `<g transform="translate(0 ${y})"><g class="r${j}"><use href="#g${j}"/><use href="#g${j}" x="${rw}"/></g></g>`).join('')}</g>`);

  // ---------- link buttons ----------
  for (const [k, t] of [['Linkedin', 'LinkedIn'], ['Gmail', 'Email'], ['Huggingface', 'Hugging Face'], ['Instagram', 'Instagram'], ['Youtube', 'YouTube']]) {
    const w = Math.round(66 + t.length * 10.2);
    out(`links/${t.toLowerCase().replace(' ', '')}`, w, 46, t, '', `<rect x="1" y="1" width="${w - 2}" height="44" rx="22" fill="${C.panel}" stroke="${C.line}" stroke-width="1.5"/>${icon(k, 18, 13, 20, C.ink)}<text x="47" y="29.5" font-size="17.5" font-weight="600">${t}</text>`);
  }
}

// ---------- project cards ----------
const D = '#0d0d0f';
const cards = [
  ['manthan', 'Manthan', '#2857b0', '#fff', 'Smart India Hackathon 2026', ['National ideas to real solutions,', 'across five microservices'], 'Java 21, Spring Boot, Docker', `<g transform="translate(390 98) scale(1.45)">${orbit('#fff', '#f0b440')}</g>`],
  ['blinkzo', 'BlinkZo', '#1c7a50', '#fff', 'SwiftDidLoad, 24 hours in Delhi', ['Plans the occasion, checks your', 'fridge, fills the cart, splits the bill'], 'SwiftUI, Foundation Models', `<g transform="translate(330 38) scale(1.2)">${[0, 1, 2].map((i) => `<rect y="${i * 34}" width="112" height="27" rx="9" fill="#fff"/><rect x="36" y="${i * 34 + 11}" width="${[60, 44, 66][i]}" height="5" rx="2.5" fill="#1c7a50" opacity=".45"/><path class="tick" d="M12 ${i * 34 + 14}l5 5 9-10" pathLength="1" style="animation-delay:${i * 0.6}s" fill="none" stroke="#e2452a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`],
  ['supportenv', 'SupportEnv', '#f0b440', D, 'OpenEnv, Meta × Hugging Face', ['Trains and grades AI agents on', 'customer support triage'], 'Python, Flask, Pydantic', `<g transform="translate(330 40) scale(1.25)">${[0.65, 0.5, 1, 0.7, 0.85].map((h, i) => `<rect class="bar" x="${i * 23}" y="${92 - 88 * h}" width="15" height="${88 * h}" rx="4" fill="${i === 2 ? '#e2452a' : D}" style="animation-delay:-${i * 0.5}s"/>`).join('')}</g>`],
  ['core', 'C.O.R.E.', '#b8325a', '#fff', 'SIH internal finalist', ['Routes citizen complaints and', 'verifies them by AI voice call'], 'Spring Boot, Qdrant, Flutter', `<g transform="translate(312 96) scale(1.25)">${Array.from({ length: 13 }, (_, i) => { const h = 16 + 72 * Math.abs(Math.sin(i * 1.15)); return `<rect class="wav" x="${i * 10}" y="${(-h / 2).toFixed()}" width="5.5" height="${h.toFixed()}" rx="2.7" fill="${i > 4 && i < 8 ? '#f0b440' : '#fff'}" style="animation-delay:-${(i * 0.17).toFixed(2)}s"/>`; }).join('')}</g>`],
  ['poltergeist', 'Poltergeist', '#5a40b0', '#fff', 'Kiroween 2026', ['AR puzzles where software bugs', 'haunt your real desk'], 'RealityKit, ARKit, Metal', `<g transform="translate(392 92) scale(1.45)"><path d="M-44 48l44-17 44 17-44 17z" fill="#46309a" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><g class="gho"><path d="M-25 24V-10a25 25 0 0 1 50 0V24l-8-7-9 7-8-7-8 7-9-7z" fill="#fff"/><circle cx="-8" cy="-8" r="4.4" fill="${D}"/><circle cx="10" cy="-8" r="4.4" fill="${D}"/></g></g>`],
  ['traveloop', 'Traveloop', '#0f6f7a', '#fff', 'Odoo × Parul Hackathon', ['Trips, budgets and documents', 'in one Android app'], 'Kotlin, Jetpack Compose', `<g transform="translate(318 62) scale(1.1)"><path class="rt" d="M4 92C30 10 70 110 128 14" fill="none" stroke="#fff" stroke-width="3.4" stroke-dasharray="6 9" stroke-linecap="round"/><circle cx="4" cy="92" r="7" fill="#fff"/><path class="pin" d="M128 16c-14-16-14-34 0-34s14 18 0 34z" fill="#f0b440"/></g>`],
];
for (const [f, t, bg, fg, tag, d, tech, art] of cards) save(`cards/${f}.svg`, svg(490, 300, `${t}. ${d.join(' ')}. ${tech}`, fg, `.spin{animation:sp 24s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}.tick{stroke-dasharray:1;animation:ti 6s infinite}@keyframes ti{0%{stroke-dashoffset:1}10%,92%{stroke-dashoffset:0}100%{stroke-dashoffset:1}}.bar{transform-box:fill-box;transform-origin:bottom;animation:ba 2.8s ease-in-out infinite alternate}@keyframes ba{to{transform:scaleY(.45)}}.wav{transform-box:fill-box;transform-origin:center;animation:ba 1.1s ease-in-out infinite alternate}.gho{animation:gh 2.8s ease-in-out infinite alternate}@keyframes gh{to{transform:translateY(-10px)}}.rt{animation:rt 1.6s linear infinite}@keyframes rt{to{stroke-dashoffset:-15}}.pin{animation:gh 1.5s ease-in-out infinite alternate}`,
  `<rect width="490" height="300" rx="26" fill="${bg}"/>${art}<text x="28" y="66" font-size="38" font-weight="800" letter-spacing="-1">${t}</text><text x="28" y="96" font-size="18" font-weight="600">${tag}</text><text x="28" y="213" font-size="22.5" font-weight="600">${d[0]}</text><text x="28" y="241" font-size="22.5" font-weight="600">${d[1]}</text><text x="28" y="275" font-size="18">${tech}</text>`));
