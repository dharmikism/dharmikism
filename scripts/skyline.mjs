// A year of contributions as a city at dusk. Every lit window is one contribution.
import { n, range, svg, text, textWidth, track } from './draw.mjs';

const month = (d) => new Date(`${d}T00:00:00Z`).toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' }).slice(0, 3);

export function skyline(calendar, today, { width, height, count }) {
  const weeks = calendar.weeks.slice(-count).map((w) => ({ start: w.contributionDays[0].date, n: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0) }));
  const total = weeks.reduce((s, w) => s + w.n, 0), max = Math.max(1, ...weeks.map((w) => w.n));
  const wideView = width > 500;
  const pad = 22, street = height - 40, room = street - (wideView ? 104 : 108);
  // Busier years put several contributions behind each window, so towers always fit
  const per = Math.max(1, Math.ceil(max / 2 / Math.floor(room / 6)));
  const floorOf = (v) => Math.ceil(Math.ceil(v / per) / 2);
  const floor = Math.min(14, room / floorOf(max));
  const step = (width - 2 * pad) / weeks.length, bw = step - 2;
  let css = `@keyframes rise{from{transform:scaleY(0)}60%{transform:scaleY(1.06)}}.up{transform-box:fill-box;transform-origin:bottom;animation:rise .8s cubic-bezier(.2,.9,.3,1) both}
@keyframes on{from{opacity:0}}.on{animation:on .2s both}@keyframes tw{0%,88%,100%{opacity:1}90%,97%{opacity:.12}}.tw{animation:tw 7s steps(1) infinite}@keyframes bk{50%{opacity:.15}}.bk{animation:bk 1.6s ease-in-out infinite}
@keyframes drift{from{transform:translateX(-160px)}to{transform:translateX(${width + 60}px)}}.cloud{animation:drift 70s linear infinite}`;
  css += track('train', 13, [[1.5, `transform:translateX(${-230}px)`], [7.5, `transform:translateX(${width + 20}px)`]], { ease: 'cubic-bezier(.4,0,.6,1)' });
  css += track('plane', 17, [[4, `transform:translate(${width + 40}px,${wideView ? 96 : 84}px)`], [15, `transform:translate(-60px,${wideView ? 74 : 68}px)`]], { ease: 'linear' });
  const best = weeks.findLastIndex((w) => w.n === max);
  const colors = ['#1B2A52', '#22335F', '#182446'];
  const towers = weeks.map((w, i) => {
    if (!w.n) return i % 3 === 2 ? '' : `<g transform="translate(${n(pad + (i + 0.5) * step)} ${street}) scale(${i % 2 ? 1 : 0.75})"><rect x="-1" y="-6" width="2" height="6" fill="#3A2340"/><path d="M0 -21C6 -17 6 -5 0 -5C-6 -5 -6 -17 0 -21Z" fill="#4C2B57"/></g>`;
    const lit = Math.ceil(w.n / per), floors = floorOf(w.n), h = floors * floor + 5, x = pad + i * step + 1, y = street - h;
    const ww = (bw - 6) / 2, wh = floor - 3.4, delay = 0.2 + i * 0.03;
    const windows = range(lit, (k) => {
      const wx = x + 2 + (k % 2) * (ww + 2), wy = street - 1.5 - (Math.floor(k / 2) + 1) * floor + 2, twinkle = (i * 5 + k * 3) % 11 === 0;
      return `<rect class="${twinkle ? 'tw' : 'on'}" x="${n(wx)}" y="${n(wy)}" width="${n(ww)}" height="${n(wh)}" fill="${(i + k) % 4 ? '#FFDF86' : '#FFF3C9'}" style="animation-delay:${twinkle ? `-${((i * 3 + k) % 7).toFixed(1)}` : (delay + 0.5 + k * 0.05).toFixed(2)}s"/>`;
    }).join('');
    const roof = i === best ? `<path d="M${n(x + bw / 2)} ${n(y)}V${n(y - 13)}" stroke="#1B2A52" stroke-width="2"/><circle class="bk" cx="${n(x + bw / 2)}" cy="${n(y - 14)}" r="2.800" fill="#FF5A3C"/>` : i % 3 === 1 ? `<rect x="${n(x + 2)}" y="${n(y - 3)}" width="${n(bw * 0.4)}" height="4" fill="${colors[i % 3]}"/>` : '';
    return `<g class="up" style="animation-delay:${delay.toFixed(2)}s"><rect x="${n(x)}" y="${n(y)}" width="${n(bw)}" height="${n(h)}" rx="1.500" fill="${colors[i % 3]}"/>${roof}${windows}</g>`;
  }).join('');
  let last = -9;
  const labels = weeks.map((w, i) => {
    if ((i && month(w.start) === month(weeks[i - 1].start)) || i - last < 4 || i > weeks.length - 3) return '';
    last = i;
    return text(month(w.start), pad + i * step, height - 9, 14.5, '#C9D5F0');
  }).join('');
  const bx = pad + (best + 0.5) * step, tag = `Best week: ${max}`, tw = textWidth(tag, 14.5, 800) + 18;
  const tx = Math.min(width - 12 - tw, Math.max(12, bx - tw / 2)), ty = street - floorOf(max) * floor - 5 - 46;
  const heading = `${wideView ? calendar.totalContributions : total} contributions ${wideView ? 'in the last year' : 'in 6 months'}`;
  const key = `One lit window ${per === 1 ? 'per contribution' : `for every ${per}`}. Updated ${today}`;
  const car = (x) => `<g transform="translate(${x} 0)"><rect width="50" height="14" rx="4" fill="#F0F3F6"/><rect y="9" width="50" height="3" fill="#E5482D"/>${range(4, (k) => `<rect x="${5 + k * 11}" y="3" width="8" height="5" rx="1" fill="#2F62E0"/>`).join('')}</g>`;
  return svg(width, height, `${heading}.${total ? ` Best week: ${max}.` : ''} Updated ${today}.`, css, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#24458C"/><stop offset=".55" stop-color="#B5588A"/><stop offset="1" stop-color="#FFA766"/></linearGradient><clipPath id="card"><rect width="${width}" height="${height}" rx="20"/></clipPath></defs>
<g clip-path="url(#card)"><rect width="${width}" height="${height}" fill="url(#s)"/><circle cx="${n(width * 0.8)}" cy="${street - 22}" r="54" fill="#FFD07A"/>
<g fill="#fff" fill-opacity=".16"><path class="cloud" style="animation-delay:-20s" d="M0 ${street - 78}a12 12 0 0 1 20 -9a18 18 0 0 1 34 0a14 14 0 0 1 26 9Z"/><path class="cloud" style="animation-delay:-52s;animation-duration:95s" d="M0 ${street - 104}a10 10 0 0 1 17 -7a15 15 0 0 1 28 0a11 11 0 0 1 21 7Z"/></g>
<path d="M0 ${street}V${street - 26}C${n(width * 0.12)} ${street - 52} ${n(width * 0.2)} ${street - 44} ${n(width * 0.32)} ${street - 24}C${n(width * 0.45)} ${street - 48} ${n(width * 0.6)} ${street - 40} ${n(width * 0.7)} ${street - 20}C${n(width * 0.82)} ${street - 40} ${n(width * 0.92)} ${street - 38} ${width} ${street - 24}V${street}Z" fill="#7C3F74"/>
<g class="plane" transform="translate(-60 30)"><path d="M0 6L10 3H26L32 -4H36L34 6Q34 8 30 8H6Q0 8 0 6Z" fill="#fff"/><path d="M14 6H24L30 13H26Z" fill="#C9D5F0"/></g>
${towers}<rect y="${street}" width="${width}" height="${height - street}" fill="#101A38"/><rect y="${street}" width="${width}" height="3" fill="#2C3E70"/>
<g class="train" transform="translate(-230 0)"><g transform="translate(0 ${street - 14})">${range(4, (i) => car(i * 53)).join('')}</g></g>
${total ? `<path d="M${n(bx)} ${n(ty + 24)}l-5 -4h10z" fill="#fff" transform="translate(0 3)"/><rect x="${n(tx)}" y="${n(ty)}" width="${n(tw)}" height="23" rx="11.500" fill="#fff"/>${text(tag, tx + tw / 2, ty + 16.5, 14.5, '#182446', { bold: true, anchor: 'middle' })}` : ''}${labels}</g>
${text(heading, 24, wideView ? 40 : 34, wideView ? 27 : 22, '#fff', { bold: true, max: width - 48 })}${text(key, 24, wideView ? 63 : 55, wideView ? 16 : 14, '#fff', { max: width - 48 })}`);
}
