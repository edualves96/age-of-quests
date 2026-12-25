// Artwork of Tactical Knowledge, drawn as SVG: bottle-cap players seen from above, and a pitch for each club.
// A cap is centred on (0,0). The pitch is 300 wide and 420 tall, and we always attack upwards.

export const FIELD = { w: 300, h: 420 };

const c = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${extra}/>`;
const r = (x, y, w, h, fill, rx = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${extra}/>`;
const at = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;

/* Colours: [edge, inside] */

export const KITS = [
  ['#f0843c', '#fff3dc'],
  ['#2f7fc1', '#ffffff'],
  ['#d9382f', '#ffffff'],
  ['#ffd23f', '#1f2a55'],
  ['#d6336c', '#ffffff'],
];
const RIVALS = [
  [['#6d6f9c', '#e7e3f4'], ['#8a5a34', '#f2d9a8'], ['#63c2e8', '#ffffff'], ['#ffe14d', '#3f7d3a'], ['#c8323c', '#dff0b3']],
  [['#b9b3a8', '#4d4a46'], ['#f25f8b', '#fff1a8'], ['#2b2d36', '#9fb0c9'], ['#f0843c', '#ffffff'], ['#ffd23f', '#33343c']],
  [['#4a4f5c', '#f0a868'], ['#ffd23f', '#2b2d36'], ['#8fe0d3', '#23565a'], ['#2f6fd0', '#fff3b0'], ['#8e54b5', '#ffe3a3']],
  [['#c3ccd8', '#39506e'], ['#4c596c', '#dfe7f0'], ['#d94b3d', '#ffffff'], ['#3d3a94', '#fff7c2'], ['#ef6f2e', '#3a1f5c']],
  [['#e9f3ff', '#5aa0e6'], ['#20242c', '#ffffff'], ['#f06a2b', '#5a1a12']],
];
export const rivalKit = (club, rival) => RIVALS[club][rival % RIVALS[club].length];
export const KEEPERS = { ours: ['#ffffff', '#23303d'], theirs: ['#23303d', '#b8f04a'] };

const SKIN = ['#fbd9bd', '#eebb8f', '#cf9463', '#9a6240', '#6a4029'];
const HAIR = ['#dba943', '#7a4a26', '#3b2618', '#2a1b14', '#1f1512'];
export const BOOTS = { black: '#222b35', red: '#d9382f', blue: '#3f9be8', gold: '#ffc531' };
const RAINBOW = ['#d9382f', '#f0843c', '#ffd23f', '#3fae6b', '#2f7fc1', '#8e54b5'];

/* Players */

// The crimped edge of a bottle cap.
const TEETH = 21;
const edge = radius => 'M' + Array.from({ length: TEETH * 2 }, (_, i) => {
  const a = i * Math.PI / TEETH, d = i % 2 ? radius - 1.9 : radius;
  return `${(Math.cos(a) * d).toFixed(2)} ${(Math.sin(a) * d).toFixed(2)}`;
}).join('L') + 'Z';
const EDGE = edge(15.5), BIG_EDGE = edge(18);

const eyes = (look = -1) => c(-3.8, look, 1.5, '#23303d') + c(3.8, look, 1.5, '#23303d');

const hairs = {
  short: h => `<path d="M-12 -2.5a12 12 0 0 1 24 0q-3 -5.5 -12 -5.5t-12 5.5z" fill="${h}"/>`,
  curly: h => [-10.5, -7.5, -3, 3, 7.5, 10.5].map((x, i) => c(x, [-4.5, -9, -11.5, -11.5, -9, -4.5][i], 4, h)).join(''),
  long: h => hairs.short(h) + `<path d="M-12.2 -4q-4 9 -1.5 16.5q3.5 -1 4 -4.500q-1.5 -6 -0.5 -12zM12.2 -4q4 9 1.5 16.500q-3.5 -1 -4 -4.500q1.5 -6 0.5 -12z" fill="${h}"/>`,
  spikes: h => `<path d="M-12 -2.500L-14.5 -10L-9 -9.500L-8 -17L-3 -12.500L0 -20L3 -12.500L8 -17L9 -9.500L14.5 -10L12 -2.500q-3 -5 -12 -5t-12 5z" fill="${h}"/>`,
  bun: h => c(0, -15.5, 5.5, h) + r(-4, -12.2, 8, 2, '#d6336c', 1) + hairs.short(h),
  rainbow: () => RAINBOW.map((h, i) => c([-10.5, -6.8, -2.3, 2.3, 6.8, 10.5][i], [-5.5, -10.5, -13, -13, -10.5, -5.5][i], 4.5, h)).join(''),
};

// Anybody on the pitch but you.
export const cap = ([out, inside], i = 0, look = -1) => c(1, 2.5, 15, 'rgba(15,30,20,.22)')
  + `<path d="${EDGE}" fill="${out}"/>` + c(0, 0, 11.6, inside) + c(0, 0, 8.6, SKIN[(i * 2 + 1) % SKIN.length]) + eyes(look);

