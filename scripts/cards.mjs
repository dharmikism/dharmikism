// One animated scene per project.
import { confetti, cursor, fade, move, n, pop, range, scale, svg, text, textWidth, track } from './draw.mjs';

const MEDAL = { 1: ['#FFCB45', '#5B3B00'], 2: ['#DCE4EC', '#2B3644'], 3: ['#E9A06A', '#4A2006'] };
const SHINE = '@keyframes shine{0%,70%{transform:translateX(-34px)}85%,100%{transform:translateX(34px)}}.shine{animation:shine 5s ease-in-out infinite}';
const medal = (place, x, y, r) => {
  const [metal, ink] = MEDAL[place];
  return `<g transform="translate(${x} ${y})"><path d="M${-r * 0.55} ${r * 0.5}V${r * 1.75}L0 ${r * 1.35}L${r * 0.55} ${r * 1.75}V${r * 0.5}Z" fill="#E5482D"/><clipPath id="md"><circle r="${r}"/></clipPath><circle r="${r}" fill="${metal}"/><g clip-path="url(#md)"><path class="shine" d="M-5 -30L5 -30L-3 30L-13 30Z" fill="#fff" fill-opacity=".75" transform="translate(-34 0)"/></g>${text(String(place), 0, r * 0.38, r * 1.12, ink, { bold: true, anchor: 'middle' })}</g>`;
};

const SCENE = 160;
function card({ panel, ink = '#fff', title, desc, foot, place, scene, css }) {
  return svg(400, 262, `${title}. ${desc}. ${foot}`, css + (place ? SHINE : ''), `<clipPath id="card"><rect width="400" height="262" rx="18"/></clipPath><clipPath id="scene"><rect width="400" height="${SCENE}"/></clipPath>
<g clip-path="url(#card)"><rect width="400" height="262" fill="${panel}"/><g clip-path="url(#scene)">${scene}</g></g>
${text(title, 22, 194, 30, ink, { bold: true, max: 350 })}
${text(desc, 22, 217, 16.5, ink, { max: 360 })}
${place ? medal(place, 33, 238, 10) : ''}${text(foot, place ? 52 : 22, 243, 14.5, ink, { max: place ? 330 : 360 })}`);
}

function wide({ panel, ink = '#fff', height, title, desc, foot, place, scene, css }) {
  const top = height / 2 - 34 - (desc.length - 1) * 12;
  const footY = top + 42 + desc.length * 25;
  return svg(810, height, `${title}. ${desc.join(' ')} ${foot.join(' ')}`, css + (place ? SHINE : ''), `<clipPath id="card"><rect width="810" height="${height}" rx="20"/></clipPath>
<g clip-path="url(#card)"><rect width="810" height="${height}" fill="${panel}"/>${scene}</g>
${text(title, 32, top, 46, ink, { bold: true, max: 270 })}
${desc.map((line, i) => text(line, 32, top + 32 + i * 25, 19, ink, { max: 270 })).join('')}
${place ? medal(place, 46, footY + 14, 14) : ''}${foot.map((line, i) => text(line, place ? 74 : 32, footY + 12 + i * 20, 16, ink, { max: 230 })).join('')}`);
}

// ---------- Baton: one message, three batons, three offices ----------
const GREEN = '#0A5847', TRACK = '#C4502F';
const NEEDS = [['Meals', '#FFCB45', 'Student Welfare'], ['Money', '#7FE3C4', 'Financial Aid'], ['Room', '#9CC3FF', 'Hostel Office']];
function relay(T, lanes, offices, at) {
  let css = '';
  const paths = lanes.map((d) => `<path d="${d}" fill="none" stroke="${TRACK}" stroke-width="30"/>`).join('')
    + lanes.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="10 9"/>`).join('');
  const batons = lanes.map((d, i) => {
    const t = at + i * 0.3, line = (w, color, dash, extra = '') => `<path class="run${i}" pathLength="100" d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash} 300" stroke-dashoffset="-50" ${extra}/>`;
    css += track(`run${i}`, T, [[t, 'stroke-dashoffset:20;opacity:0'], [t + 0.06, 'stroke-dashoffset:18;opacity:1'], [t + 1.35, 'stroke-dashoffset:-88;opacity:1'], [t + 1.45, 'stroke-dashoffset:-96;opacity:0'], [T, 'stroke-dashoffset:-96;opacity:0']], { ease: 'cubic-bezier(.5,.05,.6,1)' });
    return line(5, '#fff', 3, 'transform="translate(-20 6)" stroke-opacity=".6"') + line(5, '#fff', 4, 'transform="translate(-26 -5)" stroke-opacity=".45"') + line(15, '#10201B', 11) + line(11, NEEDS[i][1], 11) + line(11, '#fff', 1.2, '');
  }).join('');
  const houses = offices.map(([x, y, s, label], i) => {
    const t = at + 1.35 + i * 0.3, off = T - 0.6;
    css += track(`hit${i}`, T, [[t, scale('1,1')], [t + 0.1, scale('1.14,.84')], [t + 0.28, scale('.94,1.12')], [t + 0.45, scale('1,1')]])
      + track(`lit${i}`, T, [[t, 'fill:#1C4F63'], [t + 0.15, 'fill:#FFE28A'], [off, 'fill:#FFE28A'], [off + 0.3, 'fill:#1C4F63']]) + pop(`ok${i}`, T, t + 0.15, off);
    const win = (wx, wy) => `<rect x="${wx}" y="${wy}" width="9" height="9" rx="1.5"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="m hit${i}"><rect x="-30" y="-46" width="60" height="50" rx="3" fill="#F3EAD7"/><path d="M8 -46H30V4H8Z" fill="#DCCFB4"/><path d="M-36 -44L0 -66L36 -44Z" fill="${NEEDS[i][1]}"/><g class="lit${i}" fill="#FFE28A">${win(-23, -37)}${win(-5, -37)}${win(14, -37)}${win(-23, -20)}${win(14, -20)}</g><path d="M-7 4V-15a7 7 0 0 1 14 0V4Z" fill="#7A4A2B"/></g>
<g transform="translate(32 -54)"><g class="c ok${i}"><circle r="13" fill="#fff"/><circle r="10.5" fill="#12906F"/><path d="M-5 0l3.6 4l6.4 -7.4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>
${label ? text(label, 0, 21, 13.5, '#fff', { anchor: 'middle', max: 106 }) : ''}</g>`;
  }).join('');
  return { css, body: paths + batons + houses };
}

