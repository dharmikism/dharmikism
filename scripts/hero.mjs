// My name as a memory game that plays itself: deal, flip, one wrong guess, then a match.
import { bolt, confetti, cursor, move, range, star, svg, text, textWidth, track } from './draw.mjs';

const NAME = 'DHARMIK';
const TILES = [['#E5482D', '#9E2612'], ['#2F62E0', '#17388F'], ['#F7B52A', '#B4770A'], ['#0E8063', '#075040'], ['#7B3FA6', '#4C2169'], ['#E5482D', '#9E2612'], ['#2F62E0', '#17388F']];
const SYMBOL = { 1: 'star', 3: 'bolt', 4: 'star' };
const W = 106, H = 126, STEP = 117, TOP = 46, T = 14, START = 3.2;
const center = (i) => i * STEP + W / 2;

export function hero(theme) {
  const dark = theme === 'dark';
  const ink = dark ? '#F0F3F6' : '#18202A', accent = dark ? '#FFC53D' : '#D23A1F';
  const back = dark ? ['#364254', '#202937', '#465469'] : ['#C9D1DB', '#98A3B1', '#DDE3EA'];
  let css = '';

  // [seconds the symbol side shows], [clicks]
  const flips = { 1: [[1.2, 3.9], [5.0, 9.2]], 3: [[2.5, 3.9]], 4: [[6.3, 9.2]] };
  const flat = 'transform:scaleX(1) skewY(0deg)', edge = (d) => `transform:scaleX(0) skewY(${d}deg)`;

  const tiles = [...NAME].map((ch, i) => {
    const deal = (i * 0.1).toFixed(2), turn = (0.95 + i * 0.11).toFixed(2);
    css += `.d${i}{animation:d${i} .7s ${deal}s cubic-bezier(.2,1.25,.4,1) both}@keyframes d${i}{from{transform:translate(${n0(405 - center(i))}px,190px) rotate(${(i - 3) * 14 + 40}deg) scale(.5)}}
.h${i}{animation:lift .5s ${turn}s ease-in-out both}.o${i}{animation:shut .25s ${turn}s ease-in both}.f${i}{animation:open .25s ${(+turn + 0.25).toFixed(2)}s ease-out both}`;

    // Jumps, presses, shakes and the victory wave, all on one timeline
    const still = move(0, 0, ' rotate(0deg)');
    const steps = [[0, still]];
    for (const [a] of flips[i] ?? []) steps.push([a - 0.1, still], [a, move(0, 6, ' rotate(0deg)')], [a + 0.18, move(0, -18, ' rotate(0deg)')], [a + 0.42, still]);
    if (i === 1 || i === 3) range(6, (k) => steps.push([3.15 + k * 0.09, move(k % 2 ? -7 : 7, 0, ` rotate(${k % 2 ? -4 : 4}deg)`)]));
    if (i === 1 || i === 3) steps.push([3.7, still]);
    if (i === 1 || i === 4) steps.push([6.85, still], [7.1, move(0, -30, ` rotate(${i === 1 ? -9 : 9}deg)`)], [7.35, move(0, 0, ' rotate(0deg)')], [7.5, move(0, -9, ' rotate(0deg)')], [7.65, still]);
    const wave = 9.9 + i * 0.09;
    steps.push([wave, still], [wave + 0.2, move(0, -20, ' rotate(0deg)')], [wave + 0.45, still], [wave + 0.56, move(0, -5, ' rotate(0deg)')], [wave + 0.68, still]);
    css += track(`b${i}`, T, steps.sort((a, b) => a[0] - b[0]), { delay: START });

    const symbol = SYMBOL[i];
    if (symbol) {
      const front = [], under = [];
      for (const [a, b] of flips[i]) {
        front.push([a, flat], [a + 0.16, edge(14)], [b + 0.16, edge(-14)], [b + 0.32, flat]);
        under.push([a + 0.16, edge(-14)], [a + 0.32, flat], [b, flat], [b + 0.16, edge(14)]);
      }
      css += track(`l${i}`, T, front, { delay: START }) + track(`s${i}`, T, under, { delay: START });
      if (symbol === 'star') css += track(`w${i}`, T, [[6.85, 'transform:rotate(0deg) scale(1)'], [7.15, 'transform:rotate(200deg) scale(1.35)'], [7.6, 'transform:rotate(360deg) scale(1)']], { delay: START });
    }

    const tile = ([face, side], inside, rim = 'rgba(255,255,255,.28)') => `<rect y="9" width="${W}" height="${H}" rx="16" fill="${side}"/><rect width="${W}" height="${H}" rx="16" fill="${face}"/><path d="M16 1.5H${W - 16}" stroke="${rim}" stroke-width="3" stroke-linecap="round"/>${inside}`;
    const letter = `<g class="c l${i}">${tile(TILES[i], text(ch, W / 2, 93, 86, i === 2 ? '#2A1C00' : '#fff', { bold: true, anchor: 'middle' }))}</g>`;
    const reverse = `<g class="c o${i}" transform="scale(0 1)">${tile(back, `<g fill="${back[2]}">${range(12, (k) => `<path d="M${22 + (k % 3) * 31} ${18 + Math.floor(k / 3) * 30}l9 9l-9 9l-9 -9z" transform="translate(0 -9) translate(0 9)"/>`).join('')}</g>`)}</g>`;
    const face = symbol ? `<g class="c s${i}" transform="scale(0 1)">${tile(['#FFF6E3', '#CDBB95'], `<g transform="translate(${W / 2} ${H / 2})"><g class="c w${i}" fill="${symbol === 'star' ? '#F0A400' : '#2F62E0'}">${symbol === 'star' ? star(38) : bolt(40)}</g></g>`, '#fff')}</g>` : '';
    return `<g transform="translate(${i * STEP} ${TOP})"><g class="c d${i}"><g class="b${i}"><g class="h${i}">${reverse}<g class="c f${i}">${letter}${face}</g></g></g></g></g>`;
  });

  // The player
  const at = (i) => [center(i) + 16, TOP + 78];
  const [h, r, m] = [at(1), at(3), at(4)];
  css += track('hand', T, [[0, move(880, 240)], [1.05, move(...h)], [1.5, move(...h)], [2.35, move(...r)], [2.8, move(...r)], [3.3, move(r[0] + 10, r[1] + 26)], [4.0, move(r[0] + 10, r[1] + 26)], [4.85, move(...h)], [5.25, move(...h)], [6.15, move(...m)], [6.7, move(...m)], [7.4, move(m[0] + 70, m[1] + 50)], [8.6, move(m[0] + 70, m[1] + 50)], [9.4, move(880, 240)]], { delay: START });
  const clicks = [[1.2, h], [2.5, r], [5.0, h], [6.3, m]];
  css += track('press', T, clicks.flatMap(([t]) => [[t - 0.12, 'transform:scale(1)'], [t, 'transform:scale(.78)'], [t + 0.14, 'transform:scale(1)']]), { delay: START });
  const rings = clicks.map(([t, [x, y]], k) => {
    css += track(`r${k}`, T, [[t, 'transform:scale(0);opacity:.9'], [t + 0.45, 'transform:scale(1);opacity:0']], { delay: START, ease: 'ease-out' });
    return `<circle class="c r${k}" cx="${x}" cy="${y}" r="30" fill="none" stroke="#fff" stroke-width="4" opacity="0"/>`;
  }).join('');
  const bursts = [1, 4].map((i, k) => {
    const c = confetti(`q${k}`, T, 6.95, ['#F7B52A', '#E5482D', '#2F62E0', '#0E8063', '#7B3FA6'], 16, 92);
    css += c.css.replace(' infinite', ` ${START}s infinite`);
    return `<g transform="translate(${center(i)} ${TOP + 40})">${c.body}</g>`;
  }).join('');

  css += `@keyframes shut{from{transform:scaleX(1) skewY(0deg)}to{transform:scaleX(0) skewY(14deg)}}@keyframes open{from{transform:scaleX(0) skewY(-14deg)}to{transform:scaleX(1) skewY(0deg)}}@keyframes lift{50%{transform:translateY(-24px)}}`;

  // Letters of each word roll in one after another
  const words = ['web apps', 'AI tools', 'games'], R = 9, size = 38, y = 226;
  const x0 = textWidth('I build ', size) + 3;
  const roller = words.map((word, k) => {
    const a = k * 3;
    css += track(`t${k}`, R, [[a, move(0, 48)], [a + 0.5, move(0, 0)], [a + 2.45, move(0, 0)], [a + 2.8, move(0, -48)]], { ease: 'cubic-bezier(.3,1.3,.5,1)' });
    let x = x0;
    return [...word].map((ch, j) => {
      const g = ch === ' ' ? '' : `<g class="t${k}" transform="translate(0 ${k ? 60 : 0})" style="animation-delay:${(j * 0.04).toFixed(2)}s">${text(ch, x, y, size, accent, { bold: true })}</g>`;
      x += textWidth(ch, size, 800);
      return g;
    }).join('');
  }).join('');

  return svg(810, 246, 'Dharmik. I build web apps, AI tools and games.', css, `${tiles.join('\n')}
${bursts}${rings}
<clipPath id="w"><rect y="188" width="810" height="50"/></clipPath>
${text('I build', 0, y, size, ink)}<g clip-path="url(#w)">${roller}</g>
<g class="hand" transform="translate(880 240)"><g class="press">${cursor}</g></g>`);
}
const n0 = Math.round;
