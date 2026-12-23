// Number puzzles are generated, so they never run out. The wording lives in js/lang.

const int = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, list) => list[Math.floor(rng() * list.length)];

// Each maker returns: wording, the numbers in it, the answer, and the spacing of the wrong answers.
const makers = {
  1: [
    r => { const a = int(r, 2, 12), b = int(r, 2, 9); return ['add', [a, b], a + b, 3]; },
    r => { const a = int(r, 9, 20), b = int(r, 2, 8); return ['subtract', [a, b], a - b, 3]; },
    r => { const a = int(r, 3, 12); return ['double', [a], a * 2, 4]; },
    r => { const a = int(r, 2, 10); return ['half', [a * 2], a, 3]; },
    r => { const a = int(r, 1, 6), s = pick(r, [2, 5, 10]); return ['next', [a * s, (a + 1) * s, (a + 2) * s], (a + 3) * s, s]; },
  ],
  2: [
    r => { const a = int(r, 3, 12), b = int(r, 3, 12); return ['multiply', [a, b], a * b, a]; },
    r => { const a = int(r, 3, 12), b = int(r, 3, 12); return ['divide', [a * b, a], b, 3]; },
    r => { const a = int(r, 25, 89), b = int(r, 14, 78); return ['add', [a, b], a + b, 10]; },
    r => { const n = pick(r, [4, 5, 10]), a = int(r, 3, 12); return ['share', [n, a * n], a, 3]; },
    r => { const w = int(r, 3, 12), h = int(r, 3, 9); return ['area', [w, h], w * h, w]; },
  ],
  3: [
    r => { const p = pick(r, [10, 20, 25, 50, 75]), n = int(r, 2, 15) * 20; return ['percent', [p, n], p * n / 100, Math.max(2, n / 20)]; },
    r => { const a = int(r, 11, 20); return ['square', [a], a * a, a]; },
    r => { const x = int(r, 3, 15), m = int(r, 2, 9), c = int(r, 2, 20); return ['solve', [m, c, m * x + c], x, 2]; },
    r => { const a = int(r, 25, 80), b = int(r, 30, 90); return ['triangle', [a, b], 180 - a - b, 10]; },
    r => { const n = int(r, 6, 20); return ['root', [n * n], n, 2]; },
  ],
  4: [
    r => { const p = pick(r, [5, 15, 35, 45, 65, 85]), n = int(r, 4, 30) * 20; return ['percent', [p, n], p * n / 100, n / 20]; },
    r => { const a = int(r, 13, 29), b = int(r, 12, 19); return ['multiply', [a, b], a * b, a]; },
    r => { const n = int(r, 7, 12); return ['power', [n], 2 ** n, 2 ** (n - 2)]; },
    r => { const n = int(r, 10, 40); return ['series', [n], n * (n + 1) / 2, n]; },
    r => { const s = pick(r, [60, 72, 84, 96, 108, 120]), m = pick(r, [10, 20, 25, 35, 40, 55]); return ['travel', [s, m], s * m / 60, 5]; },
  ],
};

export function makeNumberQuestion(level, rng = Math.random) {
  const [kind, args, answer, gap] = pick(rng, makers[level])(rng);
  const wrong = new Set();
  const offsets = [-2, -1, 1, 2, 3].sort(() => rng() - 0.5);
  for (const o of offsets) {
    const v = answer + o * gap;
    if (v > 0 && wrong.size < 3) wrong.add(v);
  }
  for (let v = answer + 4 * gap; wrong.size < 3; v += gap) wrong.add(v);
  return { cat: 'num', kind, args, opts: [answer, ...wrong] };
}