const grass = (w, h) => `<rect width="${w}" height="${h}" fill="#12806A"/>${range(Math.ceil(w / 90), (i) => `<path d="M${i * 90} 0H${i * 90 + 45}L${i * 90 + 5} ${h}H${i * 90 - 40}Z" fill="#0F7461"/>`).join('')}`;

export function batonWide() {
  const T = 8.5, msg = ['I’ve been skipping', 'dinner most days'];
  const ys = [62, 158, 254];
  const lanes = ys.map((y) => `M534 158C600 158 590 ${y} 660 ${y}H720`);
  const r = relay(T, lanes, ys.map((y, i) => [738, y + 12, 1, NEEDS[i][2]]), 2.9);
  let css = r.css;
  const lines = msg.map((line, i) => {
    const w = textWidth(line, 17) + 4, t = 0.35 + i * 0.85;
    css += `@keyframes ty${i}{0%,${n((t / T) * 100)}%{transform:scaleX(0);animation-timing-function:steps(${line.length})}${n(((t + 0.8) / T) * 100)}%,100%{transform:scaleX(1)}}.ty${i}{animation:ty${i} ${T}s infinite both}`;
    return `<clipPath id="ty${i}"><rect class="ty${i}" style="transform-origin:352px 0" x="352" y="${112 + i * 23}" width="${n(w)}" height="25"/></clipPath><g clip-path="url(#ty${i})">${text(line, 352, 130 + i * 23, 17, '#16241F', { max: 158 })}</g>`;
  }).join('');
  css += track('bub', T, [[0, 'transform:scale(0)'], [0.2, 'transform:scale(1.06)'], [0.34, 'transform:scale(1)'], [2.55, 'transform:scale(1)'], [2.7, 'transform:scale(.95)'], [2.9, 'transform:scale(1.05)'], [3.05, 'transform:scale(1)'], [T - 0.45, 'transform:scale(1)'], [T - 0.2, 'transform:scale(0)']]);
  let x = 352;
  const tags = NEEDS.map(([need, color], i) => {
    const w = textWidth(need, 13.5) + 15, g = `<g class="c tag${i}"><rect x="${n(x - 2)}" y="168" width="${n(w)}" height="22" rx="11" fill="${color}"/>${text(need, x - 2 + w / 2, 183.5, 13.5, '#16241F', { anchor: 'middle' })}</g>`;
    css += pop(`tag${i}`, T, 2.05 + i * 0.16, T - 0.6);
    x += w + 4;
    return g;
  }).join('');
  return wide({
    panel: GREEN, height: 316, title: 'Baton', desc: ['One message to someone', 'you trust, passed to every', 'office that can help.'], foot: ['Winner, ServiceNow', 'CoInnovation Day 2026'], place: 1, css,
    scene: `<svg x="306" width="504" height="316" viewBox="306 0 504 316"><g transform="translate(306 0)">${grass(504, 316)}</g>${r.body}
<g class="c bub"><path d="M348 92H520a14 14 0 0 1 14 14V190a14 14 0 0 1 -14 14H372L346 224L350 204H348a14 14 0 0 1 -14 -14V106a14 14 0 0 1 14 -14Z" fill="#0A4437" transform="translate(0 6)"/><path d="M348 92H520a14 14 0 0 1 14 14V190a14 14 0 0 1 -14 14H372L346 224L350 204H348a14 14 0 0 1 -14 -14V106a14 14 0 0 1 14 -14Z" fill="#fff"/>${lines}${tags}</g></svg>`,
  });
}

export function batonNarrow() {
  const T = 7, ys = [32, 82, 132];
  const lanes = ys.map((y) => `M96 82C170 82 160 ${y} 230 ${y}H318`);
  const r = relay(T, lanes, ys.map((y) => [340, y + 14, 0.66, '']), 1.6);
  const css = r.css + track('bub', T, [[0, 'transform:scale(0)'], [0.2, 'transform:scale(1.1)'], [0.34, 'transform:scale(1)'], [T - 0.45, 'transform:scale(1)'], [T - 0.2, 'transform:scale(0)']])
    + range(3, (i) => pop(`tag${i}`, T, 0.7 + i * 0.18, T - 0.6)).join('');
  return card({
    panel: GREEN, title: 'Baton', desc: 'One message, passed to each office that helps', foot: 'Winner, ServiceNow CoInnovation Day 2026', place: 1, css,
    scene: `${grass(400, SCENE)}${r.body}<g class="c bub"><path d="M34 44H98a12 12 0 0 1 12 12V104a12 12 0 0 1 -12 12H52L34 132V116a12 12 0 0 1 -12 -12V56a12 12 0 0 1 12 -12Z" fill="#fff"/>${NEEDS.map(([, color], i) => `<rect class="c tag${i}" x="34" y="${55 + i * 18}" width="${[62, 44, 54][i]}" height="12" rx="6" fill="${color}"/>`).join('')}</g>`,
  });
}

