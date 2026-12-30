// 0.1.6 size optimisation: every script of a source used to carry its own copy of config.js + lib_*.js (up to 9 copies).
// Scripts of one source that start with the same statements now share them: the common start runs once per call in an
// outer function, the rest of each script in an inner function that is picked by name. Each call still gets fresh variables.
// Works on the output of asyncify(), so a statement whose async-ness differs between two scripts is never shared.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
const dir = ['../../_work/deps/node_modules', '../../../_work/deps/node_modules', '../../node_modules', '../../../deps/node_modules'].map(d => path.join(here, d)).find(d => fs.existsSync(path.join(d, 'acorn')));
if (!dir) throw new Error('acorn not found; run npm install');
const req = createRequire(path.join(dir, 'x.js'));
const acorn = req('acorn'), walk = req('acorn-walk');

const RET = "return typeof execute === 'function' ? execute : undefined;";

function patternNames(p, add) {
  if (!p) return;
  if (p.type === 'Identifier') add(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(x => patternNames(x.value || x.argument, add));
  else if (p.type === 'ArrayPattern') p.elements.forEach(x => patternNames(x, add));
  else if (p.type === 'AssignmentPattern') patternNames(p.left, add);
  else if (p.type === 'RestElement') patternNames(p.argument, add);
}
// names a statement declares in the scope of the script (var is found at any depth outside nested functions)
function declared(st) {
  const out = new Set(), add = n => out.add(n);
  if (st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') { add(st.id.name); return out; }
  walk.recursive(st, null, {
    Function() { },
    VariableDeclaration(n, s, c) { n.declarations.forEach(d => { patternNames(d.id, add); if (d.init) c(d.init, s); }); },
  });
  // a function declared inside a block is also visible outside it in sloppy mode
  walk.simple(st, { FunctionDeclaration(n) { if (n.id) add(n.id.name); } });
  return out;
}
function mentioned(st) {
  const out = new Set();
  // names of variables only: `a.name` and `{ name: 1 }` do not read a variable called name
  const skip = new Set();
  walk.full(st, n => { if (n.type === 'MemberExpression' && !n.computed) skip.add(n.property); if (n.type === 'Property' && !n.computed && !n.shorthand) skip.add(n.key); });
  walk.full(st, n => { if (n.type === 'Identifier' && !skip.has(n)) out.add(n.name); });
  walk.recursive(st, null, {}, { ...walk.base, VariablePattern(n) { out.add(n.name); } });
  return out;
}

export function splitScript(code) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true });
  // a directive or a top-level return changes how the whole script runs: keep such a script whole
  const whole = ast.body.some(s => s.directive) || (() => { let r = false; ast.body.forEach(s => walk.recursive(s, null, { Function() { }, ReturnStatement() { r = true; } })); return r; })();
  return { whole, st: ast.body.map(s => ({ text: code.slice(s.start, s.end), decl: declared(s), ids: mentioned(s) })) };
}

const plain = s => s.st.map(x => x.text).join('\n') + '\n' + RET;

// scripts: [{ key, st }], all sharing the statements before `from`
function emit(scripts, from, fn = 'async function', aw = 'await ') {
  if (scripts.length === 1) return scripts[0].st.slice(from).map(x => x.text).join('\n') + '\n' + RET;
  let n = from;
  while (scripts.every(s => s.st[n] && s.st[n].text === scripts[0].st[n].text)) n++;
  const head = scripts[0].st.slice(from, n).map(x => x.text).join('\n');
  if (scripts.every(s => !s.st[n])) return head + '\n' + RET; // the same script under two names
  const groups = new Map();
  for (const s of scripts) { const k = s.st[n] ? s.st[n].text : ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(s); }
  const cases = [...groups.values()].map(g => `${g.map(s => `case ${JSON.stringify(s.key)}:`).join(' ')} return ${aw}(${fn} () {\n${emit(g, n, fn, aw)}\n})();`);
  return `${head}\nswitch (__key) {\n${cases.join('\n')}\n}`;
}

// true when no statement of `s` after position n redefines a name that the shared start uses
function safe(s, n) {
  const used = new Set();
  for (let i = 0; i < n; i++) { s.st[i].ids.forEach(x => used.add(x)); s.st[i].decl.forEach(x => used.add(x)); }
  for (let i = n; i < s.st.length; i++) for (const d of s.st[i].decl) if (used.has(d)) return false;
  return true;
}
const common = (a, b) => { let n = 0; while (a.st[n] && b.st[n] && a.st[n].text === b.st[n].text) n++; return n; };

// [{key, code}] (after asyncify) -> { shared: code|null, keys: [...], alone: [{key, code}] }
// sync: the same for Rhino (APK), where the scripts are not asyncified
export function shareScripts(list, sync = false) {
  const all = list.map(x => ({ key: x.key, code: x.code, ...splitScript(x.code) }));
  let pool = all.filter(s => !s.whole);
  // every pair is split at its own common start, so a script is shared only when each of those splits is safe for it
  for (; ;) {
    const bad = pool.find(s => pool.some(o => o !== s && !safe(s, common(s, o))));
    if (!bad) break;
    pool = pool.filter(s => s !== bad);
  }
  const saves = pool.length > 1 && pool.some(s => pool.some(o => o !== s && common(s, o) > 0));
  if (!saves) pool = [];
  return { shared: pool.length ? (sync ? emit(pool, 0, 'function', '') : emit(pool, 0)) : null, keys: pool.map(s => s.key), alone: all.filter(s => !pool.includes(s)).map(s => ({ key: s.key, code: s.whole ? s.code + '\n' + RET : plain(s) })) };
}
