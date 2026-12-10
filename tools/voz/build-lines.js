// Arma la lista de todo lo que hay que grabar (tools/voz/lines.json) a partir del contenido del juego.
// La usa .github/workflows/voz.yml antes de llamar a ElevenLabs.
global.window = undefined;
const fs = require('fs'), path = require('path');
const D = require('../../js/data.js'), EX = require('../../js/examples.js');
const vm = require('vm'); const sb = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../js/i18n.js'), 'utf8'), sb);
const T = sb.window.HH_T, PRAISE = sb.window.HH_PRAISE;
const out = [];
const add = (k, lang, text, kind) => { if (text) out.push({ k, lang, text, kind }); };
for (const u of D.UNITS) {
  for (const w of u.words) {
    for (const l of ['en', 'es']) { add('w-' + w.id, l, w[l], 'word'); if (EX[w.id]) add('x-' + w.id, l, EX[w.id][l === 'en' ? 0 : 1], 'phrase'); }
  }
  u.phrases.forEach((p, i) => { for (const l of ['en', 'es']) add('p-' + u.id + '-' + i, l, p[l], 'phrase'); });
}
'abcdefghijklmnopqrstuvwxyz'.split('').forEach(c => add('l-' + c, 'en', c.toUpperCase() + '.', 'letter'));
const ESL = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'efe', g: 'ge', h: 'hache', i: 'i', j: 'jota', k: 'ka', l: 'ele', m: 'eme', n: 'ene', 'ñ': 'eñe', o: 'o', p: 'pe', q: 'cu', r: 'erre', s: 'ese', t: 'te', u: 'u', v: 've', w: 'doble ve', x: 'equis', y: 'ye', z: 'zeta' };
Object.keys(ESL).forEach(c => add('l-' + (c === 'ñ' ? 'nn' : c), 'es', ESL[c], 'letter'));
// gramática: ejemplos, tablas, prácticas y explicaciones (en castellano)
const GR = require('../../js/grammar.js');
for (const t of GR.GRAMMAR) {
  t.ex.forEach((e, i) => { add('g-' + t.id + '-' + i, 'en', e[0], 'phrase'); add('g-' + t.id + '-' + i, 'es', e[1], 'phrase'); });
  t.t.forEach((r, i) => { if (!/→/.test(r[0])) add('gt-' + t.id + '-' + i, 'en', r[0], 'word'); });
  t.q.forEach((q, i) => add('gq-' + t.id + '-' + i, 'en', q.s, 'phrase'));
  t.x.es.forEach((x, i) => add('gx-' + t.id + '-' + i, 'es', x, 'explain'));
}
GR.OPP.forEach((o, i) => { [o[0], o[1]].forEach(w => { add('o-' + w[0], 'en', w[0], 'word'); add('o-' + w[0], 'es', w[1], 'word'); }); add('os-' + i, 'en', o[2][0], 'phrase'); add('os-' + i, 'es', o[2][1], 'phrase'); });
// frases de la interfaz que se dicen en voz alta
const UI = ['qListen', 'qPick', 'qRead', 'qReverse', 'qSpell', 'qSay', 'qMatch', 'qBuild', 'qPhrase', 'qPhrasePick', 'newWord', 'almost', 'tryAgain', 'lessonDone', 'bossDone', 'goalReached', 'achievement', 'gold', 'boardHi', 'oppQ', 'bubQ', 'memHi', 'gramHi'];
for (const k of UI) for (const l of ['en', 'es']) if (T[k]) add('u-' + k, l, T[k][l], 'ui');
for (const l of ['en', 'es']) PRAISE[l].forEach((t, i) => add('u-praise' + i, l, t, 'cheer'));
fs.writeFileSync(path.join(__dirname, 'lines.json'), JSON.stringify(out, null, 0));
console.log(out.length, 'líneas,', out.reduce((a, x) => a + x.text.length, 0), 'caracteres por voz');
