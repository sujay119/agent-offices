// Rebuilds data/live.json from public sources only: counts, desk names, as-of times.
// No contact emails, no addresses, nothing private ever goes in this file.
import { writeFile } from 'node:fs/promises';

const JOBS_REPO = process.env.JOBS_REPO || 'sujay119/jobs';
const SHEET_CSV = process.env.LIVE_SHEET_CSV || ''; // public, counts-only tab. Empty until one is published.

async function text(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'agent-offices-live' } });
  if (!r.ok) throw new Error(url + ' -> ' + r.status);
  return r.text();
}

function countList(text, names) {
  const out = {};
  for (const n of names) {
    const re = new RegExp('^#{1,4}\\s*' + n + '\\b.*$', 'im');
    const m = text.match(re);
    if (!m) continue;
    const start = text.indexOf(m[0]) + m[0].length;
    const rest = text.slice(start);
    const next = rest.search(/^#{1,4}\s/m);
    const body = next === -1 ? rest : rest.slice(0, next);
    const rows = body.split('\n').filter((l) => /^\s*[-*]\s+\S/.test(l));
    if (rows.length) out[n] = rows.length;
  }
  return out;
}

async function jobsDesk() {
  const readme = await text('https://raw.githubusercontent.com/' + JOBS_REPO + '/main/README.md');
  const day = (readme.match(/Latest day:\s*\**(\d{4}-\d{2}-\d{2})\**/i) || [])[1];
  if (!day) return null;
  let daily = '';
  try { daily = await text('https://raw.githubusercontent.com/' + JOBS_REPO + '/main/daily/' + day + '.md'); } catch {}
  const added = (readme.match(/(\d+)\s+new roles/i) || [])[1];
  const sections = countList(daily, ['India', 'Remote', 'Elsewhere']);
  const bits = [];
  if (added) bits.push(added + ' new roles');
  for (const k of Object.keys(sections)) bits.push(sections[k] + ' ' + k.toLowerCase());
  if (!bits.length) return null;
  return { count: bits.join(' · '), at: new Date().toISOString() };
}

async function sheetDesk() {
  if (!SHEET_CSV) return null;
  const csv = await text(SHEET_CSV);
  const lines = csv.split('\n').filter((l) => l.trim());
  if (lines.length < 2) return null;
  const head = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const iCompany = head.findIndex((h) => /company|organisation|organization/.test(h));
  const iEmail = head.findIndex((h) => /email/.test(h));
  const rows = lines.slice(1);
  const companies = iCompany >= 0 ? new Set(rows.map((r) => (r.split(',')[iCompany] || '').trim().toLowerCase()).filter(Boolean)) : null;
  const withEmail = iEmail >= 0 ? rows.filter((r) => (r.split(',')[iEmail] || '').trim()).length : null;
  const bits = [rows.length + ' rows'];
  if (companies) bits.push(companies.size + ' companies');
  if (withEmail !== null) bits.push(withEmail + ' with an email');
  return { count: bits.join(' · '), at: new Date().toISOString() };
}

const desks = {};
const notes = [];
for (const [desk, fn] of [['Jobs repo', jobsDesk], ['Jobs repo publisher', jobsDesk], ['Outreach tracker', sheetDesk]]) {
  try {
    const v = await fn();
    if (v) desks[desk] = v;
  } catch (e) {
    notes.push(desk + ': ' + e.message);
  }
}
const out = {
  as_of: new Date().toISOString(),
  source: 'public only: github.com/' + JOBS_REPO + (SHEET_CSV ? ', published counts-only sheet tab' : ''),
  desks,
  notes: notes.length ? notes : undefined,
};
await writeFile(new URL('../data/live.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log('wrote data/live.json', JSON.stringify(desks));