// ---------- Roamly: an auto-rickshaw drives through a whole day ----------
export function roamly() {
  const T = 24, tint = (name, day, dusk, night) => track(name, T, [[0, `fill:${day}`], [7, `fill:${day}`], [9.5, `fill:${dusk}`], [12, `fill:${night}`], [20.5, `fill:${night}`], [22.5, `fill:${dusk}`], [24, `fill:${day}`]]);
  const slide = (name, dist, s) => `@keyframes ${name}{to{transform:translateX(-${dist}px)}}.${name}{animation:${name} ${s}s linear infinite}`;
  let css = track('dusk', T, [[6.5, fade(0)], [9, fade(1)], [12, fade(1)], [12.1, fade(1)], [20.5, fade(1)], [21.8, fade(1)], [24, fade(0)]])
    + track('night', T, [[9.3, fade(0)], [12, fade(1)], [20, fade(1)], [22.3, fade(0)]])
    + tint('h1', '#9CCBE8', '#D9808A', '#24396F') + tint('h2', '#5FB08B', '#A65C6B', '#1A2B58') + tint('lm', '#F2DFC0', '#7A3F5C', '#3A4F8C') + tint('gr', '#3E9C6A', '#7E4A4F', '#13224A')
    + slide('s1', 400, 46) + slide('s2', 400, 26) + slide('s3', 800, 26) + slide('s4', 1200, 11) + slide('s5', 60, 0.55)
    + `@keyframes orbit{to{transform:rotate(360deg)}}.orbit{transform-origin:200px 196px;animation:orbit ${T}s linear -20s infinite}.wheel{animation:orbit2 .6s linear infinite}@keyframes orbit2{to{transform:rotate(360deg)}}
@keyframes bob{0%,100%{transform:translateY(0) rotate(0deg)}30%{transform:translateY(-2.5px) rotate(-1deg)}60%{transform:translateY(.5px) rotate(.8deg)}}.bob{animation:bob .55s ease-in-out infinite}`
    + track('beam', T, [[9.8, fade(0)], [10.6, fade(1)], [21.5, fade(1)], [22.2, fade(0)]])
    + `@keyframes puff{0%{transform:translate(0,0) scale(.3);opacity:.8}100%{transform:translate(-46px,-12px) scale(1.5);opacity:0}}.puff{animation:puff .9s ease-out infinite}`;
  const V = 12;
  css += track('say', V, [[0.6, scale(0)], [0.8, scale(1.08)], [0.95, scale(1)], [5.2, scale(1)], [5.4, scale(0)]]);
  css += '@keyframes eq{50%{transform:scaleY(.3)}}.eq{animation:eq .5s ease-in-out infinite}';
  const hills = (d, cls, slideCls) => `<g class="${slideCls}"><path class="${cls}" d="${d}"/><path class="${cls}" d="${d}" transform="translate(400 0)"/></g>`;
  const landmarks = `<g id="lm">
<g transform="translate(70 0)"><path d="M0 138V122H112V138Z"/><path d="M26 122V90H86V122Z"/><path d="M39 90C30 74 48 62 56 50C64 62 82 74 73 90Z"/><path d="M55 52V40H57V52Z"/><path d="M6 122V72H13V122ZM5 72Q9.500 62 14 72ZM99 122V72H106V122ZM98 72Q102.500 62 107 72Z"/><path d="M48 122V106a8 8 0 0 1 16 0V122Z" fill="#000" fill-opacity=".28"/><path d="M32 118V108a4 4 0 0 1 8 0V118ZM72 118V108a4 4 0 0 1 8 0V118Z" fill="#000" fill-opacity=".2"/></g>
<g transform="translate(290 0)"><path d="M0 138L10 112H62L72 138ZM12 112L18 92H54L60 112ZM20 92L25 75H47L52 92ZM27 75L30 62H42L45 75ZM29 62Q36 50 43 62Z"/><path d="M29 138V124a7 7 0 0 1 14 0V138Z" fill="#000" fill-opacity=".28"/><path d="M8 118H64M16 98H56M23 81H49" stroke="#000" stroke-opacity=".2" stroke-width="3"/></g>
<g transform="translate(450 0)"><path d="M10 138L16 76H34L40 138Z"/><path d="M13 76H37V70H13ZM18 70V58H32V70ZM16 58Q25 46 34 58Z"/><path d="M14.200 96H35.800L37 110H13Z" fill="#E5482D" fill-opacity=".75"/><path d="M12 122H38.500L39.500 134H10.700Z" fill="#E5482D" fill-opacity=".75"/></g>
<g transform="translate(600 0)"><path d="M0 138V84H9V77H16V84H25V77H32V84H88V77H95V84H104V77H111V84H120V138Z"/><path d="M36 84V66H44V60H50V66H70V60H76V66H84V84Z"/><path d="M48 138V112a12 12 0 0 1 24 0V138Z" fill="#000" fill-opacity=".28"/><path d="M12 112V102a4 4 0 0 1 8 0V112ZM30 112V102a4 4 0 0 1 8 0V112ZM82 112V102a4 4 0 0 1 8 0V112ZM100 112V102a4 4 0 0 1 8 0V112Z" fill="#000" fill-opacity=".2"/></g></g>`;
  const palm = (x) => `<g transform="translate(${x} 0)"><path d="M0 140C2 118 6 104 14 90L18 92C11 106 8 120 7 140Z" fill="#6B4A33"/><g fill="#1F8A57"><path d="M16 91C4 78 -10 80 -18 92C-8 88 4 88 16 91Z"/><path d="M16 91C8 72 -4 66 -14 70C-4 74 6 82 16 91Z"/><path d="M16 91C22 72 36 68 46 76C34 76 24 82 16 91Z"/><path d="M16 91C28 80 44 84 50 97C40 90 28 89 16 91Z"/><path d="M16 91C16 76 20 66 30 60C28 70 24 82 16 91Z"/></g></g>`;
  const sign = (x, day) => `<g transform="translate(${x} 0)"><rect x="29" y="112" width="5" height="30" fill="#5A4030"/><path d="M0 92H58L68 103L58 114H0Z" fill="#fff"/><path d="M0 92H58L68 103L58 114H0Z" fill="none" stroke="#17388F" stroke-width="2.5" stroke-linejoin="round"/>${text(`Day ${day}`, 8, 108.5, 16, '#17388F', { bold: true })}</g>`;
  const near = `${sign(420, 1)}${palm(600)}${sign(820, 2)}${palm(1010)}${sign(1180, 3)}${palm(260)}`;
  const rays = range(8, (i) => `<rect x="-2" y="-33" width="4" height="8" rx="2" transform="rotate(${i * 45})" fill="#FFE59A"/>`).join('');
  const wheel = (x) => `<g transform="translate(${x} 45)"><circle r="8.500" fill="#1B1F27"/><circle r="4.500" fill="#C9D1DB"/><g class="wheel"><path d="M-4 0H4M0 -4V4" stroke="#1B1F27" stroke-width="1.800"/></g></g>`;
  const rickshaw = `<g transform="translate(66 86) scale(1.18)"><polygon class="beam" opacity="0" points="72,32 200,14 200,52" fill="url(#bm)"/>${range(3, (i) => `<circle class="c puff" cx="-2" cy="42" r="4" fill="#fff" opacity="0" style="animation-delay:${i * 0.3}s"/>`).join('')}
<g class="c bob"><path d="M12 14H48L55 27H12Z" fill="#2A3142"/><circle cx="24" cy="18" r="5.500" fill="#C98A5E"/><path d="M15 34a9 9 0 0 1 18 0Z" fill="#E5482D"/><circle cx="42" cy="17" r="5" fill="#A86B45"/><path d="M34 34a8 8 0 0 1 16 0Z" fill="#F0F3F6"/><path d="M4 28V13Q4 3 14 3H43Q52 3 57 12L64 27H56L50 14H12V28Z" fill="#F7B52A"/><path d="M14 3H43Q52 3 57 12H5Q6 3 14 3Z" fill="#FFCE57"/><path d="M2 27H31V33H46L55 27H63Q72 28 73 40L72 45H3Z" fill="#1E9E6A"/><path d="M2 37H73L72 45H3Z" fill="#157A50"/><path d="M50 14L56 27H49V14Z" fill="#CFEBFF"/><circle cx="70" cy="33" r="3.500" fill="#FFF1B8"/></g>${wheel(17)}${wheel(60)}</g>`;
  return card({
    panel: '#17388F', title: 'Roamly', desc: 'Say where you want to go and it plans the trip', foot: '2nd place, 24 Hours Build-A-Thon 2026', place: 2, css,
    scene: `<defs><linearGradient id="bm"><stop stop-color="#FFE59A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE59A" stop-opacity="0"/></linearGradient><linearGradient id="d" x2="0" y2="1"><stop stop-color="#4AA3EE"/><stop offset="1" stop-color="#C4E8FF"/></linearGradient><linearGradient id="k" x2="0" y2="1"><stop stop-color="#D9527A"/><stop offset="1" stop-color="#FFC27A"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#0B1642"/><stop offset="1" stop-color="#31509B"/></linearGradient>${landmarks}</defs>
<rect width="400" height="${SCENE}" fill="url(#d)"/><rect class="dusk" opacity="0" width="400" height="${SCENE}" fill="url(#k)"/><g class="night" opacity="0"><rect width="400" height="${SCENE}" fill="url(#g)"/>${range(26, (i) => `<circle cx="${(i * 97 + 13) % 400}" cy="${(i * 41 + 7) % 92}" r="${i % 4 ? 1.1 : 1.9}" fill="#fff"/>`).join('')}</g>
<g class="orbit"><g transform="translate(200 38)"><circle r="19" fill="#FFD45E"/>${rays}</g><g transform="translate(200 354)"><circle r="17" fill="#F3F0DC"/><circle cx="-5" cy="4" r="4" fill="#D9D4B8"/><circle cx="6" cy="-5" r="3" fill="#D9D4B8"/><circle cx="5" cy="7" r="2" fill="#D9D4B8"/></g></g>
${hills('M0 160V96C40 60 70 66 104 92C140 48 180 44 220 88C256 66 290 60 322 90C350 74 380 80 400 96V160Z', 'h1', 's1')}${hills('M0 160V118C50 96 90 104 130 120C180 98 230 100 270 122C320 104 360 104 400 118V160Z', 'h2', 's2')}
<g class="s3"><g class="lm" fill="#F2DFC0"><use href="#lm"/><use href="#lm" x="800"/></g></g>
<rect class="gr" y="134" width="400" height="30" fill="#3E9C6A"/><rect y="141" width="400" height="20" fill="#3A4152"/><g class="s5">${range(8, (i) => `<rect x="${i * 60}" y="149.500" width="32" height="3.500" rx="1.700" fill="#F0F3F6"/>`).join('')}</g>
<g class="s4">${near}<g transform="translate(1200 0)">${near}</g></g>${rickshaw}
<g transform="translate(118 78)"><g class="say" transform="scale(1)"><path d="M10 -52H196a13 13 0 0 1 13 13V-27a13 13 0 0 1 -13 13H26L-2 2L6 -14.500A13 13 0 0 1 -3 -27V-39A13 13 0 0 1 10 -52Z" fill="#fff"/>${range(5, (i) => `<rect class="c eq" x="${10 + i * 6}" y="${-33 - [5, 9, 12, 8, 4][i]}" width="3.600" height="${2 * [5, 9, 12, 8, 4][i]}" rx="1.800" fill="#E5482D" style="animation-delay:-${(i * 0.13).toFixed(2)}s"/>`).join('')}${text('Three days in Goa, please', 45, -27.5, 13.5, '#18202A', { max: 158 })}</g></g>`,
  });
}

