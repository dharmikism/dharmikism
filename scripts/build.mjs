// Draws the profile artwork. No dependencies.
//   node scripts/build.mjs static   -> assets/ (hero and project cards)
//   node scripts/build.mjs live     -> output/ (skyline and open-source card, needs GITHUB_TOKEN)
import { mkdirSync, writeFileSync } from 'node:fs';
import { batonNarrow, batonWide, fixOnce, gameHub, mongooseNarrow, mongooseWide, pulseSplit, roamly } from './cards.mjs';
import { hero } from './hero.mjs';
import { skyline } from './skyline.mjs';

const USER = 'dharmikism';
const PR = { owner: 'Automattic', repo: 'mongoose', number: 16958 };

const drawStatic = () => ({
  'hero-light': hero('light'), 'hero-dark': hero('dark'),
  baton: batonWide(), 'baton-small': batonNarrow(),
  roamly: roamly(), 'game-hub': gameHub(), fixonce: fixOnce(), pulsesplit: pulseSplit(),
});

async function drawLive() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('GITHUB_TOKEN is not set');
  const query = `{user(login:"${USER}"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}
repository(owner:"${PR.owner}",name:"${PR.repo}"){pullRequest(number:${PR.number}){state}}}`;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST', headers: { authorization: `bearer ${token}`, 'user-agent': 'profile-artwork' }, body: JSON.stringify({ query }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  const calendar = json.data.user.contributionsCollection.contributionCalendar;
  const { state } = json.data.repository.pullRequest;
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
  return {
    skyline: skyline(calendar, today, { width: 810, height: 300, count: 53 }),
    'skyline-small': skyline(calendar, today, { width: 400, height: 290, count: 26 }),
    mongoose: mongooseWide(state, PR.number), 'mongoose-small': mongooseNarrow(state, PR.number),
  };
}

const mode = process.argv[2];
if (mode !== 'static' && mode !== 'live') throw new Error('Use: node scripts/build.mjs static|live');
const files = mode === 'live' ? await drawLive() : drawStatic();
const dir = mode === 'live' ? 'output' : 'assets';
mkdirSync(dir, { recursive: true });
for (const [name, data] of Object.entries(files)) writeFileSync(`${dir}/${name}.svg`, data);
console.log(`${dir}: ${Object.entries(files).map(([k, v]) => `${k} ${Math.round(v.length / 1024)}K`).join(', ')}`);
