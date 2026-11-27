// Verifies public/_redirects against the built out/ folder: each target page exists, and no target is itself a redirect source (no chains).
import fs from 'node:fs';
const lines = fs.readFileSync('public/_redirects', 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const rules = lines.map((l) => l.split(/\s+/)); const sources = new Set(rules.map((r) => r[0]));
let bad = 0;
for (const [from, to, code] of rules) {
  const path = to.split('#')[0].replace(':splat', '').replace(/\/$/, '');
  const exists = to.includes(':splat') ? fs.existsSync(`out${path}`) : fs.existsSync(`out${path || ''}/index.html`) || fs.existsSync(`out${path}.html`);
  if (code !== '301') { console.error(`not 301: ${from}`); bad++; }
  if (!exists) { console.error(`missing target: ${from} → ${to}`); bad++; }
  if (sources.has(to.split('#')[0])) { console.error(`chain: ${from} → ${to}`); bad++; }
}
// legacy insight slugs resolve
console.log(bad ? `${bad} redirect problem(s)` : `redirects OK (${rules.length} rules)`); process.exit(bad ? 1 : 0);
