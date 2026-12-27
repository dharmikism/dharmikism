// Small helpers for drawing animated SVGs. No dependencies.
import { readFileSync } from 'node:fs';

const file = (name) => readFileSync(new URL(`../fonts/${name}`, import.meta.url));
const METRICS = JSON.parse(file('metrics.json'));
const FONTS = [500, 800]
  .map((w) => `@font-face{font-family:G;font-weight:${w};src:url(data:font/woff2;base64,${file(`gabarito-${w}.woff2`).toString('base64')}) format('woff2')}`)
  .join('');

export const n = (v) => +v.toFixed(2);
export const range = (count, fn) => Array.from({ length: count }, (_, i) => fn(i));
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const textWidth = (s, size, weight = 500) => [...s].reduce((sum, c) => sum + (METRICS[weight][c] ?? 0.6), 0) * size;

// Throws when text would overflow, so a bad edit fails the build instead of the page
export function text(s, x, y, size, fill, { bold = false, anchor = 'start', max = Infinity, attrs = '' } = {}) {
  const width = textWidth(s, size, bold ? 800 : 500);
  if (width > max) throw new Error(`"${s}" is ${Math.round(width)}px wide, but only ${max}px fit`);
  return `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}"${bold ? ' class="b"' : ''}${anchor === 'start' ? '' : ` text-anchor="${anchor}"`} ${attrs}>${escape(s)}</text>`;
}

// A looping animation from [second, css] steps. Holds the first and last step to fill the loop.
export function track(name, T, steps, { ease = 'ease-in-out', delay = 0, once = false } = {}) {
  const all = [...steps];
  if (all[0][0] > 0) all.unshift([0, all[0][1]]);
  if (all.at(-1)[0] < T) all.push([T, all.at(-1)[1]]);
  for (let i = 1; i < all.length; i++) if (all[i][0] < all[i - 1][0]) throw new Error(`${name}: steps out of order at ${all[i][0]}s`);
  const frames = all.map(([t, css]) => `${n((t / T) * 100)}%{${css}}`).join('');
  return `@keyframes ${name}{${frames}}.${name}{animation:${name} ${T}s ${ease} ${delay}s ${once ? 1 : 'infinite'} both}`;
}
export const move = (x, y, rest = '') => `transform:translate(${n(x)}px,${n(y)}px)${rest}`;
export const scale = (s) => `transform:scale(${s})`;
export const fade = (o) => `opacity:${o}`;
// Appear with a bounce at `on`, vanish at `off`
export const pop = (name, T, on, off) =>
  track(name, T, [[on, scale(0)], [on + 0.18, scale(1.2)], [on + 0.32, scale(0.93)], [on + 0.44, scale(1)], [off, scale(1)], [off + 0.2, scale(0)]]);

export const svg = (w, h, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${escape(label)}">
<style>${FONTS}text{font-family:G,system-ui,sans-serif;font-weight:500}.b{font-weight:800}.c{transform-box:fill-box;transform-origin:center}.m{transform-box:fill-box;transform-origin:bottom}
@media (prefers-reduced-motion:no-preference){
${css}}</style>
${body}
</svg>
`;

export const star = (s) => `<polygon points="${range(10, (i) => {
  const r = i % 2 ? s * 0.47 : s, a = (Math.PI / 5) * i - Math.PI / 2;
  return `${n(r * Math.cos(a))},${n(r * Math.sin(a))}`;
}).join(' ')}" stroke-linejoin="round"/>`;
export const bolt = (s) => `<polygon points="${[[0.2, -1], [-0.62, 0.15], [-0.08, 0.15], [-0.2, 1], [0.62, -0.2], [0.08, -0.2]].map(([x, y]) => `${n(x * s)},${n(y * s)}`).join(' ')}"/>`;
export const cursor = `<path d="M0 0V27L6.6 21.2L11 31L16.4 28.6L12 19.2H20.6Z" fill="#fff" stroke="#10161F" stroke-width="2.4" stroke-linejoin="round"/>`;

// Pieces fly out from (0,0) and fall. Same shape every build, so diffs stay quiet.
export function confetti(id, T, at, colors, count = 14, reach = 74) {
  const css = `@keyframes ${id}{0%,${n((at / T) * 100)}%{transform:translate(0,0) scale(0);opacity:1}${n(((at + 0.35) / T) * 100)}%{transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1);opacity:1;animation-timing-function:ease-in}${n(((at + 1.25) / T) * 100)}%,100%{transform:translate(calc(var(--x)*1.35),calc(var(--y) + 96px)) rotate(calc(var(--r)*3)) scale(.7);opacity:0}}.${id}{animation:${id} ${T}s cubic-bezier(.1,.7,.3,1) infinite both}`;
  const body = range(count, (i) => {
    const a = -Math.PI * (0.06 + 0.88 * (i / (count - 1))), r = reach * (0.62 + 0.38 * ((i * 7) % 5) / 4);
    return `<rect class="${id}" opacity="0" x="-4" y="-2.5" width="8" height="${i % 3 ? 5 : 8}" rx="1.5" fill="${colors[i % colors.length]}" style="--x:${n(Math.cos(a) * r)}px;--y:${n(Math.sin(a) * r)}px;--r:${(i * 67) % 360}deg"/>`;
  }).join('');
  return { css, body };
}
