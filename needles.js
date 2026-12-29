// Runs the model on this Sprite. It starts when someone actually opens the page, not when a bot knocks.
import { spawn } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';

const LLM = process.env.LLM_DIR || path.join(os.homedir(), 'llm'), FILE = process.env.MODEL_FILE || 'gemma-4-E4B_q4_0-it.gguf', PORT = +process.env.LLM_PORT || 8081, URL_ = process.env.LLM_URL || `http://127.0.0.1:${PORT}`;
export const MODEL = process.env.MODEL_NAME || 'Gemma 4 E4B';
const nap = ms => new Promise(ok => setTimeout(ok, ms));
let child = null, starting = null, primer = null, ready = false, waiting = 0;
export const status = () => ready ? 'awake' : starting ? 'waking' : 'asleep';
export const prime = msgs => { primer = msgs; };

const healthy = async () => { try { return (await fetch(URL_ + '/health', { signal: AbortSignal.timeout(1500) })).ok; } catch { return false; } };
export function wake() {
  return starting ||= (async () => {
    if (!await healthy()) {
      if (!process.env.LLM_URL) {
        const model = path.join(LLM, 'models', FILE); if (!fs.existsSync(model)) throw new Error('no model on disk');
        child = spawn(path.join(LLM, 'bin', 'llama-server'), ['-m', model, '--host', '127.0.0.1', '--port', String(PORT), '-c', '6144', '-np', '1', '-t', process.env.THREADS || '8', '--jinja', '--swa-full', '--no-webui'], { stdio: ['ignore', 'ignore', process.env.LLM_LOG ? 'inherit' : 'ignore'] });
        child.on('exit', c => { console.error('the needles stopped:', c); child = null; ready = false; starting = null; });
      }
      for (let i = 0; !await healthy(); i++) { if (i > 300 || (!child && !process.env.LLM_URL)) throw new Error('the needles never started'); await nap(300); }
    }
    await rehearse(); ready = true; console.log('needles ready');
  })().catch(e => { starting = null; throw e; });
}
// Reads the lessons once, so they stay in memory and every answer starts from there.
const rehearse = async () => primer && chat([...primer, { role: 'user', content: 'ready?' }], undefined, 1, 90000);
// After a nap the memory comes back from disk a page at a time. One quiet rehearsal brings it all back before anyone asks for anything.
export function stretch() { if (!ready) return; ready = false; starting = rehearse().then(() => { ready = true; }).catch(e => { console.error(e.message); starting = null; }); }

async function chat(messages, grammar, max, ms) {
  const r = await fetch(URL_ + '/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(ms), body: JSON.stringify({ messages, grammar, max_tokens: max, temperature: .7, top_p: .95, min_p: .05, logit_bias: [['KNIT', -2]], // she tends to knit the whole list again
     cache_prompt: true, chat_template_kwargs: { enable_thinking: false } }) });
  if (!r.ok) throw new Error(`needles said ${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = await r.json(); if (process.env.TIMES) console.log(JSON.stringify(j.timings)); return j.choices?.[0]?.message?.content || '';
}
export async function ask(messages, grammar) {
  if (waiting >= 3) throw new Error('too many visitors'); waiting++;
  try { await Promise.race([wake(), nap(+process.env.PATIENCE || 28000).then(() => { throw new Error('still waking up'); })]); return await chat(messages, grammar, 260, 40000); }
  finally { waiting--; }
}
process.on('exit', () => child?.kill()); for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
