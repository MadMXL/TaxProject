// Runs the unit and integration tests and writes tests/RESULTS.md from what actually happened.
//   node tests/run-all.mjs            (both)
//   node tests/run-all.mjs unit       (unit only — no browser needed)
import { spawnSync, execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome } from './integration/cdp.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv[2];
const suites = [
  { name: 'Unit tests', key: 'unit', args: ['tests/unit/*.test.mjs'] },
  { name: 'Integration tests (headless Chrome)', key: 'integration', args: ['--test-timeout=180000', 'tests/integration/flows.test.mjs'] },
].filter(s => !only || s.key === only);

const results = [];
for (const s of suites) {
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...s.args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const lines = (r.stdout || '').split('\n');
  const cases = [];
  lines.forEach((l, i) => {
    const m = /^(\s*)(not ok|ok) \d+ - (.+?)(?: # .*)?$/.exec(l);
    if (!m || !/^(UT|IT)-/.test(m[3])) return;
    const ms = (lines.slice(i + 1, i + 6).join('\n').match(/duration_ms: ([\d.]+)/) || [])[1];
    const err = m[2] === 'not ok' ? (lines.slice(i + 1, i + 25).join('\n').match(/error: \|?-?\s*\n?\s*(.+)/) || [])[1] : '';
    cases.push({ id: m[3].split(' ')[0], name: m[3].slice(m[3].indexOf(' ') + 1), pass: m[2] === 'ok', ms: ms ? Math.round(+ms) : null, err });
  });
  results.push({ ...s, cases, code: r.status, stderr: r.stderr });
  const fail = cases.filter(c => !c.pass).length;
  console.log(`${s.name}: ${cases.length - fail} passed, ${fail} failed`);
  cases.filter(c => !c.pass).forEach(c => console.log(`  ✖ ${c.id} ${c.name}${c.err ? ' — ' + c.err : ''}`));
  if (!cases.length) console.log(r.stdout.slice(-2000), r.stderr.slice(-2000));
}

let chrome = '';
try { chrome = execFileSync(findChrome(), ['--version'], { encoding: 'utf8' }).trim(); } catch { chrome = 'see Chrome → About'; }
const now = new Date();
const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
const md = [`# Test results`, '', `Written by \`node tests/run-all.mjs\` — do not edit by hand.`, '',
  `- Run: ${stamp} (local time)`, `- Node.js ${process.version}${results.some(r => r.key === 'integration') ? `, ${chrome}` : ''}`, ''];
for (const r of results) {
  const fail = r.cases.filter(c => !c.pass).length;
  md.push(`## ${r.name}: ${r.cases.length - fail} / ${r.cases.length} passed`, '', '| ID | Test case | Result | Time |', '|---|---|---|---|');
  r.cases.forEach(c => md.push(`| ${c.id} | ${c.name.replace(/\|/g, '\\|')} | ${c.pass ? 'Pass' : 'FAIL' + (c.err ? ': ' + c.err.replace(/\|/g, '\\|') : '')} | ${c.ms ?? ''} ms |`));
  md.push('');
}
if (!only) writeFileSync(join(ROOT, 'tests', 'RESULTS.md'), md.join('\n'));
const failed = results.some(r => r.code !== 0 || !r.cases.length || r.cases.some(c => !c.pass));
process.exitCode = failed ? 1 : 0;
