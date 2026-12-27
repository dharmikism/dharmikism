// Draws the profile artwork. No dependencies.
//   node scripts/build.mjs static   -> assets/ (hero and project cards)
//   node scripts/build.mjs live     -> output/ (activity chart and open-source card, needs GITHUB_TOKEN)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const USER = 'dharmikism';
const PR = { owner: 'Automattic', repo: 'mongoose', number: 16958 };

const font = (w) => readFileSync(new URL(`../fonts/bricolage-${w}.woff2`, import.meta.url)).toString('base64');
const FONTS = [500, 800]
  .map((w) => `@font-face{font-family:B;font-weight:${w};src:url(data:font/woff2;base64,${font(w)}) format('woff2')}`)
  .join('');

const svg = (w, h, label, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">
<style>${FONTS}text{font-family:B,system-ui,sans-serif;font-weight:500}.b{font-weight:800}.c{transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:no-preference){${css}}</style>
${body}
</svg>
`;

const RED = '#C8371F', GREEN = '#0B5D4B', BLUE = '#1D4FC4', PLUM = '#45215C', GOLD = '#F4B321', SLATE = '#26303D';

// ---------- hero ----------
const shapes = {
  star: (s) => {
    const p = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? s * 0.45 : s, a = (Math.PI / 5) * i - Math.PI / 2;
      return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
    });
    return `<polygon points="${p.join(' ')}"/>`;
  },
  ring: (s) => `<circle r="${s * 0.68}" fill="none" stroke="currentColor" stroke-width="${s * 0.42}"/>`,
  bolt: (s) => `<polygon points="${[[0.15, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.15, 1], [0.6, -0.2], [0.05, -0.2]].map(([x, y]) => `${x * s},${y * s}`).join(' ')}"/>`,
};

function hero(theme) {
  const ink = theme === 'dark' ? '#F0F3F6' : '#1B222B';
  const back = theme === 'dark' ? '#2B3441' : '#D9DEE4';
  const accent = theme === 'dark' ? '#FFC53D' : '#C8371F';
  const colors = [RED, BLUE, GOLD, GREEN, PLUM, RED, BLUE];
  const pair = { 1: 'star', 4: 'star', 2: 'bolt', 6: 'bolt' };
  const W = 107, H = 128, GAP = 10;
  let css = `
.f,.k{animation-duration:14s;animation-iteration-count:infinite;animation-timing-function:ease-in-out}
@keyframes in{0%,49%{transform:scaleX(0)}100%{transform:scaleX(1)}}
@keyframes out{0%{transform:scaleX(1)}49%,100%{transform:scaleX(0)}}
@keyframes f1{0%,40%{transform:scaleX(1)}42%,56%{transform:scaleX(0)}58%,100%{transform:scaleX(1)}}
@keyframes k1{0%,42%{transform:scaleX(0)}44%,54%{transform:scaleX(1)}56%,100%{transform:scaleX(0)}}
@keyframes f2{0%,75%{transform:scaleX(1)}77%,91%{transform:scaleX(0)}93%,100%{transform:scaleX(1)}}
@keyframes k2{0%,77%{transform:scaleX(0)}79%,89%{transform:scaleX(1)}91%,100%{transform:scaleX(0)}}
@keyframes roll{0%,29%{transform:translateY(0)}33%,62%{transform:translateY(-46px)}66%,95%{transform:translateY(-92px)}100%{transform:translateY(-138px)}}
.roll{animation:roll 9s cubic-bezier(.6,0,.2,1) infinite}`;
  const tiles = [...'DHARMIK'].map((ch, i) => {
    const x = i * (W + GAP), c = colors[i], onC = c === GOLD ? '#241A00' : '#fff';
    const d = (0.25 + i * 0.13).toFixed(2);
    css += `.i${i}{animation:in .6s ${d}s ease-in-out both}.o${i}{animation:out .6s ${d}s ease-in-out both}`;
    const g = pair[i] === 'star' ? 1 : pair[i] === 'bolt' ? 2 : 0;
    if (g) css += `.f${i}{animation-name:f${g};animation-delay:2s}.k${i}{animation-name:k${g};animation-delay:2s}`;
    const rect = (fill) => `<rect width="${W}" height="${H}" rx="14" fill="${fill}"/>`;
    const letter = `<g class="c f f${i}">${rect(c)}<text class="b" x="${W / 2}" y="93" font-size="84" text-anchor="middle" fill="${onC}">${ch}</text></g>`;
    const symbol = g ? `<g class="c k k${i}" transform="scale(0 1)">${rect(ink)}<g transform="translate(${W / 2} ${H / 2})" fill="${accent}">${shapes[pair[i]](32)}</g></g>` : '';
    return `<g transform="translate(${x} 0)"><g class="c o${i}" transform="scale(0 1)">${rect(back)}</g><g class="c i${i}">${letter}${symbol}</g></g>`;
  });
  const words = ['web apps', 'AI tools', 'games', 'web apps'];
  return svg(810, 192, 'Dharmik. I build web apps, AI tools and games.', css, `${tiles.join('\n')}
<clipPath id="w"><rect x="0" y="142" width="810" height="50"/></clipPath>
<text x="0" y="178" font-size="36" fill="${ink}">I build</text>
<g clip-path="url(#w)"><g class="roll">${words.map((w, i) => `<text class="b" x="100" y="${178 + i * 46}" font-size="36" fill="${accent}">${w}</text>`).join('')}</g></g>`);
}

// ---------- cards ----------
function card({ bg, ink = '#fff', title, desc, foot, place, art, css = '' }) {
  const medal = place
    ? `<circle cx="33" cy="207" r="11" fill="${ink}"/><text class="b" x="33" y="212" font-size="14" text-anchor="middle" fill="${bg}">${place}</text>`
    : '';
  return svg(400, 232, `${title}. ${desc} ${foot}`, css, `<clipPath id="card"><rect width="400" height="232" rx="14"/></clipPath>
<g clip-path="url(#card)"><rect width="400" height="232" fill="${bg}"/>${art}</g>
<text class="b" x="22" y="155" font-size="27" fill="${ink}">${title}</text>
<text x="22" y="180" font-size="15.5" fill="${ink}">${desc}</text>
${medal}<text x="${place ? 52 : 22}" y="212" font-size="14" fill="${ink}">${foot}</text>`);
}

function baton() {
  const ys = [28, 64, 100];
  const css = `@keyframes run{0%{transform:translate(70px,64px);opacity:0}5%{opacity:1}22%{transform:translate(170px,64px)}55%{transform:translate(240px,var(--y))}80%,92%{transform:translate(306px,var(--y));opacity:1}100%{transform:translate(306px,var(--y));opacity:0}}
.r{animation:run 6s ease-in-out infinite both}.r1{animation-delay:.35s}.r2{animation-delay:.7s}
@keyframes got{0%,78%{fill-opacity:.18}84%,95%{fill-opacity:1}100%{fill-opacity:.18}}.g{animation:got 6s infinite both}.g1{animation-delay:.35s}.g2{animation-delay:.7s}`;
  return card({
    bg: GREEN, title: 'Baton', desc: 'One disclosure, sent to the right campus offices', foot: 'Winner, ServiceNow CoInnovation Day 2026', place: 1, css,
    art: `<g fill="none" stroke="#7FE0C3" stroke-opacity=".55" stroke-width="3" stroke-linejoin="round">${ys.map((y) => `<path d="M70 64H170L240 ${y}H306"/>`).join('')}</g>
<circle cx="58" cy="64" r="22" fill="#7FE0C3"/><circle cx="58" cy="58" r="7" fill="${GREEN}"/><path d="M45 76a13 11 0 0 1 26 0z" fill="${GREEN}"/>
${ys.map((y, i) => `<rect class="g g${i}" x="318" y="${y - 13}" width="50" height="26" rx="6" fill="#7FE0C3" fill-opacity="1" stroke="#7FE0C3" stroke-width="2"/>`).join('')}
${ys.map((y, i) => `<g class="r r${i}" style="--y:${y}px" transform="translate(${200 + i * 30} ${y})"><rect x="-15" y="-5" width="30" height="10" rx="5" fill="#FFC53D"/><rect x="-4" y="-5" width="8" height="10" fill="#fff"/></g>`).join('')}`,
  });
}

function roamly() {
  const pts = [[42, 92], [112, 50], [186, 84], [262, 36], [350, 70]];
  const at = [8, 24, 40, 56, 72];
  const len = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  let acc = 0;
  const cum = pts.map((p, i) => (acc += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  const css = `@keyframes pin{0%{transform:translate(${pts[0][0]}px,${pts[0][1]}px)}${pts.map((p, i) => `${at[i]}%{transform:translate(${p[0]}px,${p[1]}px)}`).join('')}100%{transform:translate(${pts[4][0]}px,${pts[4][1]}px)}}
@keyframes road{0%{stroke-dashoffset:${len.toFixed(1)}}${cum.map((c, i) => `${at[i]}%{stroke-dashoffset:${(len - c).toFixed(1)}}`).join('')}100%{stroke-dashoffset:0}}
.pin{animation:pin 9s linear infinite}.road{stroke-dasharray:${len.toFixed(1)};animation:road 9s linear infinite}
@keyframes hop{50%{transform:translateY(-4px)}}.hop{animation:hop .7s ease-in-out infinite}`;
  return card({
    bg: BLUE, title: 'Roamly', desc: 'Accessible trip planning you can talk to', foot: '2nd place, 24 Hours Build-A-Thon 2026', place: 2, css,
    art: `<g fill="#3E6FE0"><path d="M-10 -10H120L96 22L40 34L-10 28Z"/><path d="M150 -10H236L222 24L176 40L146 18Z"/><path d="M280 126L300 92L352 96L410 84V126Z"/><path d="M60 126L88 96L140 104L152 126Z"/></g>
<polyline points="${pts.join(' ')}" fill="none" stroke="#9DBBFF" stroke-width="4" stroke-dasharray="1 9" stroke-linecap="round"/>
<polyline class="road" points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${BLUE}" stroke="#fff" stroke-width="3.5"/>`).join('')}
<g class="pin" transform="translate(${pts[4].join(' ')})"><g class="hop"><path d="M0 0C-5 -11 -14 -15 -14 -26A14 14 0 0 1 14 -26C14 -15 5 -11 0 0Z" fill="#FFC53D"/><circle cy="-26" r="5.5" fill="${BLUE}"/></g></g>`,
  });
}

function gamehub() {
  const order = ['star', 'ring', 'bolt', 'star', 'bolt', 'ring'];
  const win = { star: [8, 88], ring: [32, 92], bolt: [56, 96] };
  let css = '';
  for (const [k, [a, b]] of Object.entries(win))
    for (const n of [0, 1]) {
      const s = a + n * 7;
      css += `@keyframes u${k}${n}{0%,${s + 2}%{transform:scaleX(0)}${s + 4}%,${b}%{transform:scaleX(1)}${b + 1.5}%,100%{transform:scaleX(0)}}@keyframes d${k}${n}{0%,${s}%{transform:scaleX(1)}${s + 2}%,${b + 1.5}%{transform:scaleX(0)}${b + 3}%,100%{transform:scaleX(1)}}
.u${k}${n}{animation:u${k}${n} 9s infinite both}.d${k}${n}{animation:d${k}${n} 9s infinite both}`;
    }
  const seen = {};
  return card({
    bg: RED, title: 'Game Hub', desc: 'Three memory games, one of them live multiplayer', foot: '3rd place, SUH Build-A-Thon 2026', place: 3, css,
    art: order.map((k, i) => {
      const n = (seen[k] = (seen[k] ?? -1) + 1);
      return `<g transform="translate(${22 + i * 61} 32)"><g class="c d${k}${n}" transform="scale(0 1)"><rect width="51" height="72" rx="8" fill="#8E1F0D"/><rect x="7" y="7" width="37" height="58" rx="4" fill="none" stroke="#E8836F" stroke-width="2"/></g>
<g class="c u${k}${n}"><rect width="51" height="72" rx="8" fill="#fff"/><g transform="translate(25.5 36)" fill="${k === 'star' ? '#D98E00' : BLUE}" color="${GREEN}">${shapes[k](16)}</g></g></g>`;
    }).join(''),
  });
}

function pulsesplit() {
  const T = 75;
  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const heart = (x) => { const t = ((x % T) + T) % T; return bump(t, 20, 2.2) * 21 - bump(t, 26, 2.4) * 13 + bump(t, 45, 3) * 9 - bump(t, 51, 3) * 5; };
  const lung = (x) => Math.sin((2 * Math.PI * x) / (T * 2)) ** 2 * Math.sin((2 * Math.PI * x) / 7.5) * 11;
  const path = (f, x0, x1, y) => { let d = ''; for (let x = x0; x <= x1; x += 1) d += `${d ? 'L' : 'M'}${x} ${(y - f(x)).toFixed(1)}`; return d; };
  return card({
    bg: PLUM, title: 'PulseSplit', desc: 'Separates heart sounds from lung sounds', foot: 'Research prototype: U-Net, Python, Streamlit',
    css: `@keyframes slide{to{transform:translateX(-${T * 2}px)}}.s{animation:slide 5s linear infinite}`,
    art: `<clipPath id="l"><rect x="22" y="0" width="134" height="124"/></clipPath><clipPath id="r"><rect x="214" y="0" width="164" height="124"/></clipPath>
<g fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
<g clip-path="url(#l)"><path class="s" d="${path((x) => heart(x) + lung(x), 20, 310, 68)}" stroke="#fff"/></g>
<path d="M162 68H174C190 68 186 38 206 38M174 68C190 68 186 98 206 98" stroke="#B99ACB"/>
<g clip-path="url(#r)"><path class="s" d="${path(heart, 212, 532, 38)}" stroke="#FF8A7A"/><path class="s" d="${path(lung, 212, 532, 98)}" stroke="#7FD4F5"/></g></g>`,
  });
}

function fixonce() {
  const css = `@keyframes a{0%,4%{opacity:0;transform:translateY(8px)}9%,95%{opacity:1;transform:none}100%{opacity:0}}
@keyframes b{0%,34%{opacity:0;transform:translateY(12px)}40%,95%{opacity:1;transform:none}100%{opacity:0}}
@keyframes dots{0%,12%{opacity:0}15%,32%{opacity:1}35%,100%{opacity:0}}
@keyframes tick{0%,42%{stroke-dashoffset:26}50%,100%{stroke-dashoffset:0}}
.a{animation:a 7s infinite both}.d{animation:b 7s infinite both}.e{animation:dots 7s infinite both}.t{stroke-dasharray:26;animation:tick 7s infinite both}`;
  return card({
    bg: GOLD, ink: '#241A00', title: 'FixOnce', desc: 'Brings tested fixes into your AI chats', foot: 'Chrome extension and FastAPI backend', css,
    art: `<g class="a"><path d="M182 18H366a12 12 0 0 1 12 12V56H182a12 12 0 0 1-12-12V30a12 12 0 0 1 12-12Z" fill="#241A00"/><text x="274" y="42" font-size="15" text-anchor="middle" fill="#fff">Why won’t it install?</text></g>
<g class="e" opacity="0" fill="#241A00"><circle cx="34" cy="92" r="5"/><circle cx="50" cy="92" r="5"/><circle cx="66" cy="92" r="5"/></g>
<g class="d"><path d="M22 68H232a12 12 0 0 1 12 12V104a12 12 0 0 1-12 12H34a12 12 0 0 1-12-12Z" fill="#fff"/><circle cx="48" cy="92" r="13" fill="${GREEN}"/><path class="t" d="M41 92l5 6l10 -11" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><text class="b" x="72" y="97" font-size="16" fill="#241A00">Tested fix found</text></g>`,
  });
}

function openSource(state) {
  const merged = state === 'MERGED';
  const status = { MERGED: 'Merged pull request', OPEN: 'Open pull request' }[state] ?? 'Pull request';
  const len = 260;
  return card({
    bg: SLATE, title: 'mongoose', desc: 'Open source: a timestamps fix for the MongoDB library', foot: `${status} #${PR.number}`,
    css: `@keyframes draw{0%{stroke-dashoffset:${len}}45%,92%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.w{stroke-dasharray:${len};animation:draw 7s ease-in-out infinite both}
@keyframes p1{0%,14%{transform:scale(0)}20%,92%{transform:scale(1)}100%{transform:scale(0)}}@keyframes p2{0%,26%{transform:scale(0)}32%,92%{transform:scale(1)}100%{transform:scale(0)}}.p1{animation:p1 7s infinite both}.p2{animation:p2 7s infinite both}`,
    art: `<path d="M0 88H400" stroke="#8796A8" stroke-width="4"/>${[52, 112, 292, 352].map((x) => `<circle cx="${x}" cy="88" r="8" fill="${SLATE}" stroke="#8796A8" stroke-width="4"/>`).join('')}
<path class="w" d="M112 88C136 88 132 40 160 40H${merged ? '236C268 40 266 88 292 88' : '262'}" fill="none" stroke="#6FD08C" stroke-width="4" stroke-linecap="round"/>
<circle cx="112" cy="88" r="8" fill="${SLATE}" stroke="#8796A8" stroke-width="4"/>
<circle class="c p1" cx="174" cy="40" r="9" fill="#6FD08C"/><circle class="c p2" cx="${merged ? 292 : 256}" cy="${merged ? 88 : 40}" r="9" fill="#6FD08C"/>`,
  });
}