// ---------- Game Hub: Memory Matrix, a hidden path to walk from memory ----------
export function gameHub() {
  const T = 11, A = 29, B = 13.5, X = 171, Y = 27, D = 9;
  const path = [[0, 2], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2], [4, 1], [5, 1]];
  const at = (i, j) => [X + (i - j) * A, Y + (i + j) * B];
  let css = '', tiles = '';
  const walk = 3.5, hop = 0.5;
  for (let s = 0; s <= 8; s++) for (let i = 0; i < 6; i++) {
    const j = s - i;
    if (j < 0 || j > 3) continue;
    const [x, y] = at(i, j), id = `${i}${j}`, k = path.findIndex(([a, b]) => a === i && b === j);
    const ripple = 9.7 + s * 0.06, up = [[ripple, move(0, 0)], [ripple + 0.18, move(0, -9)], [ripple + 0.42, move(0, 0)]];
    const press = k < 0 ? [] : [[0.5 + k * 0.13, move(0, 0)], [0.62 + k * 0.13, move(0, -7)], [0.85 + k * 0.13, move(0, 0)], [walk + k * hop, move(0, 0)], [walk + k * hop + 0.07, move(0, 5)], [walk + k * hop + 0.3, move(0, 0)]];
    css += track(`t${id}`, T, [...press, ...up]);
    if (k >= 0) {
      const lit = walk + k * hop;
      css += track(`c${id}`, T, [[0.5 + k * 0.13, 'fill:#FFE6C7'], [0.62 + k * 0.13, 'fill:#FFB01F'], [2.6, 'fill:#FFB01F'], [2.95, 'fill:#FFE6C7'], [lit, 'fill:#FFE6C7'], [lit + 0.05, 'fill:#2FB489'], [9.5, 'fill:#2FB489'], [9.8, 'fill:#FFE6C7']]);
    }
    tiles += `<g class="t${id}"><path d="M${n(x - A)} ${n(y)}V${n(y + D)}L${n(x)} ${n(y + B + D)}V${n(y + B)}Z" fill="#D79C6C"/><path d="M${n(x + A)} ${n(y)}V${n(y + D)}L${n(x)} ${n(y + B + D)}V${n(y + B)}Z" fill="#A96B41"/><path ${k >= 0 ? `class="c${id}" ` : ''}d="M${n(x)} ${n(y - B + 1)}L${n(x + A - 2)} ${n(y)}L${n(x)} ${n(y + B - 1)}L${n(x - A + 2)} ${n(y)}Z" fill="${k >= 0 ? '#2FB489' : '#FFE6C7'}"/></g>`;
  }
  const feet = path.map(([i, j]) => at(i, j));
  const steps = [[2.75, move(feet[0][0], feet[0][1] - 130)], [walk, move(...feet[0])]];
  feet.slice(1).forEach((f, k) => {
    const t = walk + k * hop, [px, py] = feet[k];
    steps.push([t + 0.16, move(px, py)], [t + 0.33, move((px + f[0]) / 2, Math.min(py, f[1]) - 24)], [t + hop, move(...f)]);
  });
  const end = feet.at(-1), done = walk + 8 * hop;
  steps.push([done + 0.35, move(...end)], [done + 0.55, move(end[0], end[1] - 26)], [done + 0.75, move(...end)], [done + 0.9, move(end[0], end[1] - 14)], [done + 1.05, move(...end)], [9.2, move(...end)], [9.6, move(end[0], end[1] - 150)]);
  css += track('pawn', T, steps);
  css += track('squash', T, [[walk - 0.05, scale('1,1')], ...path.flatMap((_, k) => [[walk + k * hop, scale('1,1')], [walk + k * hop + 0.07, scale('1.2,.78')], [walk + k * hop + 0.2, scale('1,1')]])]);
  const party = confetti('q', T, done + 0.3, ['#FFD45E', '#fff', '#8BE8C0', '#9CC3FF'], 16, 70);
  return card({
    panel: '#A82A14', title: 'Game Hub', desc: 'Three memory games, one is live multiplayer', foot: '3rd place, SUH Build-A-Thon 2026', place: 3, css: css + party.css,
    scene: `<rect width="400" height="${SCENE}" fill="#C8371F"/><circle cx="330" cy="20" r="120" fill="#D4452C"/><circle cx="50" cy="150" r="90" fill="#BB2F18"/>${tiles}
<g class="pawn" transform="translate(${end.map(n).join(' ')})"><ellipse rx="13" ry="6" fill="#000" fill-opacity=".25"/><g class="m squash"><path d="M-12 0C-12 -6 -6 -10 -5 -20H5C6 -10 12 -6 12 0A12 5.500 0 0 1 -12 0Z" fill="#2F62E0"/><path d="M2 -20H5C6 -10 12 -6 12 0A12 5.500 0 0 1 3 5.300C6 -4 3 -12 2 -20Z" fill="#17388F"/><circle cy="-25" r="9" fill="#2F62E0"/><circle cx="-3" cy="-28" r="2.600" fill="#9CC3FF"/></g></g><g transform="translate(${n(end[0])} ${n(end[1] - 20)})">${party.body}</g>`,
  });
}