// You: bigger, with your hair and your boots.
export const hero = ([out, inside], { skin, hair, boots }) => c(1, 3, 18, 'rgba(15,30,20,.25)')
  + `<rect x="-10.5" y="11" width="8" height="12" rx="4" fill="${BOOTS[boots]}"/><rect x="2.5" y="11" width="8" height="12" rx="4" fill="${BOOTS[boots]}"/>`
  + `<path d="${BIG_EDGE}" fill="${out}"/>` + c(0, 0, 14, inside) + c(0, 0, 11.8, SKIN[skin])
  + hairs[hair](HAIR[skin]) + eyes(0) + '<path d="M-3.6 4.600q3.6 3.4 7.2 0" stroke="#23303d" stroke-width="1.5" fill="none" stroke-linecap="round"/>';

export const skinColour = i => SKIN[i];
export const ball = c(.8, 1.6, 6, 'rgba(15,30,20,.25)') + c(0, 0, 6, '#ffffff', ' stroke="#23303d" stroke-width="1"')
  + '<path d="M0 -2.600l2.5 1.800l-1 2.900h-3l-1 -2.900z" fill="#23303d"/>';
export const portrait = (kit, look, box = '-24 -24 48 50') => `<svg viewBox="${box}" aria-hidden="true">${hero(kit, look)}</svg>`;
export const crest = kit => `<svg viewBox="-17 -17 34 34" aria-hidden="true"><path d="${EDGE}" fill="${kit[0]}"/>${c(0, 0, 11.6, kit[1])}<path d="M0 -7.500l2.2 4.7 5.1 .6 -3.8 3.5 1 5.1 -4.5 -2.6 -4.5 2.6 1 -5.1 -3.8 -3.5 5.1 -.6z" fill="${kit[0]}"/></svg>`;

export const trophy = '<path d="M-13 -20h26q0 20 -10 24v6h6v6h-18v-6h6v-6q-10 -4 -10 -24z" fill="#ffc531"/><path d="M4 -20h9q0 20 -10 24q3 -8 1 -24z" fill="#e09d12"/><path d="M-13 -16h-6q0 11 9 13M13 -16h6q0 11 -9 13" stroke="#ffc531" stroke-width="3" fill="none"/>' + c(-3, -10, 4.5, '#fff3c4');

/* Grounds */

// Each club plays somewhere grander than the last. crowd: rows of people on each side.
const GROUNDS = [
  { grass: ['#8fb85a', '#86ae53'], around: '#a5c46c', lines: 'rgba(255,255,255,.75)', crowd: 0 },
  { grass: ['#62ab57', '#59a04f'], around: '#7fb765', lines: '#ffffff', crowd: 1, stand: '#a9794c' },
  { grass: ['#45a35a', '#3b9650'], around: '#8d97a1', lines: '#ffffff', crowd: 4, stand: '#78828d' },
  { grass: ['#2f9a55', '#278c4b'], around: '#232d4d', lines: '#ffffff', crowd: 50, stand: '#2f3b63', lights: true },
  { grass: ['#2aa160', '#229355'], around: '#3b1f4f', lines: '#ffffff', crowd: 50, stand: '#512c6b', lights: true, party: true },
];
export const surroundings = club => GROUNDS[club].around;

function seeded(seed) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

const bush = (x, y, s) => at(x, y, `<g transform="scale(${s})">${c(2, 3, 15, 'rgba(20,50,20,.2)')}${c(0, 0, 14, '#5c8f45')}${c(-4, -4, 8, '#73a856')}</g>`);
const bale = (x, y) => at(x, y, r(-13, -8, 28, 19, 'rgba(60,50,20,.25)', 4) + r(-14, -10, 28, 19, '#dcb453', 4) + '<path d="M-6 -10v19M5 -10v19" stroke="#a8822e" stroke-width="2"/>');

// People, as a tile that fills any stand. Two of them, moving in turns.
function crowdTile(id, colours, seed) {
  const rng = seeded(seed), heads = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    if (rng() < 0.45) continue;
    const x = 7 + col * 14 + (row % 2 ? 3 : -2), y = 7 + row * 14;
    heads.push(c(x, y, 5, colours[Math.floor(rng() * colours.length)]) + c(x, y, 3, SKIN[Math.floor(rng() * SKIN.length)]));
  }
  return `<pattern id="${id}" width="56" height="56" patternUnits="userSpaceOnUse">${heads.join('')}</pattern>`;
}

