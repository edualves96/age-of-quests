// The pictures of the web pages, drawn with the games' own artwork. Written to art/ by: npm run release

import { readFileSync } from 'node:fs';
import { building, grove, peg, tree } from '../js/art.js';
import { BOOTS, KEEPERS, KITS, ball, cap, ground, hero, rivalKit } from '../js/football/art.js';
import { IDS } from '../js/engine.js';

globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); // js/scene.js expects a browser
const { LAYOUTS, backdrop, road } = await import('../js/scene.js');

const css = readFileSync(new URL('../css/game.css', import.meta.url), 'utf8');
const age = n => css.match(new RegExp(`\\[data-age="${n}"\\] \\{([^}]*)\\}`))[1].replace(/\s+/g, ' ').trim();
const motion = css.slice(css.indexOf('/* Motion */')).replace(/::view-transition[^{]*\{[^}]*\}/g, '');

// Only the movements a picture uses.
function movements(art) {
  const used = new Set([...art.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(' ')));
  const rules = [...motion.matchAll(/^\.([\w-]+)(\.[\w-]+)? \{[^}]*\}/gm)].filter(m => used.has(m[1])).map(m => m[0]).join('');
  const frames = [...motion.matchAll(/^@keyframes ([\w-]+) .*$/gm)].filter(m => new RegExp(`animation: ${m[1]} `).test(rules)).map(m => m[0]).join('');
  return rules + frames;
}
const still = '@media (prefers-reduced-motion:reduce){*{animation:none!important}.puff{opacity:.4}}';
const picture = (box, vars, art, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="xMidYMax slice"><style>svg{${vars}}${movements(art)}${extra}${still}</style>${art}</svg>\n`;

const at = (x, y, inner) => `<g transform="translate(${x} ${y})">${inner}</g>`;

// A finished city in the last Age, as on the map of the game.
function town() {
  const layout = LAYOUTS.landscape, { w, h, at: spots } = layout, order = [...IDS].sort((a, b) => spots[a][1] - spots[b][1]);
  const art = `<rect width="${w}" height="${h}" fill="url(#sky)"/>` + backdrop(layout, 20)
    + IDS.filter(id => id !== 'hall').map(id => `<path d="${road(spots.hall, spots[id])}" fill="none" stroke="var(--road)" stroke-width="13" stroke-linecap="round"/>`).join('')
    + order.map(id => at(spots[id][0], spots[id][1], building(id, 10, 3))).join('');
  return picture(`0 0 ${w} ${h}`, age(3), '<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky1)"/><stop offset=".3" stop-color="var(--sky2)"/></linearGradient></defs>' + art);
}

// The second club, about to shoot.
function football() {
  const kit = KITS[1], rival = rivalKit(1, 0), look = { skin: 2, hair: 'short', boots: 'red' };
  const crowd = [[rival, 58, 84, 3], [rival, 104, 92, 0], [rival, 190, 86, 1]].map(([k, x, y, i]) => at(x, y, cap(k, i, 1))).join('');
  const art = `<g>${ground(1)}</g>` + at(150, 36, cap(KEEPERS.theirs, 2, 1)) + crowd + at(66, 138, cap(kit, 1)) + at(240, 110, cap(kit, 4))
    + at(150, 140, hero(kit, look)) + `<g class="pass">${ball}</g>`;
  const pass = '.fans{animation:hop 1.8s step-end infinite}@keyframes hop{50%{transform:translateY(-2px)}}'
    + '.pass{transform:translate(168px,124px);animation:pass 3.6s cubic-bezier(.45,0,.25,1) infinite}@keyframes pass{0%,12%,88%,100%{transform:translate(168px,124px)}42%,58%{transform:translate(222px,113px)}}';
  return picture('-20 0 340 190', `--boots:${BOOTS.red}`, art, pass);
}

// The top of the home page: the town at one end of the field, and a kickabout at the other.
// Its ground is the colour of the meadow under it, --meadow in css/site.css.
export const MEADOW = '#8cc665';
function home() {
  const w = 1400, h = 300, floor = 240;
  const vars = `--cloud:#fff;--smoke:rgba(255,255,255,.85);--hill:#79b98f;--leaf:#3f8d4d;--leaf2:#56a75c;--wall:#f7ecda;--roof:#c7533a;--trim:#7d5133;--glass:#ffe49a;--road:#e3cc98;--sail:#fff;--water:#3d9cc9;--sand:#ecd7a0;`;
  const hills = [[-40, 330, 92], [230, 260, 74], [470, 300, 96], [760, 330, 80], [1010, 270, 100], [1290, 330, 84]].map(([x, rx, ry]) => `<ellipse cx="${x}" cy="${floor - 14}" rx="${rx}" ry="${ry}" fill="var(--hill)"/>`).join('');
  const clouds = [[120, 60, 1.1, 95], [560, 34, .8, 130], [1010, 66, 1.2, 110]].map(([x, y, s, d]) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud" style="animation-duration:${d}s"><path d="M0 20a12 12 0 0 1 4-23 17 17 0 0 1 32-4 14 14 0 0 1 24 8 10 10 0 0 1 2 19z" fill="var(--cloud)"/></g></g>`).join('');
  const back = [[-10, 1.3, 0], [36, 1.1, 1], [148, 1.2, 0], [268, 1.4, 1], [384, 1.2, 0], [494, 1.3, 1], [622, 1.35, 0], [752, 1.2, 1], [868, 1.3, 0], [1086, 1.2, 1], [1112, 1.45, 0], [1246, 1.3, 1], [1380, 1.4, 0]]
    .map(([x, s, kind]) => at(x, floor - 9, tree(s, kind))).join('');
  const houses = [['farm', -26], ['woodcutter', 88], ['barracks', 208], ['market', 326], ['keep', 438], ['library', 556], ['hall', 688], ['windmill', 812], ['farm', 1180], ['mason', 1316]]
    .map(([id, x]) => at(x, floor, building(id, 10, 3))).join('');
  const walkers = [[150, 0, 46, 0], [500, 1, 60, -20], [640, 2, 52, -34], [260, 3, 70, -8]].map(([x, i, d, delay]) =>
    at(x, floor + 20, `<g class="walk" style="animation-duration:${d}s;animation-delay:${delay}s"><g class="step">${peg(i)}</g></g>`)).join('');
  const goal = at(902, floor + 14, '<path d="M0 0V-44H-14L-32 0Z" fill="rgba(255,255,255,.35)"/><path d="M-6 0V-44M-14 0V-44M-22 0V-24M-29 -8H0M-26 -16H0M-22 -25H0M-18 -34H0" stroke="#fff" stroke-width="1" opacity=".8"/><path d="M0 0V-44H-14L-32 0" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>');
  const player = (x, i, delay) => at(x, floor + 16, `<g class="kick" style="animation-delay:${delay}s"><g transform="scale(1.35)">${peg(i)}</g></g>`);
  const match = `<ellipse cx="965" cy="${floor + 22}" rx="116" ry="17" fill="#a3d67d"/>` + goal + player(918, 2, -1.6) + player(1034, 1, 0) + at(931, floor + 10, `<g class="ball"><g class="lob"><circle r="5.5" fill="#fff" stroke="#23303d" stroke-width="1.2"/><path d="M0 -2.4l2.3 1.7-.9 2.700h-2.800l-.9-2.700z" fill="#23303d"/></g></g>`);
  const extra = '.walk{animation:walk 50s linear infinite alternate}@keyframes walk{to{transform:translateX(230px)}}'
    + '.ball{animation:ball 1.6s ease-in-out infinite alternate}@keyframes ball{to{transform:translateX(88px)}}'
    + '.lob{animation:lob .8s cubic-bezier(.3,.6,.6,1) infinite alternate}@keyframes lob{to{transform:translateY(-34px)}}'
    + '.kick{animation:kick 3.2s ease-out infinite}@keyframes kick{0%,14%,100%{transform:none}5%{transform:translateY(-4px) rotate(-7deg)}}';
  const art = clouds + hills + `<rect y="${floor - 14}" width="${w}" height="${h}" fill="${MEADOW}"/>` + back
    + `<path d="M-20 ${floor + 13}H866" stroke="var(--road)" stroke-width="15" stroke-linecap="round"/>` + houses + walkers + match;
  return picture(`0 0 ${w} ${h}`, vars, art, extra);
}

// The sea at the bottom of every page, as a tile.
const waves = () => '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="60" viewBox="0 0 240 60"><path d="M14 12q9-7 18 0t18 0M130 26q9-7 18 0t18 0M62 46q9-7 18 0t18 0M196 50q7-6 14 0t14 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/></svg>\n';

export const pictures = () => ({ 'art/home.svg': home(), 'art/town.svg': town(), 'art/football.svg': football(), 'art/waves.svg': waves() });