// ---------- FixOnce: the fix shows up while you type ----------
export function fixOnce() {
  const T = 9.5, INK = '#241A00', msg = 'npm install keeps failing';
  const w = textWidth(msg, 15) + 3;
  let css = `@keyframes ty{0%,5%{transform:scaleX(0);animation-timing-function:steps(${msg.length})}24%,96%{transform:scaleX(1)}97%,100%{transform:scaleX(0)}}.ty{animation:ty ${T}s infinite both}
@keyframes caret{0%,5%{transform:translateX(0);animation-timing-function:steps(${msg.length})}24%,96%{transform:translateX(${n(w)}px)}97%,100%{transform:translateX(0)}}.caret{animation:caret ${T}s infinite both}@keyframes blink{50%{opacity:0}}.blink{animation:blink .8s steps(1) infinite}`;
  css += track('scan', T, [[2.6, 'transform:translateX(-90px);opacity:0'], [2.7, 'transform:translateX(-70px);opacity:1'], [3.5, 'transform:translateX(330px);opacity:1'], [3.6, 'transform:translateX(350px);opacity:0']], { ease: 'ease-in-out' });
  css += track('sheet', T, [[3.5, move(0, 110)], [3.85, move(0, -7)], [4.05, move(0, 3)], [4.2, move(0, 0)], [8.6, move(0, 0)], [8.95, move(0, 110)]]);
  css += track('tick', T, [[4.15, 'stroke-dashoffset:30'], [4.5, 'stroke-dashoffset:0'], [8.9, 'stroke-dashoffset:0'], [9, 'stroke-dashoffset:30']]) + pop('badge', T, 3.95, 8.7);
  css += track('hand', T, [[4.2, move(420, 190)], [5.2, move(300, 129)], [6.3, move(300, 129)], [7.2, move(420, 200)]]) + track('press', T, [[5.4, scale(1)], [5.52, scale(0.78)], [5.68, scale(1)]]);
  css += track('btn', T, [[5.44, scale('1,1')], [5.54, scale('.92,.86')], [5.75, scale('1.05,1.08')], [5.9, scale('1,1')]]);
  css += track('use', T, [[5.55, fade(1)], [5.6, fade(0)], [8.95, fade(0)], [9, fade(1)]]) + track('used', T, [[5.55, fade(0)], [5.6, fade(1)], [8.95, fade(1)], [9, fade(0)]]);
  css += track('box', T, [[5.6, 'stroke:#D9D2C0'], [5.75, 'stroke:#12906F'], [8.9, 'stroke:#12906F'], [9, 'stroke:#D9D2C0']]);
  css += pop('bad', T, 2.35, 5.5) + pop('good', T, 5.7, 8.7);
  const party = confetti('q', T, 5.6, ['#E5482D', '#2F62E0', '#12906F', '#fff'], 14, 66);
  return card({
    panel: '#F2AE1F', ink: INK, title: 'FixOnce', desc: 'Brings a tested fix into the AI chat you’re in', foot: 'Chrome extension and FastAPI backend', css: css + party.css,
    scene: `<rect width="400" height="${SCENE}" fill="#FFC94D"/><path d="M0 160L120 0H190L70 160ZM230 160L350 0H400V20L300 160Z" fill="#FFD46E"/>
<rect x="28" y="26" width="348" height="170" rx="14" fill="#B87A06"/><rect x="24" y="20" width="352" height="170" rx="14" fill="#fff"/><path d="M24 44V34A14 14 0 0 1 38 20H362A14 14 0 0 1 376 34V44Z" fill="#2B2410"/>${['#E5482D', '#F7B52A', '#12906F'].map((c, i) => `<circle cx="${41 + i * 15}" cy="32" r="4.500" fill="${c}"/>`).join('')}
<rect class="box" x="40" y="55" width="320" height="32" rx="16" fill="#FBF8F0" stroke="#D9D2C0" stroke-width="2.500"/><clipPath id="ty"><rect class="ty" style="transform-origin:56px 0" x="56" y="58" width="${n(w)}" height="26"/></clipPath><g clip-path="url(#ty)">${text(msg, 56, 76, 15, INK)}</g><g class="caret" transform="translate(${n(w)} 0)"><rect class="blink" x="57" y="62" width="2.500" height="18" fill="#E5482D"/></g>
<g transform="translate(342 71)"><g class="c bad" transform="scale(0)"><circle r="10" fill="#E5482D"/><path d="M-3.500 -3.500L3.500 3.500M3.500 -3.500L-3.500 3.500" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/></g><g class="c good"><circle r="10" fill="#12906F"/><path d="M-4.500 0l3 3.500l6 -7" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></g></g><clipPath id="bx"><rect x="41" y="56" width="318" height="30" rx="15"/></clipPath><g clip-path="url(#bx)"><path class="scan" opacity="0" d="M60 50H100L86 92H46Z" fill="#F7B52A" fill-opacity=".55"/></g>
<g class="sheet"><rect x="40" y="96" width="320" height="100" rx="12" fill="#0A5847"/><g transform="translate(66 127)"><g class="c badge"><circle r="15" fill="#fff"/><path class="tick" stroke-dasharray="30" d="M-7 0l5 5.500l9 -10.500" fill="none" stroke="#12906F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g></g>${text('Tested fix found', 92, 124, 17, '#fff', { bold: true })}${text('Solved once already', 92, 142, 13, '#BFE8DA', { max: 158 })}
<g class="c btn"><rect x="262" y="111" width="84" height="32" rx="16" fill="#FFC94D"/><g class="use">${text('Use it', 304, 132, 15, INK, { bold: true, anchor: 'middle' })}</g><g class="used" opacity="0">${text('Added', 304, 132, 15, INK, { bold: true, anchor: 'middle' })}</g></g></g>
<g transform="translate(304 120)">${party.body}</g><g class="hand" transform="translate(420 190)"><g class="press">${cursor}</g></g>`,
  });
}