export function ground(club) {
  const { grass, around, lines, crowd, stand, lights, party } = GROUNDS[club], rng = seeded(7 + club), out = [];
  const colours = [...KITS[club], KITS[club][0], '#ffffff', '#f2c14e', ...(party ? RAINBOW : ['#7fb3d9'])];
  out.push(r(-1500, -1500, 3300, 3420, around));

  if (crowd) {
    if (club === 2) for (let x = -1; x < 2; x += 2) for (let col = 0; col < 7; col++) for (let row = 0; row < 9; row++) { // the city around it
      const w = 44 + rng() * 14, h = 40 + rng() * 14, left = 150 + x * (222 + col * 72) - w / 2, top = -120 + row * 72;
      out.push(r(left.toFixed(0), top.toFixed(0), w.toFixed(0), h.toFixed(0), ['#b9785a', '#a7b0b8', '#c79a62', '#7f8d99'][Math.floor(rng() * 4)], 5) + r((left + 7).toFixed(0), (top + 7).toFixed(0), (w - 14).toFixed(0), (h - 14).toFixed(0), 'rgba(255,255,255,.14)', 3));
    }
    const deep = crowd * 14, stands = [[16 - deep, -40, deep, 500], [284, -40, deep, 500]];
    if (crowd > 1) stands.push([-1500, -40 - deep, 3300, deep - 8], [-1500, 432, 3300, deep]);
    out.push(`<defs>${crowdTile(`crowd-a${club}`, colours, 11)}${crowdTile(`crowd-b${club}`, colours, 97)}</defs>`);
    out.push(stands.map(([x, y, w, h]) => r(x, y, w, h, stand)).join(''));
    for (const [k, id] of ['a', 'b'].entries()) out.push(`<g class="fans" style="animation-delay:${-k * 0.9}s">${stands.map(([x, y, w, h]) => r(x, y, w, h, `url(#crowd-${id}${club})`)).join('')}</g>`);
    if (crowd === 1) for (const x of [-2, 302]) out.push(`<path d="M${x} -40V460" stroke="#7d5733" stroke-width="3"/>`);
  }
  if (club < 2) {
    for (let i = 0; i < 46; i++) {
      const side = i % 2 ? 1 : -1, x = side < 0 ? -30 - rng() * 420 : 330 + rng() * 420, y = -60 + rng() * 560;
      out.push(bush(x.toFixed(0), y.toFixed(0), (0.9 + rng() * 0.8).toFixed(2)));
    }
    for (let i = 0; i < 26; i++) out.push(c((-60 + rng() * 420).toFixed(0), (rng() < 0.5 ? -4 - rng() * 60 : 426 + rng() * 60).toFixed(0), 2, ['#ffffff', '#ffe14d', '#f25f8b'][i % 3]));
  }

  // The grass
  out.push(Array.from({ length: 10 }, (_, i) => r(14, 14 + i * 39.2, 272, 39.3, grass[i % 2])).join(''));
  if (club === 0) for (const [x, y, w] of [[150, 40, 34], [150, 384, 38], [140, 214, 46], [70, 150, 20], [226, 300, 24]]) out.push(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.45}" fill="#b99a62" opacity=".55"/>`);
  out.push(`<g fill="none" stroke="${lines}" stroke-width="2"><rect x="20" y="20" width="260" height="380"/><path d="M20 210h260M90 20v52h120v-52M90 400v-52h120v52M122 20v20h56v-20M122 400v-20h56v20"/><circle cx="150" cy="210" r="36"/></g>${c(150, 210, 2.5, lines)}`);
  for (const y of [5, 400]) out.push(`<g class="net">${r(108, y, 84, 15, 'rgba(255,255,255,.35)')}<path d="M108 ${y + 5}h84M108 ${y + 10}h84${[118, 128, 138, 148, 158, 168, 178].map(x => `M${x} ${y}v15`).join('')}" stroke="rgba(255,255,255,.7)" stroke-width=".8"/><path d="${y < 200 ? 'M108 20v-15h84v15' : 'M108 400v15h84v-15'}" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/></g>`);

  if (club === 0) {
    out.push(bale(4, 120), bale(4, 142), bale(297, 250), bale(6, 330));
    [[5, 180], [4, 212], [296, 150], [296, 184], [296, 300]].forEach(([x, y], i) => out.push(at(x, y, `<g class="fans" style="animation-delay:${-i * 0.4}s"><g transform="scale(.62)">${cap([['#c8323c', '#63c2e8', '#8e54b5', '#ffd23f', '#f25f8b'][i], '#ffffff'], i, 0)}</g></g>`)));
  }
  if (lights) for (const [x, y] of [[-14, -14], [314, -14], [-14, 434], [314, 434]]) out.push(c(x, y, 46, 'rgba(255,250,210,.13)') + c(x, y, 22, 'rgba(255,250,210,.2)') + [0, 1, 2, 3].map(i => c(x - 5 + (i % 2) * 10, y - 5 + (i > 1) * 10, 4, '#fffbe0')).join(''));
  if (party) for (const y of [-6, 426]) out.push(Array.from({ length: 34 }, (_, i) => `<path d="M${-190 + i * 20} ${y}h16l-8 11z" fill="${RAINBOW[i % 6]}"/>`).join(''));
  return out.join('');
}
