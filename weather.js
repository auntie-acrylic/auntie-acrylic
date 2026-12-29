// Auntie looks out of the window. The forecast comes through a Sprites connector, for the main city of your
// time zone. Nobody asks where you are, and your address is never sent anywhere.
import fs from 'node:fs';

const LIST = process.env.GATEWAY_LIST || 'http://sprite.internal/v1/gateway/list', DIR = '/usr/share/zoneinfo/';
let base = null, at = 0;
export async function connector() {
  if (Date.now() - at < 6e4) return base;
  base = null; at = Date.now();
  try {
    const { connections = [] } = await (await fetch(LIST, { signal: AbortSignal.timeout(4000) })).json(), c = connections.find(c => c.gateway_base_url && /open-?meteo/i.test(JSON.stringify(c)));
    if (c) base = c.gateway_base_url.replace(/\/+$/, '');
  } catch { /* not on a Sprite */ }
  return base;
}

/* ---------- where is that time zone? ---------- */
const read = f => { try { return fs.readFileSync(DIR + f, 'utf8'); } catch { return ''; } };
const places = {}, alias = {};
for (const row of read('zone1970.tab').split('\n').concat(read('zone.tab').split('\n'))) {
  const [land, pos, tz] = row.split('\t'), m = /^([+-])(\d\d)(\d\d)(\d\d)?([+-])(\d{3})(\d\d)(\d\d)?$/.exec(pos || ''); if (!m || places[tz]) continue;
  const deg = (s, d, i, c) => (s === '-' ? -1 : 1) * (+d + i / 60 + (c || 0) / 3600); places[tz] = { lat: deg(m[1], m[2], m[3], m[4]).toFixed(2), lon: deg(m[5], m[6], m[7], m[8]).toFixed(2), us: land.split(',')[0] === 'US' };
}
for (const row of read('tzdata.zi').split('\n')) { const [k, to, from] = row.split(' '); if (k === 'L') alias[from] = to; }

/* ---------- what is it doing out there? ---------- */
const SKY = [[0, 'clear'], [2, 'mostly clear'], [3, 'cloudy'], [48, 'fog'], [57, 'drizzle'], [67, 'rain'], [77, 'snow'], [82, 'rain'], [86, 'snow'], [99, 'storms']], sky = c => SKY.find(([n]) => c <= n)?.[1] || 'cloudy';
const seen = new Map();
export async function outside(tz) {
  const old = seen.get(tz); if (old && Date.now() - old.at < 18e5) return old.now;
  const p = places[tz] || places[alias[tz]]; if (!p || !await connector()) return null;
  try {
    const r = await fetch(`${base}/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code&daily=weather_code,precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=${encodeURIComponent(tz)}&forecast_days=14${p.us ? '&temperature_unit=fahrenheit' : ''}`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error('window said ' + r.status);
    const j = await r.json(), t = Math.round(j.current.temperature_2m), u = p.us ? 'F' : 'C', d = j.daily;
    const now = { city: tz.split('/').pop().replace(/_/g, ' '), temp: `${t} ${u}`, celsius: p.us ? (t - 32) / 1.8 : t, sky: sky(j.current.weather_code), days: d.time.map((date, i) => ({ date, sky: sky(d.weather_code[i]), wet: d.precipitation_probability_max[i], max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]), warm: (p.us ? (d.temperature_2m_max[i] - 32) / 1.8 : d.temperature_2m_max[i]) >= 20 })) };
    seen.set(tz, { at: Date.now(), now }); if (seen.size > 600) seen.clear(); return now;
  } catch (e) { console.error(e.message); return null; }
}

// "The next dry day" is a date like any other, once you look at the forecast. Index 0 is today.
const WISH = [[/\b(snow\w*|nieve|nevar?)\b/, d => d.sky === 'snow', 'snow'], [/\b(sunny|sun|clear|sol|soleado|despejado)\b/, d => /clear/.test(d.sky) && d.wet < 35, 'sunny'], [/\b(warm\w*|calor|calido)\b/, d => d.warm, 'warm'], [/\b(dry|no rain|not rain\w*|n't rain\w*|stops? raining|nice|good weather|seco|no llueva|deje de llover|buen tiempo)\b/, d => d.wet < 35 && !/rain|drizzle|snow|storms/.test(d.sky), 'dry']];
export function wish(words, now) {
  const w = WISH.find(([re]) => re.test(words)); if (!w || !now) return null;
  const i = now.days.findIndex((d, i) => (i > 0 || /today|hoy/.test(words)) && w[1](d)); return { kind: w[2], city: now.city, date: i < 0 ? null : now.days[i].date };
}
