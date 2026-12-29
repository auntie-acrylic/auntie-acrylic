// The loom: turns text, chores and bad taste into one grid of stitches, then draws every stitch.
import { MOTIFS } from './motifs.js';

export const YARN = {
  r: '#d0142c', g: '#0c8a40', w: '#fff5e1', k: '#26141f', p: '#ff3ea5', y: '#ffd21a', o: '#ff8420', b: '#2160ff', t: '#00a59f',
  u: '#7527cf', n: '#8a4a20', l: '#b2f12c', s: '#c9d3e2', d: '#eab420', D: '#a8740a', m: '#eba93f',
};
// 5x7 letters: seven rows, one base-32 digit each. 3x5 letters: five rows, one octal digit each.
const BIG = Object.fromEntries('Aehhvhhh Buhhuhhu Cehggghe Duhhhhhu Evgguggv Fvgguggg Gehgnhhe Hhhhvhhh Ie44444e J72222ic Khikokih Lggggggv Mhrllhhh Nhpljhhh Oehhhhhe Puhhuggg Qehhhlid Ruhhukih Sfgge11u Tv444444 Uhhhhhhe Vhhhhha4 Whhhllrh Xhha4ahh Yhha4444 Zv1248gv 0ehjlphe 14c4444e 2eh168gv 3u11e11u 426aiv22 5vgu11he 668guhhe 7v124888 8ehhehhe 9ehhf12c .00000cc ,0000c48 !4444404 ?eh12404 \'4480000 "aa00000 -000e000 :0cc0cc0 ;0cc0c48 /11248gg %op248j3 $4fke5u4 #aavavaa &cik8lid +044v440 (2488842 )8422248 =00v0v00 *0level0 ♥0avve40 Ñv0hpljh'.split(' ').map(g => [g[0], [...g.slice(1)].map(d => parseInt(d, 32))]));
const TINY = Object.fromEntries("A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 075557 126227 261247 361216 455711 574616 634757 771222 875757 975716 .00002 ,00024 !22202 ?71202 '22000 -00700 :02020 /11244 +02720 &25253 ♥05720 Ñ70655".split(' ').map(g => [g[0], [...g.slice(1)].map(Number)]));