// ---------- activity ----------
function activity(theme, cal, today) {
  const ink = theme === 'dark' ? '#F0F3F6' : '#1B222B', soft = theme === 'dark' ? '#A3AFBD' : '#56616E';
  const line = theme === 'dark' ? '#3A4554' : '#CBD2DA', bar = theme === 'dark' ? '#6B97FF' : BLUE;
  const weeks = cal.weeks.map((w) => ({ start: w.contributionDays[0].date, n: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0) }));
  const max = Math.max(1, ...weeks.map((w) => w.n)), best = weeks.findLastIndex((w) => w.n === max);
  const X = 810 / weeks.length, BASE = 176, TOP = 100;
  const month = (d) => new Date(`${d}T00:00:00Z`).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' });
  let last = -9;
  const labels = weeks.map((w, i) => {
    const isNew = i === 0 || month(w.start) !== month(weeks[i - 1].start);
    if (!isNew || i - last < 4 || i > weeks.length - 3) return '';
    last = i;
    return `<text x="${(i * X).toFixed(1)}" y="200" font-size="16" fill="${soft}">${month(w.start)}</text>`;
  }).join('');
  const bars = weeks.map((w, i) => {
    if (!w.n) return '';
    const h = Math.max(4, (w.n / max) * (BASE - TOP)), bw = X - 3, r = Math.min(4, h / 2);
    const x = i * X;
    return `<path class="g" style="animation-delay:${(i * 0.022).toFixed(2)}s" d="M${x.toFixed(1)} ${BASE}V${(BASE - h + r).toFixed(1)}q0 -${r} ${r} -${r}h${(bw - 2 * r).toFixed(1)}q${r} 0 ${r} ${r}V${BASE}Z" fill="${bar}"/>`;
  }).join('');
  const bx = (best + 0.5) * X, anchor = bx > 640 ? 'end' : bx < 170 ? 'start' : 'middle';
  const lx = anchor === 'end' ? Math.min(810, bx + X / 2) : anchor === 'start' ? bx - X / 2 : bx;
  return svg(810, 208, `${cal.totalContributions} GitHub contributions in the last year. Busiest week: ${max}.`,
    `@keyframes grow{from{transform:scaleY(0)}}.g{transform-box:fill-box;transform-origin:bottom;animation:grow .7s cubic-bezier(.2,.8,.2,1) both}`,
    `<text x="0" y="28" font-size="26" class="b" fill="${ink}">${cal.totalContributions} contributions in the last year</text>
<text x="0" y="52" font-size="16" fill="${soft}">Per week. Updated ${today}</text>
<text x="${lx.toFixed(1)}" y="${TOP - 9}" font-size="16" text-anchor="${anchor}" fill="${ink}">Busiest week: ${max}</text>
${bars}<path d="M0 ${BASE + 0.75}H810" stroke="${line}" stroke-width="1.5"/>${labels}`);
}

async function live() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}
repository(owner:"${PR.owner}",name:"${PR.repo}"){pullRequest(number:${PR.number}){state}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { authorization: `bearer ${token}`, 'user-agent': 'profile-artwork' }, body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  const cal = json.data.user.contributionsCollection.contributionCalendar;
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  return {
    'activity-light': activity('light', cal, today), 'activity-dark': activity('dark', cal, today),
    mongoose: openSource(json.data.repository.pullRequest.state),
  };
}

const mode = process.argv[2];
if (mode !== 'static' && mode !== 'live') throw new Error('Use: node scripts/build.mjs static|live');
const files = mode === 'live' ? await live() : {
  'hero-light': hero('light'), 'hero-dark': hero('dark'),
  baton: baton(), roamly: roamly(), 'game-hub': gamehub(), pulsesplit: pulsesplit(), fixonce: fixonce(),
};
const dir = mode === 'live' ? 'output' : 'assets';
mkdirSync(dir, { recursive: true });
for (const [name, data] of Object.entries(files)) writeFileSync(`${dir}/${name}.svg`, data);
console.log(`${dir}: ${Object.keys(files).join(', ')}`);
