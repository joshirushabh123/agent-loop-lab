const base = process.env.PROD_URL;
if (!base) { console.error('PROD_URL is not set'); process.exit(2); }

async function get(path) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(base + path, { signal: AbortSignal.timeout(90_000) });
      const text = await res.text().catch(() => '');
      let body = null;
      try { body = JSON.parse(text); } catch {}
      return { status: res.status, body, text };
    } catch (err) {
      if (attempt === 3) return { status: 0, body: null, text: '', error: String(err) };
      await new Promise(r => setTimeout(r, 10_000));
    }
  }
}

const checks = [
  { name: 'health is ok',        path: '/health',                           expected: '200, status ok', ok: r => r.status === 200 && r.body?.status === 'ok' },
  { name: '20% off 100 is 80',   path: '/api/price?amount=100&discount=20', expected: '200, total 80',  ok: r => r.status === 200 && r.body?.total === 80 },
  { name: 'no discount = price', path: '/api/price?amount=19.99',           expected: '200, total 19.99', ok: r => r.status === 200 && r.body?.total === 19.99 },
  { name: 'bad input rejected',  path: '/api/price?amount=abc',             expected: '400',            ok: r => r.status === 400 },
];

let failed = 0;
const rows = [];
let version = 'unknown';
for (const c of checks) {
  const r = await get(c.path);
  if (c.path === '/health') version = r.body?.version ?? 'unknown';
  const pass = c.ok(r);
  if (!pass) failed++;
  const got = r.body !== null ? JSON.stringify(r.body) : (r.error ?? r.text.slice(0, 200));
  const gotCell = got.replace(/[`|]/g, "'").replace(/\s+/g, ' ');
  rows.push(`| ${pass ? '✅' : '❌'} | ${c.name} | \`GET ${c.path}\` | ${c.expected} | \`${r.status} ${gotCell}\` |`);
}

console.log(`## Production check report

**URL:** ${base}
**Deployed commit:** \`${version}\`
**Result:** ${failed ? `❌ ${failed} of ${checks.length} checks failed` : '✅ all checks passed'}

| | Check | Request | Expected | Got |
|---|---|---|---|---|
${rows.join('\n')}`);

process.exit(failed ? 1 : 0);