// ---------- PulseSplit: a mixed recording goes through a U-Net and comes out as two ----------
export function pulseSplit() {
  const L = 72, S = 2.2; // one heartbeat is L px and S seconds / 2
  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const heart = (x) => { const t = ((x % L) + L) % L; return bump(t, 20, 2.2) * 25 - bump(t, 26, 2.6) * 15 + bump(t, 45, 3) * 10 - bump(t, 51, 3) * 5; };
  const lung = (x) => Math.sin((Math.PI * x) / (2 * L)) ** 2 * (Math.sin((2 * Math.PI * x * 22) / (2 * L)) * 7 + Math.sin((2 * Math.PI * x * 15) / (2 * L)) * 6 + Math.sin((2 * Math.PI * x * 9) / (2 * L)) * 4);
  const wave = (f, x0, x1, y) => { let d = ''; for (let x = x0; x <= x1; x += 1) d += `${d ? 'L' : 'M'}${x} ${n(y - f(x))}`; return d; };
  const D = 2 * L;
  const bars = [[44, 0], [36, 33], [28, 64], [28, 64], [36, 33], [44, 0]];
  const css = `@keyframes flow{from{transform:translateX(-${D}px)}to{transform:none}}.flow{animation:flow ${2 * S}s linear infinite}
@keyframes thump{0%,28%,60%,100%{transform:scale(1)}12%{transform:scale(1.32)}42%{transform:scale(1.14)}}.thump{animation:thump ${S}s ease-out infinite}
@keyframes breathe{0%,100%{transform:scale(.84)}50%{transform:scale(1.14)}}.breathe{animation:breathe ${2 * S}s ease-in-out infinite}
@keyframes glow{0%,100%{fill:#8D5AB0}18%{fill:#F6E3FF}45%{fill:#8D5AB0}}.glow{animation:glow ${S}s ease-out infinite both}
@keyframes ring{from{transform:scale(.5);opacity:.8}to{transform:scale(1.9);opacity:0}}.ring{animation:ring ${S}s ease-out infinite}
@keyframes hopp{0%{transform:translateX(-31px);opacity:0}15%,85%{opacity:1}100%{transform:translateX(31px);opacity:0}}.hopp{animation:hopp ${S}s linear infinite}`;
  return card({
    panel: '#4A1F63', title: 'PulseSplit', desc: 'Separates heart sounds from lung sounds', foot: 'Research prototype: U-Net, Python, Streamlit', css,
    scene: `<rect width="400" height="${SCENE}" fill="#5B2A78"/><path d="${range(10, (i) => `M${i * 40 + 20} 0V160`).join('')}${range(4, (i) => `M0 ${i * 40 + 20}H400`).join('')}" stroke="#6E3A8E" stroke-width="1"/>
<clipPath id="l"><rect width="126" height="160"/></clipPath><clipPath id="r"><rect x="250" width="110" height="160"/></clipPath>
<g fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><g clip-path="url(#l)"><path class="flow" d="${wave((x) => heart(x) + lung(x), -4, 280, 80)}" stroke="#fff"/></g>
<g clip-path="url(#r)"><path class="flow" d="${wave(heart, 246, 510, 46)}" stroke="#FF8A7A"/><path class="flow" d="${wave(lung, 246, 510, 116)}" stroke="#7FD9F7"/></g></g>
<rect x="126" y="18" width="124" height="124" rx="16" fill="#3A1650"/>${bars.map(([h, top], i) => `<rect class="glow" x="${138 + i * 17.4}" y="${34 + top}" width="13" height="${h}" rx="4" fill="#C79BE0" style="animation-delay:${(i * 0.13).toFixed(2)}s"/>`).join('')}
<path d="M154 56H222M171.500 85H204.500" stroke="#8D5AB0" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round"/><circle class="hopp" cx="188" cy="56" r="4" fill="#FFD45E" opacity="0"/>
<g transform="translate(377 46)"><circle class="c ring" r="13" fill="none" stroke="#FF8A7A" stroke-width="2.500" opacity="0"/><path class="c thump" d="M0 11C-17 0 -12 -12 -5 -11C-2 -10.500 0 -8 0 -6C0 -8 2 -10.500 5 -11C12 -12 17 0 0 11Z" fill="#FF6B5B"/></g>
<g transform="translate(377 116)"><g class="c breathe" fill="#7FD9F7"><path d="M-2.500 -5C-8 -10 -15 4 -13 11C-9 13 -4 11 -2.500 8Z"/><path d="M2.500 -5C8 -10 15 4 13 11C9 13 4 11 2.500 8Z"/><rect x="-1.400" y="-14" width="2.800" height="12" rx="1.400"/></g></g>`,
  });
}

