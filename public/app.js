import { Loom, makePlan, late, rnd } from './knit.js';

const $ = i => document.getElementById(i), esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), tz = Intl.DateTimeFormat().resolvedOptions().timeZone, calm = matchMedia('(prefers-reduced-motion: reduce)');
const loom = new Loom($('knit')), cat = $('cat'), COLORS = ['#ff1c4d', '#ffd21a', '#19d3ff', '#7dff3a', '#ff7a1a', '#ff5ce1'];
let S = null, job = 0, look = null, thinking = false, steered = false; for (const e of ['wheel', 'touchmove']) addEventListener(e, () => { steered = true; }, { passive: true });

/* ---------- set dressing ---------- */
{
  const q = rnd(4), beam = (x1, y1, x2, y2, c) => [[14, .1], [6, .28], [2.2, 1]].map(([w, o]) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`).join('');
  let b = ''; for (let i = 0; i < 9; i++) b += beam(1720, -60 + i * 6, -60, 120 + i * i * 13 + i * 40, COLORS[i % 6]) + beam(-120, 1060 - i * 5, 1660, 930 - i * i * 11 - i * 44, COLORS[(i + 3) % 6]); $('beams').innerHTML = b;
  $('star').setAttribute('d', 'M' + Array.from({ length: 36 }, (_, i) => { const a = i / 18 * Math.PI, r = i % 2 ? 58 : 76; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L') + 'Z');
  $('pom').innerHTML = pom(26, '#fff5e1', '#d9c7a6', q);
}
function pom(r, a, b, q) { let d = ['', '']; for (let i = 0; i < 90; i++) { const t = q() * 6.283, k = r * (.72 + q() * .34); d[i % 2] += `M${(Math.cos(t) * r * .2).toFixed(1)} ${(Math.sin(t) * r * .2).toFixed(1)}L${(Math.cos(t) * k).toFixed(1)} ${(Math.sin(t) * k).toFixed(1)}`; } return `<circle r="${r * .72}" fill="${b}"/><path d="${d[0]}" stroke="${b}" stroke-width="${r * .12}" stroke-linecap="round"/><path d="${d[1]}" stroke="${a}" stroke-width="${r * .12}" stroke-linecap="round"/>`; }
function tinsel(x0, x1, y, amp, n, len, q) { const d = ['', '', '']; for (let i = 0; i < n; i++) { const u = q(), x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * Math.PI) * amp + (q() - .5) * 1.6, t = q() * 6.283; d[i % 3] += `M${x.toFixed(1)} ${yy.toFixed(1)}l${(Math.cos(t) * len).toFixed(1)} ${(Math.sin(t) * len).toFixed(1)}`; } return ['#a8740a', '#ffe27a', '#fffbe0'].map((c, i) => `<path d="${d[i]}" stroke="${c}" stroke-width=".34"/>`).join(''); }

// Everything sewn, glued or stapled to the wool. Units are stitches.
function dress(p) {
  const q = rnd(7), o = $('over'), k = .88, { C, R, cx, bw, wide } = p, H = R * k; o.setAttribute('viewBox', `0 0 ${C} ${H}`);
  const e = wide ? 50 : 35, g = wide ? `M${cx - e} 14Q${cx - 34} 27 ${cx - 17} 17.500Q${cx} 29 ${cx + 17} 17.500Q${cx + 34} 27 ${cx + e} 14` : `M0 15Q9 26 19 17Q35.500 29 52 17Q62 26 71 15`;
  const paw = s => `<g transform="translate(${cx + s * 64} ${(98 * k).toFixed(1)}) scale(${s} 1)"><path d="M-7.500 -.5H7.500Q10 6 7 9.500 0 13-7 9.500-10 6-7.500-.5Z" fill="${s < 0 ? '#f2922e' : '#d9741a'}"/><path d="M-3 10.500V6.500M1 11V6.800M5 10.500V6.500" stroke="#8a3c08" stroke-width="1" stroke-linecap="round"/></g>`;
  o.innerHTML = (wide ? paw(-1) + paw(1) : '') + tinsel(cx - 17, cx + 17, 6.500, 2.200, 260, 2.300, q) + (wide ? tinsel(cx - 56, cx - 36, 11, -3, 150, 2.600, q) + tinsel(cx + 36, cx + 56, 11, -3, 150, 2.600, q) : '')
    + `<circle cx="${cx}" cy="11" r="2.700" fill="#eab420"/><path d="M${cx - 2.700} 11h5.400M${cx} 11v2.700" stroke="#6b4300" stroke-width=".6"/><circle cx="${cx - .9}" cy="9.900" r=".7" fill="#fff6c8"/>`
    + `<path id="wire" d="${g}" fill="none" stroke="#0b3b1c" stroke-width=".7"/><g id="leds"></g>`
    + p.patches.filter(t => t.late).map(t => `<path class="thread" d="M${t.c + 14} ${(t.r + 20.500) * k}q3 3 0 6t0 6 1 6" fill="none" stroke="#ff3ea5" stroke-width=".8" stroke-linecap="round"/>`).join('')
    + Array.from({ length: wide ? 6 : 5 }, (_, i, n = wide ? 6 : 5) => `<g transform="translate(${(cx - bw + 3 + i * (bw * 2 - 6) / (n - 1)).toFixed(1)} ${(H - .5).toFixed(1)})">${pom(4.400, ['#b2f12c', '#ff3ea5', '#ffd21a', '#19d3ff', '#ff8420', '#fff'][i], ['#5d8a08', '#8f1259', '#a8740a', '#0b5f8a', '#a1480a', '#999'][i], q)}</g>`).join('')
    + `<g id="deer">${Array.from({ length: 9 }, (_, i) => cx + (i - 4) * 18 + 2.500).filter(x => x > cx - bw + 2 && x < cx + bw - 2).map(x => `<circle cx="${x}" cy="${((p.Q0 + 4.200) * k).toFixed(1)}" r="1.250" fill="#fff" stroke="#26141f" stroke-width=".28"/><circle class="bead" data-x="${x}" data-y="${((p.Q0 + 4.200) * k).toFixed(1)}" r=".62" cx="${x}" cy="${((p.Q0 + 4.200) * k).toFixed(1)}" fill="#26141f"/>`).join('')}</g>`
    + `<g id="nd" opacity="0"><g class="click"><path d="M0 0 34 30" stroke="#12062e55" stroke-width="2.600" transform="translate(.8 1.400)"/><path d="M0 0 34 30" stroke="#19d3ff" stroke-width="1.700" stroke-linecap="round"/><path d="M1 .3 33 28.500" stroke="#d8faff" stroke-width=".45"/><circle cx="34.500" cy="30.500" r="2.300" fill="#0b8fb8"/></g><g class="click" style="animation-direction:alternate-reverse"><path d="M0 0-34 30" stroke="#ff3ea5" stroke-width="1.700" stroke-linecap="round"/><path d="M-1 .3-33 28.500" stroke="#ffd3ea" stroke-width=".45"/><circle cx="-34.500" cy="30.500" r="2.300" fill="#b3136a"/></g></g>`;
  const w = $('wire'), n = wide ? 17 : 11, len = w.getTotalLength(); $('leds').innerHTML = Array.from({ length: n }, (_, i) => { const a = w.getPointAtLength(len * (i + .5) / n); return `<g class="led" style="--i:${i};--k:${COLORS[i % 6]}" transform="translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})"><circle class="glow" cy="2.400" r="4.200"/><rect x="-.8" y="-.5" width="1.600" height="1.700" fill="#0b3b1c"/><ellipse class="bulb" cy="2.700" rx="1.350" ry="1.950"/><ellipse cx="-.4" cy="2.100" rx=".35" ry=".7" fill="#ffffffcc"/></g>`; }).join('');
  $('patches').innerHTML = p.patches.map(t => { const c = S.tasks.find(x => x.id === t.id); return `<button class="patch" data-id="${esc(t.id)}" aria-label="${esc(c.title)}, ${esc(dueText(c))}" style="left:${t.c * loom.cw}px;top:${t.r * loom.ch}px;width:${17 * loom.cw}px;height:${21 * loom.ch}px"></button>`; }).join('');
  $('knit').setAttribute('aria-label', `An ugly sweater. On the chest: ${S.text}`);
}
const dueText = t => t.done ? 'done' : !t.due ? 'no date' : (late(t) ? 'late since ' : 'due ') + new Date(t.due).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

/* ---------- knitting ---------- */
const metrics = () => { const vw = document.documentElement.clientWidth, wide = vw >= 780; return { wide, cw: wide ? Math.max(4.500, Math.min((vw - 70) / 151, (innerHeight - 214) / 119, 9.500)) : vw / 71 }; };
const plan = wide => makePlan({ wide, tasks: S.tasks, text: S.text });
function still() { job++; const m = metrics(); $('stage').style.setProperty('--cw', m.cw + 'px'); loom.fit(plan(m.wide), m.cw); dress(loom.plan); }
function castOn() { const m = metrics(), p = plan(m.wide); loom.plan = { ...p, cells: p.cells.map(() => ' ') }; loom.cw = m.cw; $('stage').style.setProperty('--cw', m.cw + 'px'); $('over').classList.add('bare'); return Promise.resolve(weave()).then(() => $('over').classList.remove('bare')); }
function weave() {
  const m = metrics(), next = plan(m.wide), old = loom.plan; if (!old || old.C !== next.C || Math.abs(loom.cw - m.cw) > .01 || calm.matches) return still();
  const id = ++job, { C, R } = next, work = next.cells.slice(), path = [];
  for (let r = 0, flip = 0; r < R; r++) { let diff = false; for (let c = 0; c < C; c++) { const i = r * C + c, o = r < old.R ? old.cells[i] : ' '; if (o !== next.cells[i]) diff = true; work[i] = o; } if (diff) { for (let j = 0; j < C; j++) { const c = flip ? C - 1 - j : j, i = r * C + c; if (next.cells[i] !== ' ' || work[i] !== ' ') path.push(i); } flip ^= 1; } }
  loom.fit({ ...next, cells: work }, m.cw); dress(next); if (!path.length) return;
  const nd = $('nd'), T = Math.min(3400, Math.max(900, path.length / 3)), t0 = performance.now(); let at = 0, row = -1; nd.style.opacity = 1; steered = false;
  return new Promise(done => { const step = t => {
    if (id !== job) return done(); const to = Math.min(path.length, Math.ceil((t - t0) / T * path.length)); let a = R, b = 0;
    for (; at < to; at++) { const i = path[at], r = i / C | 0; work[i] = next.cells[i]; if (r < a) a = r; if (r > b) b = r; }
    if (b >= a) loom.rows(a, b + 1); const i = path[Math.max(0, at - 1)], r = i / C | 0, c = i % C; if (r !== row) { row = r; tick(); } nd.setAttribute('transform', `translate(${c} ${(r * .88).toFixed(1)})`); look = { c, r }; if (!steered) { const y = $('knit').getBoundingClientRect().top + r * loom.ch, hi = innerHeight - 270, lo = 60; if (y > hi) scrollBy(0, (y - hi) * .16); else if (y < lo) scrollBy(0, (y - lo) * .16); }
    if (at < path.length) requestAnimationFrame(step); else { loom.plan = next; look = null; nd.style.opacity = 0; if (scrollY > 40) setTimeout(() => { if (id === job && !steered) scrollTo({ top: 0, behavior: 'smooth' }); }, 1700); done(); }
  }; requestAnimationFrame(step); });
}
const mood = (m, ms) => { cat.dataset.mood = m; if (ms) setTimeout(() => { if (cat.dataset.mood === m) cat.dataset.mood = S.tasks.some(t => late(t)) ? 'judge' : 'calm'; }, ms); };
function show(next) { S = next; document.body.dataset.lights = S.lights; $('say').innerHTML = `<span>Auntie:</span> ${esc(S.text)}`; $('n-closet').textContent = S.closet.length ? `(${S.closet.length})` : ''; }
async function api(p, body) { const r = await fetch('/api/' + p + (body ? '' : '?tz=' + encodeURIComponent(tz)), body && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, tz }) }), j = await r.json(); if (!r.ok) throw new Error(j.error || 'I dropped a stitch.'); return j; }
const HUMS = ['counting stitches...', 'asking Kevin to hold still...', 'this yarn has opinions...', 'one more row, dear...', 'untangling your priorities...'], WAKING = ['just waking up, dear. Give me half a minute...', 'where are my glasses...', 'they were on my head...', 'putting the kettle on...', 'now, what did you say...'];
function hum() { let i = 0; const L = S?.brain === 'awake' ? HUMS : WAKING, say = () => { $('say').innerHTML = `<span>Auntie:</span> ${L[Math.min(i++, L.length - 1)]}`; }; say(); return setInterval(say, L === HUMS ? 2600 : 5200); }
async function tell(p, body) {
  if (thinking) return; thinking = true; active = Date.now(); hidePop(); $('go').disabled = true; mood('think'); document.body.dataset.lights = 'chase'; $('say').classList.remove('err'); const humming = hum();
  const nd = $('nd'); if (nd && !calm.matches) { nd.setAttribute('transform', `translate(${loom.plan.cx} ${(loom.plan.T0 + 38) * .88})`); nd.style.opacity = 1; }
  try { const n = await api(p, body); clearInterval(humming); show(n); await weave(); mood(S.lights === 'party' ? 'party' : 'judge', 2600); return true; }
  catch (e) { clearInterval(humming); document.body.dataset.lights = 'red'; $('say').innerHTML = `<span>Auntie:</span> ${esc(e.message)}`; $('say').classList.add('err'); if (nd) nd.style.opacity = 0; mood('judge', 2000); return false; }
  finally { clearInterval(humming); thinking = false; $('go').disabled = false; }
}

/* ---------- talking, poking, hanging ---------- */
$('ask').addEventListener('submit', async e => { e.preventDefault(); const t = $('q').value.trim(); if (!t || thinking) return; $('q').value = ''; if (!await tell('say', { text: t })) $('q').value = t; });
let roll = 0; $('q').addEventListener('input', () => { $('ball').style.transform = `rotate(${roll += 23}deg)`; });
const IDEAS = ['Remind me to pay rent Friday', 'Wash the car on the next dry day', "What's next?", 'Knit the issues from superfly/flyctl', "I called the dentist, it's done", 'Party lights!', 'Forget about the gifts', 'Cast off this sweater'];
function ideas() { $('try').innerHTML = IDEAS.slice(0, 3).map(t => `<button type="button">${esc(t)}</button>`).join(''); }
$('try').addEventListener('click', e => { const b = e.target.closest('button'), t = b?.textContent; if (!b || thinking) return; IDEAS.push(...IDEAS.splice(IDEAS.indexOf(t), 1)); $('q').value = t; $('ask').requestSubmit(); ideas(); });
const hidePop = () => document.querySelector('.pop')?.remove();
$('patches').addEventListener('click', e => {
  const b = e.target.closest('.patch'); if (!b) return; const had = document.querySelector('.pop')?.dataset.id; hidePop(); if (had === b.dataset.id) return; const t = S.tasks.find(x => x.id === b.dataset.id), d = document.createElement('div'); d.className = 'pop'; d.dataset.id = t.id;
  d.innerHTML = `<b>${esc(t.title)}</b><p>${esc(dueText(t))}</p><div><button data-do="done">${t.done ? 'Not done' : 'Done'}</button><button data-do="rip">Rip it out</button></div>`;
  const w = $('wool').offsetWidth, x = Math.max(12, Math.min(w - 248, b.offsetLeft + b.offsetWidth / 2 - 118)); d.style.left = x + 'px'; d.style.top = b.offsetTop - 132 + 'px'; $('patches').append(d); d.querySelector('button').focus();
  d.addEventListener('click', v => { const k = v.target.dataset.do; if (k) tell('toggle', { id: t.id, rip: k === 'rip' }); }); d.addEventListener('keydown', v => { if (v.key === 'Escape') { hidePop(); b.focus(); } });
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.pop,.patch')) hidePop(); });
document.querySelectorAll('dialog').forEach(d => { d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x')) d.close(); }); });
$('b-off').addEventListener('click', () => { $('off-name').value = ''; $('d-off').showModal(); });
$('f-off').addEventListener('submit', async e => { e.preventDefault(); const name = $('off-name').value.trim() || $('off-name').placeholder; $('d-off').close(); if (await tell('castoff', { name })) closet(); });
$('b-closet').addEventListener('click', closet);
function closet() {
  $('c-note').textContent = S.closet.length ? 'Every finished sweater stays on this Sprite. You cannot return them.' : 'Empty. Cast off a sweater and it will hang here forever.'; const rail = $('rail'); rail.innerHTML = '';
  for (const c of S.closet) {
    const f = document.createElement('figure'), cv = document.createElement('canvas'), n = c.tasks.filter(t => t.done).length; f.innerHTML = `<svg viewBox="0 0 90 44" width="90" aria-hidden="true"><path d="M45 22V14a7 7 0 1 0-7-7M45 20 6 42H84Z" fill="none" stroke="#6b4300" stroke-width="4" stroke-linejoin="round"/></svg>`; f.append(cv);
    new Loom(cv).fit(makePlan({ wide: true, tasks: c.tasks, text: c.text, now: c.at }), 1.500); cv.style.marginTop = '-14px';
    f.insertAdjacentHTML('beforeend', `<b>${esc(c.name)}</b><span>No. ${c.no}. ${n} of ${c.tasks.length} chores done.</span><br><button>Save picture</button>`); rail.append(f);
    f.querySelector('button').addEventListener('click', () => { const big = document.createElement('canvas'); new Loom(big).fit(makePlan({ wide: true, tasks: c.tasks, text: c.text, now: c.at }), 7); big.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `ugly-sweater-${c.no}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); }); });
  }
  if (!$('d-closet').open) $('d-closet').showModal();
}
$('b-care').addEventListener('click', async () => {
  $('facts').innerHTML = '<dt>Reading the label...</dt>'; $('d-care').showModal(); const l = await api('label').catch(() => ({})), row = (a, b) => `<dt>${a}</dt><dd>${esc(b)}</dd>`;
  $('facts').innerHTML = row('Brain', `${l.model || 'Unknown'}, running on this very Sprite. No API key, no meter. ${{ awake: 'Awake.', waking: 'Waking up.', asleep: 'Asleep, so the backup needles are on.' }[l.brain] || ''}`)
    + `<dt>Her last pattern</dt><dd>${S.pattern.length ? `<pre>${esc(S.pattern.join('\n'))}</pre>` : S.via === 'backup' ? 'None yet. Say something to her.' : 'Just a few stitches by hand.'}</dd>`
    + `<dt>Window</dt><dd>${l.window ? `${esc(l.window.temp)} and ${esc(l.window.sky)} in ${esc(l.window.city)}, the main city of your time zone. She looks out through a Sprites connector. <a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>` : 'Curtains closed.'}</dd>` + row('Sweaters cast on', l.sweaters ?? '?')
    + row('Closet backup', l.checkpoint ? `Sprite checkpoint, ${new Date(l.checkpoint.at).toLocaleString('en-US')}` : 'None yet. Cast off a sweater to make one.') + '<dt>Pattern</dt><dd><a href="/source">Read the code</a></dd>';
});

