// All artwork is drawn here as SVG: a wooden toy-block village with peg-doll villagers.
// Each building stands on (0,0), its middle bottom edge, and grows upwards (negative y).
// Colours come from CSS variables, so the whole town is repainted when the Age changes.

const r = (x, y, w, h, fill, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const p = (points, fill) => `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>`;
const c = (x, y, rad, fill) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
const line = (x1, y1, x2, y2, stroke, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
const at = (x, y, inner, extra = '') => `<g transform="translate(${x} ${y})${extra}">${inner}</g>`;

const WALL = 'var(--wall)', ROOF = 'var(--roof)', TRIM = 'var(--trim)', GLASS = 'var(--glass)';
const WOOD = '#9a6a3f', DARKWOOD = '#6b4528', ROCK = '#9aa1a8', ROCK2 = '#7e868e', GOLD = '#f2b632';
const PAINT = ['#d9483b', '#2f7fc1', '#f2b632', '#3f9b62', '#8a5bb0', '#e8804a'];

// A block: flat front, darker right edge, light top edge.
const block = (x, y, w, h, fill) => r(x, y, w, h, fill)
  + r(x + w * 0.8, y, w * 0.2, h, 'rgba(20,20,45,.14)')
  + r(x, y, w, 2, 'rgba(255,255,255,.28)');

const gable = (x, y, w, h, fill = ROOF) => p(`${x},${y} ${x + w / 2},${y - h} ${x + w},${y}`, fill)
  + p(`${x + w / 2},${y - h} ${x + w},${y} ${x + w * 0.62},${y}`, 'rgba(20,20,45,.13)');

const windowAt = (x, y, w = 7, h = 9) => r(x - 1.5, y - 1.5, w + 3, h + 3, TRIM) + r(x, y, w, h, GLASS, 1);
const door = (x, w, h) => `<path d="M${x} 0v${-(h - w / 2)}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0z" fill="${DARKWOOD}"/>` + c(x + w * 0.76, -h * 0.4, 1, GOLD);
const battlements = (x, y, w, n, fill = WALL) => Array.from({ length: n }, (_, i) =>
  block(+(x + i * (w / (n - 0.45))).toFixed(1), y - 6, +(w / (n - 0.45) * 0.55).toFixed(1), 7, fill)).join('');

const flag = (x, y, fill, h = 16) => line(x, y, x, y - h, DARKWOOD, 1.8)
  + at(x, y - h, `<path class="flag" d="M0 0h13l-4 4 4 4H0z" fill="${fill}"/>`);
const smoke = (x, y) => at(x, y, [0, 1, 2].map(i =>
  `<circle class="puff" r="4.5" fill="var(--smoke)" style="animation-delay:${-i * 1.5}s"/>`).join(''));

const HEADS = ['#f3d3ae', '#c98d5e', '#8a5a3a', '#e6b98a'];
export const peg = (i = 0) =>
  `<path d="M-4.2 0L-3 -9Q0 -11 3 -9L4.2 0Z" fill="${PAINT[i % PAINT.length]}"/>`
  + c(0, -12, 3.7, HEADS[i % HEADS.length]) + r(-3.6, -4.2, 7.2, 1.6, 'rgba(255,255,255,.4)', .5);

// A villager with a helmet, a shield and a spear.
export const soldier = i => line(5.5, 1, 5.5, -22, WOOD, 1.6) + p('5.5,-27 3.4,-21.5 7.6,-21.5', '#d3d8dc')
  + peg(i) + '<path d="M-4.4 -12.4a4.4 4.4 0 0 1 8.8 0z" fill="#aab3bb"/>' + r(-5, -13, 10, 1.6, ROCK2, .6)
  + `<path d="M-7 -9.5h6.4v4q0 3.2 -3.2 4.6q-3.2 -1.4 -3.2 -4.6z" fill="${PAINT[(i + 1) % PAINT.length]}" stroke="#fff" stroke-width=".9"/>`;

// A villager swinging a tool.
const worker = (x, y, i, tip = ROCK2) => at(x, y, peg(i)
  + at(3, -8, `<g class="swing">${line(0, 0, 8, -6, WOOD, 1.8)}${r(6, -10, 5, 4, tip, 1)}</g>`));

const crate = (x, y, s, fill = WOOD) => block(x, y - s, s, s, fill) + line(x + 2, y - 2, x + s - 2, y - s + 2, 'rgba(20,20,45,.22)', 1.4);
const boat = (x, y, sail, delay = 0) => at(x, y, `<g class="bob" style="animation-delay:${delay}s">`
  + `<path d="M-13 0H13L8 7H-8Z" fill="${WOOD}"/>` + line(0, 0, 0, -20, DARKWOOD, 1.6)
  + p('1.5,-19 1.5,-3 12,-3', sail) + '</g>');
const logs = (x, y, rows) => {
  let s = '';
  for (let row = 0; row < rows; row++) for (let i = 0; i < rows - row; i++) {
    const cx = x + i * 9 + row * 4.5, cy = y - 4.5 - row * 7.8;
    s += c(cx, cy, 4.5, WOOD) + c(cx, cy, 2.6, '#d9ad76') + c(cx, cy, .9, WOOD);
  }
  return s;
};

// How grown-up a building looks: changes at levels 2, 4, 7 and 10.
const growth = lvl => [2, 4, 7, 10].filter(n => lvl >= n).length;

const DRAW = {
  hall(g, age) {
    if (age === 0) {
      return smoke(18, -58)
        + block(-42, -26, 84, 26, WALL)
        + p('-51,-24 -35,-56 35,-56 51,-24', ROOF) + p('35,-56 51,-24 30,-24', 'rgba(20,20,45,.13)')
        + [-34, -14, 8, 28].map(x => line(x, -53, x * 1.3, -26, 'rgba(20,20,45,.13)', 1.5)).join('')
        + line(-39, -62, -30, -50, DARKWOOD, 2.5) + line(-30, -62, -39, -50, DARKWOOD, 2.5)
        + door(-8, 16, 20) + windowAt(-31, -17) + windowAt(24, -17)
        + (g >= 1 ? crate(40, 0, 11, PAINT[5]) + crate(-52, 0, 9) : '') + (g >= 2 ? flag(0, -56, PAINT[0]) : '');
    }
    const towers = age >= 2 ? [-54, 36].map(x => block(x, -60, 18, 60, WALL)
      + (age === 3 ? gable(x - 3, -60, 24, 22) + c(x + 9, -83, 2.4, GOLD) : battlements(x - 1, -59, 20, 3))
      + windowAt(x + 5.5, -46) + windowAt(x + 5.5, -26)).join('') : '';
    const wings = block(-44, -32, 88, 32, WALL)
      + p('-49,-31 -40,-46 40,-46 49,-31', ROOF)
      + windowAt(-35, -20) + windowAt(28, -20);
    const beams = age === 1 ? line(-20, -30, 20, -30, TRIM, 2.4) + line(-19, -30, -8, -56, TRIM, 2) + line(19, -30, 8, -56, TRIM, 2) : '';
    const top = age === 3
      ? `<path d="M-21 -58a21 21 0 0 1 42 0z" fill="${GOLD}"/><path d="M8 -77a21 21 0 0 1 13 19H10z" fill="rgba(20,20,45,.14)"/>` + line(0, -78, 0, -92, GOLD, 2.4) + c(0, -93, 3, GOLD)
      : gable(-26, -57, 52, 27);
    return smoke(-32, -48) + towers + wings + block(-20, -58, 40, 58, WALL) + beams + top
      + windowAt(-3.5, -48, 7, 11) + door(-9, 18, 24)
      + (g >= 2 && age < 3 ? flag(0, -84, PAINT[0]) : '')
      + (g >= 3 ? r(-17, -40, 5, 14, PAINT[0]) + r(12, -40, 5, 14, PAINT[0]) : '')
      + (g >= 4 ? flag(-45, -84, PAINT[1], 10) + flag(45, -84, PAINT[1], 10) : '');
  },

  farm(g) {
    let s = block(-44, -52, 24, 22, WALL) + gable(-48, -51, 32, 16) + r(-36, -42, 8, 12, DARKWOOD);
    if (g >= 3) s += block(18, -56, 28, 26, PAINT[0]) + p('13,-55 21,-68 43,-68 51,-55', ROOF) + r(27, -44, 10, 14, 'rgba(255,255,255,.75)');
    s += `<path d="M-46 -32H46L52 0H-52Z" fill="#a9793c"/>`;
    const rows = 2 + Math.min(2, g), n = 9 + g;
    for (let j = 0; j < rows; j++) {
      const y = -24 + j * (24 / (rows - 1)), half = 42 + j * (7 / rows), h = 11 + g;
      s += `<g class="sway" style="animation-delay:${-j * 0.7}s">` + Array.from({ length: n }, (_, i) => {
        const x = +(-half + (i * 2 * half) / (n - 1)).toFixed(1);
        return line(x, y - 1, x, y - h, '#c99a2e', 1.6) + `<ellipse cx="${x}" cy="${y - h - 2}" rx="2.3" ry="4.6" fill="#f0c24b"/>`;
      }).join('') + '</g>';
    }
    if (g >= 1) s += at(2, -28, line(0, 0, 0, -22, DARKWOOD) + line(-9, -14, 9, -14, DARKWOOD) + p('-6,-14 6,-14 5,-3 -5,-3', PAINT[1]) + c(0, -20, 4, HEADS[0]) + p('-6,-22 6,-22 0,-29', PAINT[2]));
    if (g >= 4) s += flag(32, -68, PAINT[2], 12);
    return s;
  },

  woodcutter(g) {
    return (g >= 2 ? at(-34, -8, tree(1.1)) : '') + at(40, -12, tree(1.25))
      + block(-30, -26, 40, 26, WOOD) + [-19, -12, -5].map(y => line(-29, y, 9, y, 'rgba(20,20,45,.16)', 1.2)).join('')
      + gable(-37, -25, 54, 26) + door(-16, 12, 18)
      + (g >= 1 ? smoke(-22, -44) : '')
      + logs(20, 0, 2 + Math.min(2, g))
      + (g >= 3 ? logs(-54, 0, 3) : '')
      + r(-49, 3, 10, 6, DARKWOOD) + `<ellipse cx="-44" cy="3" rx="5" ry="2" fill="#d9ad76"/>`
      + worker(-57, 9, 0) + (g >= 4 ? flag(-10, -50, PAINT[3], 14) : '');
  },

  fishing(g) {
    return [-30, -12, 8, 24].map(x => r(x, -4, 3.5, 20, DARKWOOD)).join('')
      + r(-38, -6, 76, 5, WOOD) + r(6, -4, 9, 26, WOOD)
      + block(-32, -32, 38, 26, WALL) + gable(-38, -31, 50, 22)
      + at(0, -6, door(-20, 12, 17)) + windowAt(-5, -24, 6, 7)
      + line(14, -6, 14, -28, DARKWOOD) + line(36, -6, 36, -28, DARKWOOD) + line(12, -27, 38, -27, DARKWOOD)
      + Array.from({ length: 2 + Math.min(3, g) }, (_, i) => at(17 + i * 4.4, -26, `<path d="M0 0q3 5 0 10q-3 -5 0 -10M0 9l-2 4h4z" fill="${i % 2 ? '#7fb2c9' : '#a9c7d2'}"/>`)).join('')
      + boat(-42, 12, '#f4efe4')
      + (g >= 2 ? boat(38, 16, PAINT[2], -1.2) : '')
      + (g >= 3 ? crate(-52, -2, 10, PAINT[1]) : '') + (g >= 4 ? flag(-13, -52, PAINT[1], 14) : '');
  },

  barracks(g) {
    const shield = (x, y, fill) => c(x, y, 5, DARKWOOD) + c(x, y, 3.9, fill) + c(x, y, 1.3, GOLD);
    return (g >= 3 ? block(24, -64, 20, 64, WALL) + battlements(23, -63, 22, 3) + windowAt(31, -52, 6, 9) : '')
      + block(-40, -30, 70, 30, WALL) + r(-40, -31, 70, 3, TRIM) + gable(-47, -30, 84, 24)
      + line(-9, -39, 0, -49, '#d3d8dc', 2) + line(0, -39, -9, -49, '#d3d8dc', 2) // crossed swords
      + door(-13, 16, 21) + shield(-28, -17, PAINT[0]) + shield(16, -17, PAINT[1])
      + (g >= 1 ? at(-50, 0, line(0, 0, 0, -20, DARKWOOD, 2.4) + line(-7, -14, 7, -14, DARKWOOD, 2.2) + `<ellipse cx="0" cy="-12" rx="4.6" ry="6" fill="#dcc393"/>` + c(0, -22, 3.8, '#dcc393')) : '')
      + (g >= 2 ? [39, 45, 51].map(x => line(x, 0, x + 1.5, -21, WOOD, 1.6) + p(`${x + 1.6},-26 ${x - .4},-21 ${x + 3.6},-21`, '#d3d8dc')).join('') + r(36, -10, 19, 2.6, DARKWOOD) : '')
      + flag(-5, -53, PAINT[0], 14) + (g >= 4 ? flag(34, -69, PAINT[2], 13) : '');
  },

  quarry(g) {
    return p('-50,0 -44,-34 -24,-52 8,-56 36,-40 50,0', ROCK2)
      + block(-38, -38, 30, 14, ROCK) + block(-14, -50, 26, 14, '#abb2b9') + block(10, -36, 26, 14, ROCK)
      + block(-44, -22, 34, 22, '#abb2b9') + block(-8, -24, 28, 24, ROCK) + block(22, -20, 24, 20, '#b7bec4')
      + (g >= 2 ? line(-26, -36, -26, -78, DARKWOOD, 3.4) + line(-32, -70, 14, -80, WOOD, 3) + line(8, -78, 8, -60, DARKWOOD, 1.2) + `<g class="hoist">${block(2, -61, 12, 9, '#c9cfd4')}</g>` : '')
      + worker(-2, 6, 1)
      + at(32, 6, p('-11,-12 11,-12 8,-3 -8,-3', WOOD) + c(-6, 0, 3.4, DARKWOOD) + c(6, 0, 3.4, DARKWOOD)
        + (g >= 1 ? block(-8, -18, 8, 7, ROCK) + block(1, -17, 7, 6, '#c9cfd4') : ''))
      + (g >= 3 ? worker(-34, 7, 2) : '') + (g >= 4 ? flag(26, -44, PAINT[4], 16) : '');
  },

  windmill(g) {
    const sail = `<g>${line(0, 0, 0, -36, DARKWOOD, 2.2)}${r(1, -36, 9, 25, 'var(--sail)', 1)}${[-29, -22, -15].map(y => line(1, y, 10, y, 'rgba(20,20,45,.2)', 1)).join('')}</g>`;
    return (g >= 2 ? block(10, -22, 32, 22, WALL) + gable(6, -21, 40, 16) + windowAt(27, -15, 6, 7) : '')
      + p('-19,0 -12,-58 12,-58 19,0', WALL) + p('12,-58 19,0 9,0 6,-58', 'rgba(20,20,45,.13)')
      + r(-16.5, -24, 33, 3, TRIM) + gable(-16, -57, 32, 19)
      + door(-7, 14, 19) + windowAt(-3.5, -38)
      + at(0, -59, `<g class="spin">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${sail}</g>`).join('')}</g>` + c(0, 0, 3.6, GOLD))
      + Array.from({ length: 1 + Math.min(3, g) }, (_, i) => `<ellipse cx="${-26 - (i % 2) * 11}" cy="${-5 - Math.floor(i / 2) * 9}" rx="6" ry="6.5" fill="#dcc393"/>` + r(-28 - (i % 2) * 11, -13 - Math.floor(i / 2) * 9, 4, 3, DARKWOOD, 1)).join('')
      + (g >= 4 ? flag(36, -34, PAINT[2], 14) : '');
  },

  market(g) {
    const stall = (x, y, a, i) => at(x, y, line(-15, 0, -15, -26, DARKWOOD) + line(15, 0, 15, -26, DARKWOOD)
      + block(-17, -12, 34, 12, WOOD)
      + [0, 1, 2, 3].map(k => c(-11 + k * 7.4, -14, 3.3, PAINT[(k + i) % PAINT.length])).join('')
      + [0, 1, 2, 3, 4].map(k => `<path d="M${-20 + k * 8} -34h8v9a4 4 0 0 1-8 0z" fill="${k % 2 ? '#fbf6ec' : a}"/>`).join(''));
    return (g >= 2 ? stall(-1, -34, PAINT[2], 3) : '') + (g >= 3 ? stall(-38, -32, PAINT[4], 1) + stall(37, -32, PAINT[3], 2) : '')
      + stall(-26, 0, PAINT[0], 0) + stall(22, -2, PAINT[1], 2)
      + at(-4, 6, peg(3)) + (g >= 1 ? at(8, 8, peg(4)) + crate(42, 2, 11) : '')
      + (g >= 4 ? flag(-1, -68, PAINT[0], 14) : '');
  },

  sawmill(g) {
    return block(-22, -36, 58, 36, WALL) + r(-22, -14, 58, 3, TRIM) + gable(-29, -35, 72, 28)
      + windowAt(-12, -28) + windowAt(4, -28) + door(14, 14, 20)
      + (g >= 2 ? block(28, -58, 9, 22, ROCK) + smoke(32, -60) : '')
      + at(-34, -4, `<g class="spin slow">${c(0, 0, 20, DARKWOOD)}${c(0, 0, 15, 'var(--water)')}${[0, 45, 90, 135].map(a => `<g transform="rotate(${a})">${r(-22, -1.8, 44, 3.6, WOOD)}</g>`).join('')}</g>` + c(0, 0, 4, GOLD))
      + Array.from({ length: 2 + g }, (_, i) => r(30 + (i % 2) * 3, -5 - i * 5, 24, 4, i % 2 ? '#d9ad76' : '#c4935a')).join('')
      + (g >= 1 ? worker(14, 9, 5) : '') + (g >= 4 ? flag(7, -62, PAINT[3], 14) : '');
  },

  mason(g) {
    const arch = `<path d="M-15 0v-20a15 15 0 0 1 30 0V0h-8v-20a7 7 0 0 0-14 0V0z" fill="${ROCK}"/>`
      + [-60, -20, 20, 60].map(a => `<g transform="translate(0 -20) rotate(${a})">${line(0, -8, 0, -14, 'rgba(20,20,45,.2)', 1.2)}</g>`).join('');
    return block(-46, -30, 46, 30, WALL) + gable(-52, -29, 58, 24) + windowAt(-38, -20) + door(-22, 13, 19)
      + at(28, 0, arch) + (g >= 2 ? at(28, -34, block(-12, -9, 24, 9, '#c9cfd4')) : '')
      + Array.from({ length: 2 + g * 2 }, (_, i) => block(2 + (i % 2) * 5 - Math.floor(i / 2), -7 - Math.floor(i / 2) * 7, 7, 6.5, i % 3 ? '#b7bec4' : '#d3d8dc')).join('')
      + worker(50, 7, 2) + (g >= 3 ? worker(-50, 7, 4) : '') + (g >= 4 ? flag(-23, -52, PAINT[4], 14) : '');
  },

  keep(g) {
    return (g >= 2 ? [-46, 32].map(x => block(x, -40, 14, 40, WALL) + battlements(x - 1, -39, 16, 3)).join('') : '')
      + block(-42, -20, 84, 20, WALL) + battlements(-42, -19, 84, 8)
      + block(-20, -70, 40, 70, WALL) + block(-24, -74, 48, 8, WALL)
      + (g >= 3 ? gable(-24, -73, 48, 22) : battlements(-24, -73, 48, 5))
      + windowAt(-3.5, -60, 7, 11) + windowAt(-12, -40, 6, 9) + windowAt(6, -40, 6, 9) + door(-9, 18, 24)
      + flag(0, g >= 3 ? -94 : -76, PAINT[0], 14)
      + (g >= 1 ? r(-16, -30, 5, 12, PAINT[1]) + r(11, -30, 5, 12, PAINT[1]) : '')
      + (g >= 4 ? flag(-39, -44, PAINT[2], 14) + flag(39, -44, PAINT[2], 14) : '');
  },

  harbour(g) {
    return p('-44,-2 -39,-62 -25,-62 -20,-2', '#f7f2e8') + p('-42.6,-18 -41.4,-32 -22.6,-32 -21.4,-18', PAINT[0]) + p('-40.3,-46 -39,-60 -25,-60 -23.7,-46', PAINT[0])
      + block(-41, -74, 18, 12, GLASS) + gable(-44, -73, 24, 11) + `<circle class="glow" cx="-32" cy="-68" r="9" fill="${GOLD}"/>`
      + block(-14, -30, 34, 28, WALL) + gable(-19, -29, 44, 18) + at(0, -2, door(-4, 14, 18))
      + r(-52, -5, 104, 6, WOOD) + [-46, -20, 6, 30, 46].map(x => r(x, -2, 4, 20, DARKWOOD)).join('')
      + crate(24, -5, 11, PAINT[1]) + (g >= 1 ? crate(37, -5, 11, PAINT[5]) + crate(30, -16, 11) : '')
      + at(34, 16, `<g class="bob"><path d="M-22 -4H20L13 9H-15Z" fill="${DARKWOOD}"/>${r(-18, -4, 35, 2.5, GOLD)}${line(-2, -4, -2, -40, WOOD, 2.2)}<path d="M-14 -36h26q5 13 0 26h-26q5 -13 0 -26z" fill="#fbf6ec"/>${r(-10, -26, 21, 5, PAINT[0], 0)}</g>`)
      + (g >= 2 ? boat(-24, 20, PAINT[2], -1) : '') + (g >= 3 ? boat(-48, 16, PAINT[3], -2) : '') + (g >= 4 ? flag(3, -46, PAINT[1], 14) : '');
  },

  library(g) {
    return `<path d="M-19 -62a19 19 0 0 1 38 0z" fill="${ROOF}"/>` + line(0, -80, 0, -86, GOLD, 2.4)
      + at(0, -86, `<path d="M0 0q-7 -5 -14 -1v-9q7 -4 14 1q7 -5 14 -1v9q-7 -4 -14 1z" fill="#fffaf0" stroke="${GOLD}" stroke-width="1.6"/>`)
      + block(-46, -40, 92, 34, WALL) + r(-42, -36, 84, 30, 'rgba(20,20,45,.2)')
      + [-40, -26, -12, 5, 19, 33].map(x => block(x, -38, 7, 32, '#fffaf0') + r(x - 1.5, -40, 10, 3, GOLD)).join('')
      + at(0, -6, door(-6, 12, 22))
      + block(-50, -46, 100, 7, WALL) + gable(-50, -46, 100, 18) + c(0, -53, 4, GOLD)
      + block(-50, -6, 100, 3.5, '#e6dccb') + block(-54, -3, 108, 4, '#d6cab6')
      + (g >= 1 ? at(-30, 7, peg(4)) : '') + (g >= 2 ? at(28, 7, peg(1)) : '')
      + (g >= 3 ? flag(-46, -46, PAINT[1], 16) + flag(46, -46, PAINT[1], 16) : '') + (g >= 4 ? c(-46, -64, 3, GOLD) + c(46, -64, 3, GOLD) : '');
  },
};

export const building = (id, lvl, age) => DRAW[id](growth(lvl), age);

export function tree(s = 1, kind = 0) {
  const shape = kind === 0
    ? p('-12,-9 0,-26 12,-9', 'var(--leaf)') + p('-9.5,-20 0,-36 9.5,-20', 'var(--leaf2)')
    : c(0, -20, 11, 'var(--leaf)') + c(3, -24, 7, 'var(--leaf2)');
  return `<g transform="scale(${s})">${r(-2.2, -10, 4.4, 10, DARKWOOD)}${shape}</g>`;
}

export const grove = () => at(-24, -6, tree(1.25)) + at(22, -10, tree(1.35, 1)) + at(-2, 2, tree(1.5)) + at(34, 4, tree(1)) + at(-38, 6, tree(.9, 1));

export const emptyPlot = () =>
  `<ellipse cx="0" cy="-4" rx="46" ry="15" fill="var(--road)" opacity=".75"/>`
  + `<ellipse cx="0" cy="-4" rx="46" ry="15" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-dasharray="7 6"/>`
  + r(-2, -30, 4, 27, DARKWOOD) + block(-15, -44, 30, 20, WOOD) + line(-6, -34, 6, -34, '#fff', 3.4) + line(0, -40, 0, -28, '#fff', 3.4);

export const scaffold = i =>
  [-48, -16, 16, 48].map(x => r(x - 1.5, -74, 3, 76, WOOD)).join('')
  + [-24, -48, -72].map(y => r(-52, y, 104, 3, '#c4935a')).join('')
  + line(-47, -2, -17, -46, 'rgba(107,69,40,.65)', 1.8) + line(47, -2, 17, -46, 'rgba(107,69,40,.65)', 1.8)
  + worker(-32, -24, i) + worker(28, -48, i + 2) + worker(8, 6, i + 4);
