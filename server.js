// Auntie Acrylic: a personal agent that knits your to-do list into one very ugly sweater.
// Lives on a Fly.io Sprite: the disk keeps every sweater, the model runs next to it, and both nap when nobody is looking.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { createGunzip } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { think, act, PRIMER } from './brain.js';
import { wake, prime, stretch, status, MODEL } from './needles.js';
import { outside } from './weather.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = process.env.DATA || path.join(HERE, 'data'), PORT = +process.env.PORT || 8080, DAY = 864e5, NO_MODEL = !!process.env.NO_MODEL;
fs.mkdirSync(DATA, { recursive: true });
const load = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); } catch { return d; } };
const save = (f, o) => { const p = path.join(DATA, f); fs.writeFileSync(p + '.tmp', JSON.stringify(o)); fs.renameSync(p + '.tmp', p); };
const meta = load('meta.json', { sweaters: 0, chores: 0, checkpoint: null });
prime(PRIMER);

const blank = () => { meta.sweaters++; save('meta.json', meta); return { no: meta.sweaters, tasks: [], lights: 'twinkle', text: 'FRESH YARN. TELL ME WHAT YOU ARE AVOIDING.', via: 'backup', pattern: [] }; };
async function first(tz) { // a new visitor gets a sweater that is already in trouble, and a word about the weather
  const o = await outside(tz), hello = o ? `${/rain|drizzle|snow|storms|fog/.test(o.sky) ? o.sky : o.temp} in ${o.city}${o.celsius > 26 ? '? You are still wearing it' : ' and no scarf'}. What else are you avoiding?` : 'I started without you, dear. What else are you avoiding?';
  const S = { ...blank(), at: Date.now(), facts: [], said: [], closet: [], text: hello.toUpperCase() };
  act.knit(S, { title: 'Call the dentist', due: Date.now() - 3 * DAY, motif: 'tooth' }); act.knit(S, { title: 'Wrap the gifts', due: Date.now() + 2 * DAY, motif: 'gift' }); act.done(S, act.knit(S, { title: 'Buy more tinsel', motif: 'tree' }));
  S.sample = true; return S;
}
const show = S => ({ no: S.no, text: S.text, lights: S.lights, tasks: S.tasks, closet: S.closet, via: S.via, pattern: S.pattern || [], sample: !!S.sample, brain: NO_MODEL ? 'asleep' : status() });

// A finished sweater goes in the closet, and the Sprite takes a checkpoint of the whole closet.
let lastCheckpoint = 0;
function hangUp(S) {
  const name = S.castOff; delete S.castOff; S.closet.unshift({ name, no: S.no, at: Date.now(), text: S.text, tasks: S.tasks }); S.closet = S.closet.slice(0, 12);
  const next = blank(); Object.assign(S, next); delete S.sample;
  if (Date.now() - lastCheckpoint > 6e5) { lastCheckpoint = Date.now(); execFile('sprite-env', ['checkpoint', 'create', '--comment', `Sweater ${S.closet[0].no} hung up`], { timeout: 6e4 }, (e, out) => { if (e) return console.error('checkpoint:', e.message.slice(0, 200)); meta.checkpoint = { at: Date.now(), id: /"id"\s*:\s*"([\w.:-]+)"/.exec(out)?.[1] || null }; save('meta.json', meta); }); }
}

// Nobody around? Suspend the whole Sprite with her in it. She wakes mid-thought on the next visit, model and all.
// (touch /tmp/stay-up while you work on her.)
let last = Date.now(), tick = Date.now(), open = 0, napped = false;
const clock = () => { const now = Date.now(); if (process.env.NAP && now - tick > 9000) { napped = true; last = now; } tick = now; return now; };
if (process.env.NAP) setInterval(() => { const now = clock(); if (!open && now - last > +process.env.NAP * 1000 && status() !== 'waking' && !fs.existsSync('/tmp/stay-up')) { last = now + 5000; console.log('nap time'); execFile('sprite-env', ['suspend'], e => e && console.error('no nap:', e.message.slice(0, 200))); } }, 3000);

