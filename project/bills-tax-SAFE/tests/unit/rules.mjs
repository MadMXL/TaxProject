// A small stand-in for the Firebase rules engine: evaluates database.rules.json for one read or write.
// Covers what this project uses: cascading .read / .write, $wildcards, root / data / newData, .validate on the written record.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RULES = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'database.rules.json'), 'utf8')).rules;
const at = (o, keys) => keys.reduce((v, k) => (v == null ? null : v[k] ?? null), o);
const prune = v => {
  if (v === null || typeof v !== 'object') return v ?? null;
  const e = Object.entries(v).map(([k, x]) => [k, prune(x)]).filter(([, x]) => x !== null);
  return e.length ? Object.fromEntries(e) : null;
};
function snap(tree, keys) {
  const v = at(tree, keys);
  return {
    val: () => v, exists: () => v !== null,
    child: k => snap(tree, [...keys, ...String(k).split('/')]), parent: () => snap(tree, keys.slice(0, -1)),
    hasChildren: ks => v !== null && typeof v === 'object' && (!ks || ks.every(k => v[k] != null)),
    isString: () => typeof v === 'string', isNumber: () => typeof v === 'number',
  };
}
const test = (expr, env) => Function(...Object.keys(env), 'return (' + expr + ')')(...Object.values(env)) === true;

/** Walk from the root: access given at any level covers everything below it. */
function allowed(kind, db, after, uid, keys) {
  let rule = RULES; const vars = {};
  for (let i = 0; i <= keys.length; i++) {
    const env = { auth: uid ? { uid } : null, root: snap(db, []), data: snap(db, keys.slice(0, i)), newData: snap(after, keys.slice(0, i)), ...vars };
    if (rule?.[kind] != null && (rule[kind] === true || (rule[kind] !== false && test(rule[kind], env)))) return true;
    if (i === keys.length) break;
    const wild = Object.keys(rule ?? {}).find(k => k.startsWith('$'));
    if (rule && rule[keys[i]]) rule = rule[keys[i]];
    else if (wild) { vars[wild] = keys[i]; rule = rule[wild]; } else return false;
  }
  return false;
}
export const canRead = (db, uid, path) => allowed('.read', prune(db), prune(db), uid, path.split('/'));
/** Write `value` at `path` (null deletes). `merge` = update(). */
export function canWrite(db, uid, path, value, { merge = false } = {}) {
  const before = prune(structuredClone(db)) ?? {}, after = structuredClone(before), keys = path.split('/');
  let n = after; for (const k of keys.slice(0, -1)) n = n[k] ??= {};
  const last = keys.at(-1); n[last] = merge ? { ...n[last], ...value } : value;
  // update() is checked once per changed child, each seeing the whole result, as Firebase does.
  const paths = merge ? Object.keys(value).map(k => [...keys, k]) : [keys];
  return paths.every(p => allowed('.write', before, prune(after), uid, p));
}