/* ---------- keep her up while someone is really here, let her nap when they leave ---------- */
let active = Date.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { active = Date.now(); }, { passive: true });
setInterval(() => { if (!thinking && !document.hidden && Date.now() - active < 15e4) api('label').then(l => { if (S) S.brain = l.brain; }).catch(() => {}); }, 9000);

/* ---------- googly eyes ---------- */
let mx = innerWidth / 2, my = innerHeight; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; eyes(); }, { passive: true });
function eyes() {
  let x = mx, y = my; if (look) { const b = $('knit').getBoundingClientRect(); x = b.left + look.c * loom.cw; y = b.top + look.r * loom.ch; }
  const b = cat.getBoundingClientRect(), k = b.width / 400; cat.querySelectorAll('.pupil').forEach(p => { const dx = x - (b.left + p.dataset.x * k), dy = y - (b.top + (+p.dataset.y + 62) * k), d = Math.hypot(dx, dy) || 1, m = Math.min(17, d / 14); p.setAttribute('transform', `translate(${(dx / d * m).toFixed(1)} ${(dy / d * m).toFixed(1)})`); });
  const o = $('over').getBoundingClientRect(), u = o.width / (loom.plan?.C || 1); document.querySelectorAll('.bead').forEach(p => { const dx = x - (o.left + p.dataset.x * u), dy = y - (o.top + p.dataset.y * u), d = Math.hypot(dx, dy) || 1; p.setAttribute('transform', `translate(${(dx / d * .58).toFixed(2)} ${(dy / d * .58).toFixed(2)})`); });
}
setInterval(() => look && eyes(), 60);