const hits = new Map(), allow = (ip, n, ms) => { const t = Date.now(), a = (hits.get(ip) || []).filter(x => t - x < ms); a.push(t); hits.set(ip, a); if (hits.size > 5000) hits.clear(); return a.length <= n; };
let today = '', calls = 0; const budget = () => { const d = new Date().toDateString(); if (d !== today) { today = d; calls = 0; } return ++calls <= (+process.env.DAILY || 1500); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' }, FILES = ['README.md', 'server.js', 'brain.js', 'needles.js', 'weather.js', 'github.js', 'setup.sh', 'public/index.html', 'public/app.js', 'public/knit.js', 'public/motifs.js', 'package.json'];
const send = (res, code, body, type = 'application/json', more = {}) => { res.writeHead(code, { 'content-type': /^(text|application)/.test(type) ? type + '; charset=utf-8' : type, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', ...more }); res.end(type === 'application/json' ? JSON.stringify(body) : body); };
const read = req => new Promise((ok, no) => { let b = ''; req.on('data', d => { b += d; if (b.length > 4000) { no(new Error('too long')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { no(e); } }); });
const host = req => String(req.headers['x-forwarded-host'] || req.headers.host).replace(/[^\w.:-]/g, '');
const zone = z => { try { new Intl.DateTimeFormat('en-US', { timeZone: z }); return z || 'UTC'; } catch { return 'UTC'; } };
const busy = new Set();

// Clone her from herself: git clone https://<her address>/auntie.git. Read only, and only this one repository.
const REPO = process.env.REPO || path.join(HERE, '..', 'auntie.git'), GIT = 'application/x-git-upload-pack-';
function clone(req, res, url, ip) {
  if (!fs.existsSync(REPO) || !allow('g' + ip, 20, 6e4)) return send(res, 404, 'Dropped stitch.', 'text/plain');
  const head = { 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
  if (req.method === 'GET' && url.pathname === '/auntie.git/info/refs' && url.searchParams.get('service') === 'git-upload-pack') return execFile('git', ['upload-pack', '--stateless-rpc', '--advertise-refs', REPO], { encoding: 'buffer', timeout: 1e4 }, (e, out) => { if (e) return send(res, 500, 'Dropped stitch.', 'text/plain'); res.writeHead(200, { ...head, 'content-type': GIT + 'advertisement' }); res.end(Buffer.concat([Buffer.from('001e# service=git-upload-pack\n0000'), out])); });
  if (req.method !== 'POST' || url.pathname !== '/auntie.git/git-upload-pack') return send(res, 404, 'Dropped stitch.', 'text/plain');
  const git = spawn('git', ['upload-pack', '--stateless-rpc', REPO], { stdio: ['pipe', 'pipe', 'ignore'], timeout: 2e4 }), body = req.headers['content-encoding'] === 'gzip' ? req.pipe(createGunzip()) : req; let size = 0;
  body.on('data', d => { if ((size += d.length) > 1e6) { git.kill(); req.destroy(); } else git.stdin.write(d); }).on('end', () => git.stdin.end()).on('error', () => git.kill());
  git.stdin.on('error', () => {}); git.on('error', () => res.destroy()); res.writeHead(200, { ...head, 'content-type': GIT + 'result' }); git.stdout.pipe(res);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname; last = clock(); open++; res.on('close', () => { open--; last = Date.now(); });
  const ip = String(req.headers['fly-client-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];
  try {
    if (p.startsWith('/api/')) {
      let sid = /(?:^|; )sweater=([\w-]{36})(?:;|$)/.exec(req.headers.cookie || '')?.[1]; const more = {};
      if (!sid) { sid = randomUUID(); more['set-cookie'] = `sweater=${sid}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax`; }
      const b = req.method === 'POST' ? await read(req) : {}, tz = zone(b.tz || url.searchParams.get('tz')), file = sid + '.json';
      if (p === '/api/label') return send(res, 200, { model: MODEL, brain: NO_MODEL ? 'asleep' : status(), window: await outside(tz).then(o => o && { city: o.city, temp: o.temp, sky: o.sky }), sweaters: meta.sweaters, chores: meta.chores, checkpoint: meta.checkpoint });
      if (!allow(ip, 60, 6e4)) return send(res, 429, { error: 'Slow down, dear. My needles are smoking.' });
      if (!NO_MODEL) { if (napped) { napped = false; stretch(); } wake().catch(e => console.error(e.message)); }
      const S = load(file, null) || await first(tz);
      if (req.method === 'POST') {
        if (busy.has(sid)) return send(res, 409, { error: 'One row at a time, dear.' });
        busy.add(sid);
        try {
          const n = S.tasks.length;
          if (p === '/api/say') {
            const text = String(b.text || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (!text) return send(res, 400, { error: 'Speak up, dear.' });
            const { say, via, pattern } = await think(S, text, tz, !NO_MODEL && allow('m' + ip, 40, 6e5) && budget()); S.said = [...(S.said || []), say].slice(-4); Object.assign(S, { text: say, via, pattern });
          } else if (p === '/api/toggle') { const t = S.tasks.find(x => x.id === b.id); if (t && b.rip) { act.frog(S, t); S.text = 'RIPPED OUT. WE WILL NOT SPEAK OF IT.'; } else if (t) { t.done = !t.done; S.lights = t.done ? 'party' : 'twinkle'; S.text = t.done ? ['DONE? LET ME FIND MY GLASSES.', 'GOLD STAR. IT IS ACRYLIC.', 'I ALWAYS SAID YOU WOULD. EVENTUALLY.'][Date.now() % 3] : 'OH. SO IT WAS NOT DONE. I SEE.'; } S.pattern = []; }
          else if (p === '/api/castoff') { act.castOff(S, b.name); S.lights = 'party'; S.pattern = []; }
          else return send(res, 404, { error: 'No such stitch.' });
          meta.chores += Math.max(0, S.tasks.length - n); const said = { text: S.text, pattern: S.pattern, via: S.via, lights: S.lights }; if (S.castOff) { hangUp(S); if (p === '/api/say') Object.assign(S, said); }
          S.at = Date.now(); save(file, S); save('meta.json', meta); return send(res, 200, show(S), 'application/json', more);
        } finally { busy.delete(sid); }
      }
      if (!more['set-cookie'] && Date.now() - (S.at || 0) > 216e5) { const t = S.tasks.find(t => !t.done && t.due && t.due < Date.now()); if (t) { const d = Math.max(1, Math.round((Date.now() - t.due) / DAY)), T = t.title.slice(0, 26).toUpperCase(); S.text = [`YOU ARE BACK. ${T}: ${d} ${d > 1 ? 'DAYS' : 'DAY'} LATE. I COUNTED.`, `I KNIT ALL NIGHT. ${T}? STILL NOT DONE.`][d % 2]; S.lights = 'red'; S.at = Date.now(); save(file, S); } }
      if (more['set-cookie']) save(file, S);
      return send(res, 200, show(S), 'application/json', more);
    }
    if (p.startsWith('/auntie.git')) return clone(req, res, url, ip);
    if (p === '/source' || p === '/source/') return send(res, 200, `<!doctype html><meta name=viewport content="width=device-width"><title>Auntie Acrylic, the pattern</title><body style="font:18px/1.6 'Comic Sans MS',cursive;max-width:720px;margin:40px auto;padding:0 20px"><h1>The pattern</h1><ul>${FILES.map(f => `<li><a href="/source/${f}">${f}</a>`).join('')}</ul><p>Or take her home: <code>git clone https://${host(req)}/auntie.git</code>`, 'text/html');
    if (p.startsWith('/source/')) { const f = p.slice(8); return FILES.includes(f) && fs.existsSync(path.join(HERE, f)) ? send(res, 200, fs.readFileSync(path.join(HERE, f)), 'text/plain') : send(res, 404, 'Dropped stitch.', 'text/plain'); }
    const f = p === '/' ? 'index.html' : p.slice(1); if (!/^[\w-]+\.(html|js|css|svg|png)$/.test(f) || !fs.existsSync(path.join(HERE, 'public', f))) return send(res, 404, 'Dropped stitch.', 'text/plain');
    const body = fs.readFileSync(path.join(HERE, 'public', f)); send(res, 200, f === 'index.html' ? String(body).replaceAll('OG_BASE', `https://${host(req)}`) : body, TYPES[path.extname(f)]);
  } catch (e) { console.error(e.message); if (!res.headersSent) send(res, 400, { error: 'I dropped a stitch. Try again, dear.' }); }
}).listen(PORT, () => console.log(`Auntie is knitting on port ${PORT}`));
