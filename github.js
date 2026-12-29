// Reads the open issues of a public GitHub project. No token at all, so there is nothing private she could ever see.
const API = process.env.GITHUB_API || 'https://api.github.com', seen = new Map();
const get = async p => { const r = await fetch(API + p, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'auntie-acrylic' }, signal: AbortSignal.timeout(9000) }); if (!r.ok) throw Object.assign(new Error('github ' + r.status), { status: r.status }); return r.json(); };

export async function issues(repo) {
  if (!/^[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,60}$/.test(repo)) return { error: 'that is not a project name.' };
  const key = repo.toLowerCase(), old = seen.get(key); if (old && Date.now() - old.at < 6e5) return old.found;
  let found; try {
    const list = (await get(`/repos/${repo}/issues?state=open&sort=updated&per_page=30`)).filter(i => !i.pull_request).slice(0, 8).map(i => String(i.title).replace(/\s+/g, ' ').slice(0, 90));
    found = list.length ? { issues: list } : { error: `there are no open issues in ${repo}.` };
  } catch (e) { found = { error: e.status === 404 ? `there is no public project called ${repo}.` : 'the project did not answer. Try again later.' }; }
  seen.set(key, { at: Date.now(), found }); if (seen.size > 300) seen.clear(); return found;
}