/* ---------- jingle: three tunes nobody can sue over ---------- */
const TUNES = ['e2e2e4e2e2e4e2g2c3d1e8f2f2f3f1f2e2e2e1e1e2d2d2e2d4g4e2e2e4e2e2e4e2g2c3d1e8f2f2f3f1f2e2e2e1e1g2g2f2d2c8', 'g3f1e2d2c2d2e2c2d1e1f1d1e3d1c2B2c4g3f1e2d2c2d2e2c2d1e1f1d1e3d1c2B2c4', 'G2c2c1d1c1B1A2A2A2d2d1e1d1c1B2G2G2e2e1f1e1d1c2A2G1G1A2d2B2c6'], HZ = { G: 392, A: 440, B: 493.880, c: 523.250, d: 587.330, e: 659.250, f: 698.460, g: 783.990 };
let ac = null, playing = false, timer = 0, song = 0;
const beep = (f, t, d, type, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); };
function play() { if (!playing) return; let t = ac.currentTime + .06, n = 0; const u = .17; for (const [, a, k] of TUNES[song++ % 3].matchAll(/([a-gA-G])(\d)/g)) { const d = k * u; beep(HZ[a], t, d * .95, 'square', .035); beep(HZ[a] * 1.006, t, d * .9, 'square', .022); if (n % 2 === 0) beep(HZ[a] / 4, t, d, 'triangle', .1); beep(6200 + n % 2 * 900, t, .05, 'triangle', .02); t += d; n++; } timer = setTimeout(play, (t - ac.currentTime) * 1000 + 300); }
function tick() { if (ac && playing) beep(2400 + Math.random() * 500, ac.currentTime, .025, 'square', .012); }
$('b-jingle').addEventListener('click', () => { playing = !playing; $('b-jingle').setAttribute('aria-pressed', playing); clearTimeout(timer); if (playing) { ac = new (window.AudioContext || window.webkitAudioContext)(); play(); } else { ac?.close(); ac = null; } });

/* ---------- cast on ---------- */
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => S && still(), 160); });
try { show(await api('sweater')); ideas(); mood('think'); await document.fonts?.ready; await castOn(); mood('judge'); eyes(); } catch (e) { $('say').textContent = e.message; }