// ---------- mongoose: every nested document gets its timestamp ----------
function stamping(T, spots, floor) {
  let css = '';
  const first = 0.7, gap = 1.15;
  const docs = spots.map(([x, y, s, label], i) => {
    const t = first + i * gap + 0.3;
    css += track(`doc${i}`, T, [[t, scale('1,1')], [t + 0.08, scale('1.08,.86')], [t + 0.25, scale('.97,1.05')], [t + 0.4, scale('1,1')]]) + track(`ink${i}`, T, [[t, fade(0)], [t + 0.03, fade(1)], [T - 0.7, fade(1)], [T - 0.4, fade(0)]]);
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="m doc${i}"><rect x="-34" y="-42" width="74" height="92" rx="8" fill="#0F2B2E"/><path d="M-38 -38a8 8 0 0 1 8 -8H20L36 -30V38a8 8 0 0 1 -8 8H-30a8 8 0 0 1 -8 -8Z" fill="#F4F7F2"/><path d="M20 -46L36 -30H24a4 4 0 0 1 -4 -4Z" fill="#B9C9BE"/>${text(label, -29, -26, 13, '#1E4347', { bold: true })}<path d="M-28 -14H10M-28 -4H24" stroke="#C5D2CA" stroke-width="5" stroke-linecap="round"/>
<g class="ink${i}"><g transform="translate(6 23) rotate(-9)"><circle r="17" fill="none" stroke="#1D9A62" stroke-width="3.500"/><path d="M0 -9V0L6.500 4.500" fill="none" stroke="#1D9A62" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></g></g></g></g>`;
  }).join('');
  const steps = [[0, move(floor.x, floor.y)]];
  spots.forEach(([x, y, s], i) => {
    const t = first + i * gap, sx = x + 6 * s, sy = y + 8 * s;
    steps.push([t, move(sx, sy - 62)], [t + 0.16, move(sx, sy - 72)], [t + 0.3, move(sx, sy)], [t + 0.42, move(sx, sy)], [t + 0.62, move(sx, sy - 62)]);
  });
  steps.push([first + spots.length * gap + 0.5, move(floor.x, floor.y)]);
  css += track('stamp', T, steps);
  const stamp = `<g class="stamp" transform="translate(${floor.x} ${floor.y})"><rect x="-22" y="2" width="44" height="12" rx="3" fill="#0B1F22"/><path d="M-19 2C-19 -8 -9 -8 -8 -18H8C9 -8 19 -8 19 2Z" fill="#D2583A"/><path d="M3 -18H8C9 -8 19 -8 19 2H8C8 -8 3 -10 3 -18Z" fill="#A33C22"/><circle cy="-26" r="13" fill="#E5714F"/><circle cx="-4" cy="-30" r="3.500" fill="#F6B49E"/></g>`;
  return { css, body: docs + stamp };
}
const LABELS = ['parent', 'child', 'nested'];
const STATUS = { MERGED: 'Merged', OPEN: 'In review' };
const statusChip = (state, x, y) => {
  const label = `${STATUS[state] ?? 'Pull request'}`, w = textWidth(label, 14, 800) + 22;
  return `<rect x="${x}" y="${y}" width="${n(w)}" height="24" rx="12" fill="${state === 'MERGED' ? '#B892FF' : '#7FE3A4'}"/>${text(label, x + w / 2, y + 17, 14, '#0F2B2E', { bold: true, anchor: 'middle' })}`;
};

export function mongooseWide(state, number) {
  const T = 6.5, spots = [[420, 92, 1, LABELS[0]], [566, 92, 0.94, LABELS[1]], [702, 92, 0.88, LABELS[2]]];
  const s = stamping(T, spots, { x: 790, y: -30 });
  return svg(810, 172, `Open source: a fix to mongoose, the MongoDB library. Pull request ${number}.`, s.css, `<clipPath id="card"><rect width="810" height="172" rx="20"/></clipPath>
<g clip-path="url(#card)"><rect width="810" height="172" fill="#1C4449"/><path d="M340 172L420 0H810V172Z" fill="#25565B"/><path d="M458 92H528M601 92H670" stroke="#8FB7B0" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>${s.body}</g>
${text('mongoose', 32, 62, 38, '#fff', { bold: true, max: 300 })}${text('My open source fix: nested', 32, 90, 18, '#fff', { max: 300 })}${text('documents get their timestamps', 32, 113, 18, '#fff', { max: 300 })}
${statusChip(state, 32, 128)}${text(`#${number}`, 32 + textWidth(STATUS[state] ?? 'Pull request', 14, 800) + 32, 145, 15, '#CFE3DF')}`);
}
export function mongooseNarrow(state, number) {
  const s = stamping(6.5, [[82, 90, 1, LABELS[0]], [202, 90, 0.94, LABELS[1]], [316, 90, 0.88, LABELS[2]]], { x: 390, y: -40 });
  return card({
    panel: '#1C4449', title: 'mongoose', desc: 'My open source fix for nested timestamps', foot: `${STATUS[state] ?? 'Pull request'}, #${number}`, css: s.css,
    scene: `<rect width="400" height="${SCENE}" fill="#25565B"/><path d="M121 90H164M238 90H283" stroke="#8FB7B0" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>${s.body}`,
  });
}