export const plain = t => String(t).toUpperCase().replace(/[“”«»]/g, '"').replace(/[‘’`´]/g, "'").replace(/[–—]/g, '-').replace(/…/g, '...').replace(/Ñ/g, '\u0001')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ').replace(/[^A-Z0-9Ñ.,!?'"\-:;/%$#&+()=*♥ ]/g, ' ').replace(/\s+/g, ' ').trim();
const wrap = (t, per) => { const out = []; let l = ''; for (let w of t.split(' ')) { while (w.length > per) { if (l) out.push(l); l = ''; out.push(w.slice(0, per - 1) + '-'); w = w.slice(per - 1); } if (!l) l = w; else if (l.length + 1 + w.length <= per) l += ' ' + w; else { out.push(l); l = w; } } if (l) out.push(l); return out; };
export const rnd = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const seed = s => [...String(s)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);

const HEART = ['.pp.pp.', 'ppppppp', 'ppppppp', '.ppppp.', '..ppp..', '...p...', '.......'], FLAKE = ['y..y..y', '.y.y.y.', '..yyy..', 'yyyyyyy', '..yyy..', '.y.y.y.', 'y..y..y'];
const DEER = ['.n.n..............', '.nnn..............', '..nn..............', '..nnn........n....', 'rnnnnnnnnnnnnn....', '...nnnnnnnnnn.....', '....nnnnnnnn......', '....n.n..n.n......', '....n.n..n.n......'];
const LEOPARD = ['..kkk.....kk....', '.k.nnk...knnk...', '.kn..k...k.nk...', '..k.k.....kk..k.', '.............k.n', '......kk....k.nn', '.....k.nk...kn.k', '.....knnk....kk.', '.k....kk........', 'k.nk.......kkk..', 'kn.k......k.n.k.', '.kk........kk...'];
const mod = (a, n) => ((a % n) + n) % n;

const DAY = 864e5, WD = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], MO = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export const late = (t, now = Date.now()) => !t.done && t.due && t.due < now;
export function tab(t, now = Date.now()) {
  if (t.done) return 'DONE'; if (!t.due) return 'TBD'; if (late(t, now)) return 'LATE';
  const d = new Date(t.due), a = new Date(now), n = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
  return n === 0 ? 'NOW!' : n === 1 ? 'TMRW' : n < 7 ? WD[d.getDay()] : MO[d.getMonth()];
}

// The knitting plan. More chores, longer sweater.
export function makePlan({ wide, tasks = [], text = '', now = Date.now() }) {
  const bw = wide ? 43 : 35, C = wide ? 151 : 71, cx = C >> 1, per = wide ? 4 : 3, nr = Math.max(1, Math.ceil(tasks.length / per)), T0 = 25, P0 = 75, Q0 = P0 + nr * 23, R = Q0 + 20;
  const cells = new Array(R * C).fill(' '), patches = [], put = (r, c, v) => { if (r >= 0 && r < R && c >= 0 && c < C && cells[r * C + c] !== ' ') cells[r * C + c] = v; };
  const outer = r => r < 8 ? 15 + r * .3 : r < 23 ? 17 + 42 * Math.sin((r - 8) / 15 * Math.PI / 2) : 0;
  const body = (r, x) => {
    if (r < 8 || r >= R - 8) return mod(x, 3) ? 'd' : 'D';
    if (r < 23) { const z = mod(x + 4, 8), k = r - 10; if (k >= 0 && k < 4 && (z === k || z === 7 - k)) return 'l'; const m = mod(x + 3, 18), y = r - 15; if (y >= 0 && y < 7) { const v = m < 7 ? HEART[y][m] : m >= 9 && m < 16 ? FLAKE[y][m - 9] : '.'; if (v !== '.') return v; } return 'g'; }
    if (r < T0) return mod(x + r, 2) ? 'w' : 'k';
    if (r < T0 + 47) return Math.abs(x) === bw - 1 && r % 2 ? 'w' : 'r';
    if (r < P0 - 1) return mod(x + r, 2) ? 'w' : 'k';
    if (r < Q0) { const ax = mod(x, 20) - 10, ay = mod(r - P0, 22) - 11; return mod(x + r - P0, 20) === 10 || mod(x - r + P0, 20) === 10 ? 'y' : Math.abs(ax) / 10 + Math.abs(ay) / 11 < 1 ? 'u' : 'o'; }
    if (r < Q0 + 1 || r === R - 9) return 'w';
    const v = (DEER[r - Q0 - 1] || '')[mod(x, 18)]; return v && v !== '.' ? v : 't';
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const x = c - cx, a = Math.abs(x), i = r * C + c;
    if (r < 23) { if (a > outer(r)) continue; if (a <= bw) { cells[i] = r > 14 && a === bw && wide ? 'k' : body(r, x); continue; } } else if (a <= bw) { cells[i] = r < 58 && a === bw && wide ? 'k' : body(r, x); continue; }
    if (!wide || r < 12 || r > 97) continue;
    const s0 = 46 + (r - 12) * .215, hw = r > 89 ? 8 : 11 - (r - 12) * .018, d = a - s0; if (r >= 23 && Math.abs(d) > hw) continue; if (r < 23 && a > outer(r)) continue;
    cells[i] = r > 89 ? (mod(x, 3) ? 'p' : 'u') : x < 0 ? (mod(c + r, 10) < 5 ? 'r' : 'w') : (LEOPARD[mod(r, 12)][mod(c + (r / 12 | 0) * 5, 16)].replace('.', 'm'));
  }
  // the message on the chest
  let t = plain(text), font = BIG, w = 6, h = 8, lines = wrap(t, Math.floor((bw * 2 - 3) / 6));
  if (lines.length > 5) { font = TINY; w = 4; h = 6; lines = wrap(t, Math.floor((bw * 2 - 4) / 4)); if (lines.length > 7) { lines = lines.slice(0, 7); lines[6] = lines[6].slice(0, -3) + '...'; } }
  const top = T0 + 6 + Math.floor((41 - (lines.length * h - 1)) / 2), hi = font === BIG ? 7 : 5, wi = w - 1;
  lines.forEach((l, i) => { const x0 = cx - Math.floor((l.length * w - 1) / 2); [...l].forEach((ch, j) => { const g = font[ch] || []; for (let r = 0; r < hi; r++) for (let b = 0; b < wi; b++) if (g[r] >> (wi - 1 - b) & 1) put(top + i * h + r, x0 + j * w + b, 'w'); }); });
  // one patch per chore
  const FR = ['p', 'l', 'y', 't', 'o'], BG = ['t', 'u', 'b', 'g', 'p', 'l', 'k'];
  tasks.forEach((k, i) => {
    const row = i / per | 0, n = Math.min(per, tasks.length - row * per), c0 = cx - ((n * 17 + (n - 1) * 4) >> 1) + (i % per) * 21, r0 = P0 + row * 23, chart = k.pixels || MOTIFS[k.motif] || MOTIFS.star, used = chart.join(''), q = rnd(seed(k.id));
    const bg = BG.map((_, j) => BG[(j + i * 2) % 7]).find(v => !used.includes(v)) || 't', fr = FR[i % 5] === bg ? 'y' : FR[i % 5], L = late(k, now), hole = L ? Math.min(.34, .09 + (now - k.due) / DAY * .02) : 0, label = tab(k, now), lx = c0 + ((17 - (label.length * 4 - 1)) >> 1);
    for (let r = 0; r < 21; r++) for (let c = 0; c < 17; c++) {
      const e = !r || !c || r === 20 || c === 16, m = !e && r > 0 && r < 14 && c > 1 && c < 15 ? chart[r - 1]?.[c - 2] : '.'; let v = e ? fr : m && m !== '.' ? m : r > 13 ? (k.done ? 'g' : L ? 'r' : 'k') : bg;
      const li = Math.floor((c0 + c - lx) / 4), lb = mod(c0 + c - lx, 4); if (r > 13 && r < 19 && li >= 0 && li < label.length && lb < 3 && (TINY[label[li]]?.[r - 14] >> (2 - lb) & 1)) v = 'w';
      if (hole && r < 14 && q() < hole) v = 'x'; put(r0 + r, c0 + c, v);
    }
    patches.push({ id: k.id, c: c0, r: r0, late: !!L, done: !!k.done });
  });
  return { C, R, cells, cx, bw, wide, patches, T0, P0, Q0 };
}

const mix = (hex, to, a) => { const n = parseInt(hex.slice(1), 16), m = parseInt(to.slice(1), 16), f = s => Math.round((n >> s & 255) * (1 - a) + (m >> s & 255) * a); return `rgb(${f(16)},${f(8)},${f(0)})`; };
export class Loom {
  constructor(cv) { this.cv = cv; this.x = cv.getContext('2d'); }
  fit(plan, cw) {
    const d = this.d = Math.min(window.devicePixelRatio || 1, 2), new_ = this.cw !== cw || !this.sp; this.cw = cw; this.ch = cw * .88; this.plan = plan; if (new_) this.sp = {};
    this.cv.width = Math.ceil(plan.C * cw * d); this.cv.height = Math.ceil(plan.R * this.ch * d); this.cv.style.width = plan.C * cw + 'px'; this.cv.style.height = plan.R * this.ch + 'px'; this.rows(0, plan.R);
  }
  // one stitch: a dark gap, then two leaning loops that make a V
  stitch(k, lv) {
    const id = k + lv; if (this.sp[id]) return this.sp[id];
    const { cw, ch, d } = this, c = document.createElement('canvas'); c.width = Math.ceil(cw * d) + 1; c.height = Math.ceil(ch * 1.7 * d) + 1; const x = c.getContext('2d'); x.scale(d, d);
    const base = mix(k === 'x' ? '#1a0a14' : YARN[k] || '#f0f', '#12040c', lv * .17); x.fillStyle = mix(YARN[k] || '#1a0a14', '#12040c', k === 'x' ? .75 : .5 + lv * .1); x.fillRect(0, ch * .3, cw + 1, ch + 1);
    if (k === 'x') { x.strokeStyle = '#ffffff55'; x.lineWidth = Math.max(.6, cw * .1); x.beginPath(); x.moveTo(0, ch * .8); x.quadraticCurveTo(cw / 2, ch * 1.05, cw, ch * .8); x.stroke(); }
    else for (const s of [-1, 1]) {
      x.save(); x.translate(cw / 2 + s * cw * .235, ch * .84); x.rotate(-s * .34); const e = (a, b, w, h, f) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, w, h, 0, 0, 7); x.fill(); };
      e(0, 0, cw * .27, ch * .76, mix(k in YARN ? YARN[k] : '#000000', '#12040c', .28 + lv * .16)); e(-cw * .025, -ch * .03, cw * .215, ch * .68, base); e(-cw * .07, -ch * .16, cw * .075, ch * .38, mix(YARN[k], '#ffffff', lv ? .16 : .38)); x.restore();
    }
    return this.sp[id] = c;
  }
  shade(r, c) { const { cx, bw, wide } = this.plan, a = Math.abs(c - cx); if (a <= bw) { const e = a / bw; return wide ? (e > .93 ? 2 : e > .8 ? 1 : 0) : (e > .95 ? 1 : 0); } const s = 46 + (r - 12) * .215, k = c > cx ? a - s : s - a; return k > 6 ? 2 : k > 2 ? 1 : 0; }
  rows(a, b) {
    const { x, cw, ch, d, plan: { C, R, cells } } = this; a = Math.max(0, a - 1); b = Math.min(R, b + 1); x.setTransform(1, 0, 0, 1, 0, 0); x.save(); x.beginPath(); const y0 = Math.floor(a * ch * d), y1 = Math.ceil(b * ch * d); x.rect(0, y0, this.cv.width, y1 - y0); x.clip(); x.clearRect(0, y0, this.cv.width, y1 - y0);
    for (let r = Math.max(0, a - 1); r < Math.min(R, b + 1); r++) for (let c = 0; c < C; c++) { const k = cells[r * C + c]; if (k !== ' ') x.drawImage(this.stitch(k, this.shade(r, c)), Math.round(c * cw * d), Math.round((r - .3) * ch * d)); }
    x.restore();
  }
}
