/* Hola Hello — aprender inglés y español jugando.
   Sitio estático. Sin ?. ni ?? para que ande en navegadores viejos de tele. */
'use strict';
(function () {
var D = window.HH_DATA, T = window.HH_T, PRAISE = window.HH_PRAISE, ACH = window.HH_ACH;
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var rnd = function (n) { return Math.floor(Math.random() * n); };
var pick = function (a) { return a[rnd(a.length)]; };
var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
var slug = function (n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
var IMG = function (name) { return '/img/' + slug(name) + '.webp'; };
var img = function (name, cls) { return '<img src="' + IMG(name) + '" alt="" draggable="false"' + (cls ? ' class="' + cls + '"' : '') + '>'; };
var QS = new URLSearchParams(location.search);
var HUB = (QS.get('hub') || '').replace(/\D/g, '').slice(0, 4) || null;
var HUB_URL = 'https://pf-juegos.vercel.app';
var PREFIX = 'holahello-pf-';
var TVQ = QS.has('tv') || !!HUB;
var DAY = 86400000;

/* ================= CONTENIDO ================= */
var UNITS = D.UNITS;
var WORDS = {};
UNITS.forEach(function (u, ui) { u.words.forEach(function (w) { w.unit = u.id; w.ui = ui; w.uc = u.color; WORDS[w.id] = w; }); });
var ALL = Object.keys(WORDS).map(function (k) { return WORDS[k]; });
var AVATARS = ['Rabbit', 'Unicorn', 'Cat', 'Dog', 'Lion', 'Monkey', 'Frog', 'Bear', 'Owl', 'Elephant', 'Mouse face', 'Bird', 'Horse', 'Tropical fish', 'Dragon', 'Butterfly', 'Chicken', 'Pig'];

function nodesOf(u) {
  var n = u.words.length, k = Math.ceil(n / 4), size = Math.ceil(n / k), out = [];
  for (var i = 0; i < k; i++) out.push({ t: 'learn', words: u.words.slice(i * size, (i + 1) * size).map(function (w) { return w.id; }), n: i + 1 });
  out.push({ t: 'speak' }, { t: 'phrases' }, { t: 'boss' });
  return out;
}
UNITS.forEach(function (u) { u.nodes = nodesOf(u); });

/* ================= ESTADO ================= */
var KEY = 'holahello-v1';
var S = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
var defs = { profiles: {}, roster: [], target: 'en', ui: 'es', princess: false, night: false, sfx: true, music: true, mic: true, voices: {}, slowVoice: false, unlockAll: false, voiceG: 'mix', boardLang: null, boardUnit: 0 };
Object.keys(defs).forEach(function (k) { if (S[k] === undefined) S[k] = defs[k]; });
var save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
var qLang = QS.get('lang'); if (qLang === 'es' || qLang === 'en' || qLang === 'both') S.ui = qLang;

function newProfile(name, av, id) {
  id = id || 'p' + Date.now().toString(36) + rnd(999);
  if (!S.profiles[id]) S.profiles[id] = { id: id, name: name, av: av, level: 1, xp: 0, coins: 20, streak: 0, lastDay: '', dayKey: '', dayXp: 0, goalDone: '', lessons: {}, words: {}, gold: {}, ach: {}, pron: 0, perfect: 0 };
  else { S.profiles[id].name = name; S.profiles[id].av = av; }
  return S.profiles[id];
}
var roster = function () { return S.roster.map(function (id) { return S.profiles[id]; }).filter(Boolean); };
var lead = function () { return roster()[0] || null; };
var TL = function () { return S.target; };            // idioma que se aprende
var NL = function () { return S.target === 'en' ? 'es' : 'en'; }; // idioma propio
var today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
var GOAL = [30, 50, 80];

/* ================= IDIOMA DE LA INTERFAZ ================= */
var uiMain = function () { return S.ui === 'en' ? 'en' : 'es'; };
function fmt(s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); }
function tx(k, v, lang) { var e = T[k]; if (!e) return k; return fmt(e[lang || uiMain()] || e.es, v); }
// HTML con el texto y, en modo "Los dos", el otro idioma debajo
function tt(k, v) { var main = tx(k, v); if (S.ui !== 'both') return esc(main); return esc(main) + '<span class="tb">' + esc(tx(k, v, 'en')) + '</span>'; }
var langName = function (l) { return tx(l === 'en' ? 'langEn' : 'langEs'); };

/* ================= TOAST / EFECTOS ================= */
var toastT;
function toast(h, ms) { var e = $('#toast'); e.innerHTML = h; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('show'); }, ms || 2400); }
var fx = $('#fx'), fxc = fx.getContext('2d'), parts = [], fxOn = false;
function fxSize() { fx.width = innerWidth; fx.height = innerHeight; }
fxSize(); addEventListener('resize', fxSize);
function confetti(n, x, y) {
  var cols = S.princess ? ['#ff7ac6', '#fff066', '#ffffff', '#c58bff', '#ffc6ec'] : ['#ffd43b', '#ff4fa3', '#2fd27a', '#3fa7ff', '#b06ae0', '#ff8a3d'];
  x = x == null ? innerWidth / 2 : x; y = y == null ? innerHeight * .35 : y;
  for (var i = 0; i < (n || 90); i++) parts.push({ x: x, y: y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3, g: .35, s: 6 + Math.random() * 8, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 90 + rnd(50), star: S.princess && Math.random() < .5 });
  if (!fxOn) { fxOn = true; requestAnimationFrame(fxTick); }
}
function fxTick() {
  fxc.clearRect(0, 0, fx.width, fx.height);
  parts = parts.filter(function (p) { return p.life-- > 0 && p.y < fx.height + 30; });
  parts.forEach(function (p) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr;
    fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.r); fxc.fillStyle = p.c; fxc.globalAlpha = Math.min(1, p.life / 30);
    if (p.star) { fxc.beginPath(); for (var k = 0; k < 10; k++) { var a = k * Math.PI / 5, rr = k % 2 ? p.s * .4 : p.s; fxc.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } fxc.fill(); }
    else fxc.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    fxc.restore();
  });
  if (parts.length) requestAnimationFrame(fxTick); else { fxOn = false; fxc.clearRect(0, 0, fx.width, fx.height); }
}
(function sparks() { var bg = $('#bg'); for (var i = 0; i < 22; i++) { var s = document.createElement('b'); s.className = 'spark'; s.style.left = rnd(100) + '%'; s.style.top = rnd(100) + '%'; s.style.animationDelay = (Math.random() * 4) + 's'; s.style.animationDuration = (3 + Math.random() * 4) + 's'; bg.appendChild(s); } })();

/* ================= SONIDO ================= */
var AC = null, BUF = {}, SFX = ['tap', 'pop', 'popsmall', 'coin', 'combo', 'fail', 'sparkle', 'sparklebig', 'star', 'start', 'whoosh', 'whooshbig', 'applause', 'confetti', 'fireworks', 'appear', 'toggle', 'popper', 'sting'];
function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} if (AC && !BUF._l) loadSfx(); return AC; }
function loadSfx() {
  BUF._l = 1;
  SFX.forEach(function (n) {
    fetch('/sfx/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, ko) { AC.decodeAudioData(b, ok, ko); }); }).then(function (d) { BUF[n] = d; }).catch(function () {});
  });
}
function play(n, vol, rate) {
  if (!S.sfx || !AC || !BUF[n]) return;
  try { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? .5 : vol; s.connect(g); g.connect(AC.destination); s.start(); } catch (e) {}
}
var musicEl = null;
function music(on) {
  if (!musicEl) { musicEl = new Audio('/music/menu.mp3'); musicEl.loop = true; musicEl.volume = .22; }
  if (on && S.music && S.sfx) { var p = musicEl.play(); if (p && p.catch) p.catch(function () {}); } else musicEl.pause();
}
var vib = function (p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };

/* ================= VOZ (TTS) ================= */
var synth = window.speechSynthesis || null, voicesCache = [];
function loadVoices() { if (synth) voicesCache = synth.getVoices() || []; }
loadVoices(); if (synth) synth.onvoiceschanged = loadVoices;
function voicesFor(lang) { return voicesCache.filter(function (v) { return String(v.lang).replace('_', '-').toLowerCase().indexOf(lang) === 0; }); }
function voiceScore(v, lang) {
  var n = (v.name + ' ' + v.voiceURI).toLowerCase(), l = String(v.lang).replace('_', '-').toLowerCase(), s = 0;
  if (/natural|neural|premium|enhanced|wavenet|online/.test(n)) s += 6;
  if (/google/.test(n)) s += 5;
  if (/samantha|ava|allison|evan|zoe|paulina|monica|mónica|helena|elvira|dalia|sabina|elena|tomas|tomás/.test(n)) s += 3;
  if (/compact|espeak|robot|novelty|whisper|bells|bad news|boing|bubbles|cellos|zarvox|trinoids|albert|fred|jester|organ|superstar|wobble|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy/.test(n)) s -= 12;
  if (lang === 'en' && l === 'en-us') s += 2;
  if (lang === 'en' && l === 'en-gb') s += 1;
  if (lang === 'es' && /es-ar|es-419|es-us|es-mx/.test(l)) s += 2;
  if (lang === 'es' && l === 'es-es') s += 1;
  return s;
}
function bestVoice(lang) {
  var list = voicesFor(lang); if (!list.length) return null;
  var want = S.voices[lang];
  if (want) { for (var i = 0; i < list.length; i++) if (list[i].voiceURI === want || list[i].name === want) return list[i]; }
  return list.slice().sort(function (a, b) { return voiceScore(b, lang) - voiceScore(a, lang); })[0];
}
/* Voces grabadas (ElevenLabs): voz/<lang>/<f|m>/<clave>.mp3, con map.json texto → clave */
var CLIP = { idx: {}, map: { en: {}, es: {} }, have: { en: { f: {}, m: {} }, es: { f: {}, m: {} } } }, mixTurn = 0;
function loadClips() {
  fetch('/voz/index.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (ix) {
    ['en', 'es'].forEach(function (l) { ['f', 'm'].forEach(function (g) { ((ix[l] || {})[g] || []).forEach(function (k) { CLIP.have[l][g][k] = 1; }); }); });
  }).catch(function () {});
  ['en', 'es'].forEach(function (l) { fetch('/voz/' + l + '/map.json').then(function (r) { return r.ok ? r.json() : {}; }).then(function (m) { CLIP.map[l] = m || {}; }).catch(function () {}); });
}
loadClips();
function clipKey(sg) { if (sg.k) return sg.k; return CLIP.map[sg.l] ? CLIP.map[sg.l][String(sg.t).trim().toLowerCase()] : null; }
function clipUrl(sg, g) {
  var k = clipKey(sg); if (!k) return null;
  var h = CLIP.have[sg.l]; if (!h) return null;
  if (h[g][k]) return '/voz/' + sg.l + '/' + g + '/' + k + '.mp3';
  var o = g === 'f' ? 'm' : 'f'; if (h[o][k]) return '/voz/' + sg.l + '/' + o + '/' + k + '.mp3';
  return null;
}
var curAudio = null;
function playClip(url, slow) {
  return new Promise(function (done) {
    var a = new Audio(url), fin = false; curAudio = a;
    var end = function () { if (fin) return; fin = true; clearTimeout(gd); done(true); };
    var gd = setTimeout(end, 12000);
    a.onended = end; a.onerror = function () { if (fin) return; fin = true; clearTimeout(gd); done(false); };
    try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (e) {}
    a.playbackRate = slow ? .68 : 1;
    var p = a.play(); if (p && p.catch) p.catch(function () { if (!fin) { fin = true; clearTimeout(gd); done(false); } });
  });
}
var speakId = 0, speaking = false;
// segs: [{t:'texto', l:'en'|'es', slow:bool}] — devuelve una promesa al terminar
function speak(segs, opts) {
  opts = opts || {};
  if (!Array.isArray(segs)) segs = [segs];
  var id = ++speakId;
  try { if (synth) synth.cancel(); } catch (e) {}
  if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
  var gender = S.voiceG === 'm' ? 'm' : S.voiceG === 'f' ? 'f' : (mixTurn++ % 2 ? 'm' : 'f');
  var i = 0;
  return new Promise(function (done) {
    function nextSeg() {
      if (id !== speakId || i >= segs.length) { if (id === speakId) speaking = false; return done(); }
      var sg = segs[i++]; if (!sg || !sg.t) return nextSeg();
      if (sg.pause) return setTimeout(nextSeg, sg.pause);
      var url = clipUrl(sg, gender);
      if (url) {
        speaking = true;
        if (opts.onWord) opts.onWord(-1, sg);
        return playClip(url, sg.slow || opts.slow).then(function (ok) { if (id !== speakId) return done(); if (ok) setTimeout(nextSeg, 120); else { sg.k = null; CLIP.map[sg.l] = CLIP.map[sg.l]; ttsSeg(sg); } });
      }
      ttsSeg(sg);
    }
    function ttsSeg(sg) {
      if (!synth) return setTimeout(nextSeg, 50);
      var u = new SpeechSynthesisUtterance(String(sg.t).replace(/\{name\}/g, ''));
      var v = bestVoice(sg.l); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = sg.l === 'en' ? 'en-US' : 'es-AR';
      var slow = sg.slow || opts.slow;
      u.rate = slow ? .55 : (S.slowVoice ? .78 : .92);
      if (sg.l === TL() && !slow && lead() && lead().level === 0) u.rate = Math.min(u.rate, .82);
      u.pitch = 1.05;
      var fin = false, guard = setTimeout(function () { end(); }, 1500 + String(sg.t).length * (slow ? 160 : 95));
      function end() { if (fin) return; fin = true; clearTimeout(guard); setTimeout(nextSeg, 140); }
      u.onend = end; u.onerror = end;
      if (opts.onWord) u.onboundary = function (e) { if (e.name === 'word' || e.name === undefined) opts.onWord(e.charIndex, sg); };
      speaking = true;
      try { synth.speak(u); } catch (e) { end(); }
    }
    nextSeg();
  });
}
function stopSpeak() { speakId++; try { if (synth) synth.cancel(); } catch (e) {} if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; } }
var personal = function (s) { var p = curPlayer(); return String(s).replace(/\{name\}/g, p ? p.name : (lead() ? lead().name : 'Emi')); };

/* ================= MICRÓFONO ================= */
var SRC = window.SpeechRecognition || window.webkitSpeechRecognition || null;
var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
var hasSR = !!SRC;
function micAvailable() { return S.mic && (hasSR || canRec || padCount() > 0); }
function listen(lang) {
  return new Promise(function (ok, ko) {
    if (!SRC) return ko(new Error('no-sr'));
    var r = new SRC(), got = false;
    r.lang = lang === 'en' ? 'en-US' : 'es-AR'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    r.onresult = function (e) { got = true; var alts = []; for (var i = 0; i < e.results.length; i++) for (var j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript); ok(alts); };
    r.onerror = function (e) { if (!got) ko(new Error(e.error || 'err')); };
    r.onend = function () { if (!got) ok([]); };
    try { r.start(); } catch (e) { ko(e); }
    setTimeout(function () { try { r.stop(); } catch (e) {} }, 7000);
  });
}
var NUMW = { en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], es: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'] };
function normTxt(s, lang) {
  s = String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ' ]+/g, ' ').replace(/'/g, '');
  s = s.replace(/\b(10|[0-9])\b/g, function (m) { return (NUMW[lang] || NUMW.en)[+m]; });
  return s.replace(/\s+/g, ' ').trim();
}
function lev(a, b) {
  var m = a.length, n = b.length, d = []; if (!m) return n; if (!n) return m;
  for (var i = 0; i <= m; i++) { d[i] = [i]; } for (var j = 0; j <= n; j++) d[0][j] = j;
  for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function scoreSpeech(alts, target, lang) {
  var t = normTxt(personal(target), lang), best = 0, heard = alts[0] || '';
  alts.forEach(function (a) {
    var h = normTxt(a, lang), s;
    if (!h) return;
    if ((' ' + h + ' ').indexOf(' ' + t + ' ') >= 0) s = 1;
    else s = 1 - lev(h, t) / Math.max(h.length, t.length);
    if (s > best) { best = s; heard = a; }
  });
  var stars = best >= .9 ? 3 : best >= .68 ? 2 : best >= .45 ? 1 : 0;
  return { stars: stars, heard: heard, sim: best };
}
var recStream = null;
function recordClip(ms) {
  return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
    recStream = st;
    return new Promise(function (ok) {
      var chunks = [], mr = new MediaRecorder(st);
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); ok(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }))); };
      mr.start(); setTimeout(function () { try { mr.stop(); } catch (e) {} }, ms || 2600);
    });
  });
}

/* ================= PANTALLAS / NAVEGACIÓN ================= */
var cur = 'start';
function show(id) {
  if (id !== 'games') stopGame();
  $$('.screen').forEach(function (s) { s.classList.toggle('hidden', s.id !== id); });
  cur = id;
  $('#foot').classList.add('hidden');
  $('#homeBtn').textContent = id === 'lesson' ? '✖' : id === 'start' ? (HUB ? '🏠' : '👋') : '⬅';
  $('#homeBtn').classList.toggle('hidden', id === 'start' && !HUB);
  if (id === 'start' || id === 'map' || id === 'album' || id === 'settings') music(true); else music(false);
  var s = $('#' + id); if (s) s.scrollTop = 0;
  numberize(); broadcast();
}
function rerender() {
  applyPrefs();
  if (cur === 'start') renderStart();
  else if (cur === 'map') renderMap();
  else if (cur === 'lesson') renderEx(true);
  else if (cur === 'results') renderResults();
  else if (cur === 'album') renderAlbum();
  else if (cur === 'settings') renderSettings();
  else if (cur === 'board') renderBoard(true);
  else if (cur === 'grammar') renderGrammar();
  else if (cur === 'games' && !(MG && MG.g === 'bub' && !MG.over)) renderGames();
  if (!$('#ov').classList.contains('hidden') && ovRender) ovRender();
  numberize(); broadcast();
}
function applyPrefs() {
  document.body.classList.toggle('princess', !!S.princess);
  document.body.classList.toggle('night', !!S.night);
  document.body.classList.toggle('ui-both', S.ui === 'both');
  document.documentElement.lang = uiMain();
  $$('#langSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === S.ui); });
  $('#princessBtn').classList.toggle('on', !!S.princess);
  $('#soundBtn').textContent = S.sfx ? '🔊' : '🔇';
}
function setLang(l, silent) {
  if (l === S.ui) return;
  S.ui = l; var p = lead(); if (p) p.lang = l; save(); play('toggle', .4);
  rerender(); sendAll({ t: 'lang', lang: l });
  if (!silent) toast(l === 'es' ? '🇦🇷 Español' : l === 'en' ? '🇬🇧 English' : '🔁 Español + English', 1400);
}
function goHome() {
  if (cur === 'lesson') return askQuit();
  if (cur === 'start') { if (HUB) goHub(); return; }
  if (cur === 'grammar' && gTopic != null) { gTopic = null; gQuiz = null; renderGrammar(); numberize(); return; }
  if (cur === 'games' && MG) { stopGame(); MG = null; renderGames(); numberize(); return; }
  if (cur === 'album' || cur === 'settings' || cur === 'results' || cur === 'board' || cur === 'grammar' || cur === 'games') return roster().length ? openMap() : (renderStart(), show('start'));
  renderStart(); show('start');
}

/* ================= NÚMEROS DEL CONTROL ================= */
function layer() { if (!$('#ov').classList.contains('hidden')) return $('#ov'); return document; }
function numberize() {
  var root = layer();
  var scope = root === document ? [$('#' + cur), $('#foot')] : [root];
  var used = {}, els = [];
  scope.forEach(function (sc) { if (!sc || sc.classList.contains('hidden')) return; $$('[data-k]', sc).forEach(function (e) { used[e.dataset.k] = 1; els.push(e); }); });
  var n = 1;
  scope.forEach(function (sc) {
    if (!sc || sc.classList.contains('hidden')) return;
    $$('.nk:not([data-k])', sc).forEach(function (e) { while (used[n]) n++; e.dataset.k = n; used[n] = 1; els.push(e); });
  });
  els.forEach(function (e) { var b = e.querySelector(':scope > .kb'); if (!b) { b = document.createElement('span'); b.className = 'kb'; e.appendChild(b); } b.textContent = e.dataset.k; });
}
var digitBuf = '', digitT = null;
function pressK(k) {
  var root = layer(), cands = [];
  var scope = root === document ? [$('#' + cur), $('#foot')] : [root];
  scope.forEach(function (sc) { if (sc && !sc.classList.contains('hidden')) cands = cands.concat($$('[data-k="' + k + '"]', sc)); });
  var el = cands.filter(function (e) { return e.offsetParent !== null && !e.disabled; })[0];
  if (el) { el.classList.add('focus'); setTimeout(function () { el.classList.remove('focus'); }, 250); el.click(); return true; }
  return false;
}
function maxK() { var m = 0; var root = layer(); $$('[data-k]', root === document ? $('#' + cur) : root).forEach(function (e) { m = Math.max(m, +e.dataset.k || 0); }); return m; }
document.addEventListener('keydown', function (e) {
  var tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT') { if (e.key === 'Enter') { var b = $('#ov [data-k="0"]'); if (b) b.click(); } return; }
  var kc = e.keyCode, d = null;
  if (kc >= 48 && kc <= 57) d = kc - 48; else if (kc >= 96 && kc <= 105) d = kc - 96;
  if (d !== null) {
    e.preventDefault();
    if (!document.body.classList.contains('tvk')) { document.body.classList.add('tvk'); numberize(); }
    if (maxK() >= 10) {
      digitBuf += d; clearTimeout(digitT);
      if (digitBuf.length >= 2) { var k2 = String(+digitBuf); digitBuf = ''; if (!pressK(k2)) pressK(String(d)); }
      else digitT = setTimeout(function () { var k1 = digitBuf; digitBuf = ''; pressK(String(+k1)); }, 900);
    } else pressK(String(d));
    return;
  }
  if (kc === 403) return setLang('es'); if (kc === 404) return setLang('en'); if (kc === 405) return setLang('both');
  if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack' || kc === 10009 || kc === 461) {
    e.preventDefault();
    if (!$('#ov').classList.contains('hidden')) return closeOv();
    return goHome();
  }
  if (e.key === 'Enter' || e.key === ' ') {
    if (document.activeElement && document.activeElement !== document.body) return;
    e.preventDefault(); pressK('0');
  }
  if (e.key === 'l' || e.key === 'L') setLang(S.ui === 'es' ? 'en' : S.ui === 'en' ? 'both' : 'es');
});
if (TVQ) document.body.classList.add('tvk');

/* ================= PANTALLA COMPLETA ================= */
var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
var standalone = function () { return matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone; };
var isIOS = function () { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); };
function enterFS() {
  var de = document.documentElement, f = de.requestFullscreen || de.webkitRequestFullscreen;
  if (f) { try { var p = f.call(de); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  else if (isIOS()) toast(uiMain() === 'en' ? 'On iPhone: Share → "Add to Home Screen" 📲' : 'En iPhone: Compartir → "Agregar a inicio" 📲', 4200);
}
function toggleFS() { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else enterFS(); }
function syncFS() { var on = !!fsEl(); $('#fsBtn').textContent = on ? '🗗' : '⛶'; $('#fsBtn').classList.toggle('on', on); }
document.addEventListener('fullscreenchange', syncFS); document.addEventListener('webkitfullscreenchange', syncFS);
if (standalone()) $('#fsBtn').classList.add('hidden');
var touchDev = matchMedia('(pointer:coarse)').matches;

/* ================= JUGADORES ================= */
function avHtml(av) { if (!av) return '🙂'; return AVATARS.indexOf(av) >= 0 || /^[A-Z][a-z]/.test(av) ? img(av) : esc(av); }
function wordsKnown(p) { return Object.keys(p.words).length; }
function renderStart() {
  var ps = Object.keys(S.profiles).map(function (k) { return S.profiles[k]; });
  var tag = S.target === 'en' ? 'taglineEn' : 'taglineEs';
  var h = img('Parrot', 'mascot') +
    '<h1 class="title"><span class="h1">Hola</span> <span class="h2">Hello!</span></h1>' +
    '<p class="sub" style="font-size:clamp(18px,3.2vmin,26px)">' + tt(tag) + '</p>' +
    '<div class="whoBox"><h2>' + tt('whoPlays') + '</h2><div class="who">' +
    ps.map(function (p) {
      var on = S.roster.indexOf(p.id) >= 0;
      return '<button class="wb nk' + (on ? ' on' : '') + '" data-act="toggleP" data-id="' + esc(p.id) + '"><span class="av">' + avHtml(p.av) + '</span>' +
        (on ? '<span class="ck">✓</span>' : '') + (padOf(p.id) ? '<span class="ph">📱</span>' : '') +
        '<span class="nm">' + esc(p.name) + '</span><span class="mini">🔥' + (p.streak || 0) + ' · 🪙' + (p.coins || 0) + '</span></button>';
    }).join('') +
    '<button class="wb add nk" data-act="newP"><span class="av">＋</span><span class="nm">' + tt('newPlayer') + '</span></button>' +
    (ps.length ? '<button class="wb add nk" data-act="editP"><span class="av">✏️</span><span class="nm">' + tt('edit') + '</span></button>' : '') +
    '</div></div>' +
    '<button class="big" data-k="0" data-act="play" style="margin-top:12px">' + tt('play') + '</button>' +
    '<div class="row" style="margin-top:8px">' +
    '<button class="btn nk" data-act="board">🎛️ ' + tt('board') + '</button>' +
    '<button class="btn nk" data-act="grammar">' + img('Graduation cap') + tt('grammar') + '</button>' +
    '<button class="btn nk" data-act="games">' + img('Joystick') + tt('games') + '</button>' +
    '<button class="btn nk" data-act="album">' + img('Open book') + tt('album') + '</button>' +
    '<button class="btn nk" data-act="settings">⚙️ ' + tt('settings') + '</button>' +
    (HUB ? '<button class="btn nk" data-act="hub">🏠 ' + tt('allGames') + '</button>' : '') +
    '</div>' +
    '<div id="joinBox" class="hidden"><div class="qr" id="qr"></div><div><b id="joinCode"></b><p>' + tt('joinPhone') + '</p></div></div>';
  $('#start').innerHTML = h;
  showJoin();
}
function toggleP(id) {
  var i = S.roster.indexOf(id);
  if (i >= 0) S.roster.splice(i, 1); else { S.roster.push(id); var p = S.profiles[id]; play('pop', .5); speak([{ t: (uiMain() === 'en' ? 'Hi, ' : '¡Hola, ') + p.name + '!', l: uiMain() }]); if (S.roster.length === 1 && p.lang && p.lang !== S.ui) { setLang(p.lang, true); } }
  save(); renderStart(); numberize(); broadcast();
}
var editId = null, editAv = null, editLvl = 1, delArm = false, resetArm = false;
function openPlayer(id, pickOnly) {
  editId = id; var p = id ? S.profiles[id] : null;
  editAv = p ? p.av : pick(AVATARS); editLvl = p ? p.level : 1; delArm = false; resetArm = false;
  if (pickOnly) return openOv(function () {
    var ps = Object.keys(S.profiles).map(function (k) { return S.profiles[k]; });
    return '<h2>✏️ ' + tt('edit') + '</h2><div class="who">' + ps.map(function (q) { return '<button class="wb on nk" data-act="editOne" data-id="' + esc(q.id) + '"><span class="av">' + avHtml(q.av) + '</span><span class="nm">' + esc(q.name) + '</span></button>'; }).join('') + '</div>' +
      '<button class="btn" data-k="0" data-act="closeOv">' + tt('back') + '</button>';
  });
  var nameVal = p ? p.name : '';
  openOv(function () {
    var cur0 = $('#pName'); if (cur0) nameVal = cur0.value;
    return '<h2>' + (p ? '✏️ ' + esc(p.name) : '＋ ' + tt('newPlayer')) + '</h2>' +
      '<input class="inp" id="pName" maxlength="14" placeholder="' + esc(tx('name')) + '" value="' + esc(nameVal) + '">' +
      '<div class="sub">' + tt('pickAnimal') + '</div>' +
      '<div class="avs">' + AVATARS.map(function (a) { return '<button class="avb nk' + (a === editAv ? ' on' : '') + '" data-act="av" data-av="' + esc(a) + '">' + img(a) + '</button>'; }).join('') + '</div>' +
      '<div class="sub">' + tt('level') + '</div>' +
      '<div class="row">' + [0, 1, 2].map(function (l) { return '<button class="btn nk' + (editLvl === l ? ' on' : '') + '" data-act="lvl" data-l="' + l + '">' + tt('lvl' + l) + '</button>'; }).join('') + '</div>' +
      '<button class="big" data-k="0" data-act="saveP">' + tt('save') + '</button>' +
      (p ? '<div class="row"><button class="btn nk" data-act="resetP">' + (resetArm ? tt('sure') : '🔄 ' + tt('resetScores')) + '</button><button class="btn nk" data-act="delP">' + (delArm ? tt('sure') : '🗑️ ' + tt('del')) + '</button></div>' : '');
  });
  if (!touchDev || !p) setTimeout(function () { var i = $('#pName'); if (i && !TVQ) i.focus(); }, 80);
}
function saveP() {
  var name = ($('#pName').value.trim() || (uiMain() === 'en' ? 'Player' : 'Jugador')).slice(0, 14);
  var p = newProfile(name, editAv, editId); p.level = editLvl;
  if (!editId && S.roster.indexOf(p.id) < 0) S.roster.push(p.id);
  save(); closeOv(); play('sparkle', .5); renderStart(); numberize(); broadcast();
}

/* ================= OVERLAY ================= */
var ovRender = null;
function openOv(fn) { ovRender = function () { $('#ov').innerHTML = '<div class="panel">' + fn() + '</div>'; numberize(); }; $('#ov').classList.remove('hidden'); ovRender(); broadcast(); }
function closeOv() { $('#ov').classList.add('hidden'); $('#ov').innerHTML = ''; ovRender = null; numberize(); broadcast(); }

/* ================= PROGRESO ================= */
var lk = function (ui, ni) { return UNITS[ui].id + ':' + ni; };
function done(p, ui, ni) { return p && p.lessons[lk(ui, ni)] != null; }
function unitOpen(p, ui) {
  if (S.unlockAll || ui === 0) return true;
  var prev = UNITS[ui - 1];
  return prev.nodes.every(function (n, ni) { return n.t !== 'learn' || done(p, ui - 1, ni); });
}
function nodeOpen(p, ui, ni) { if (!unitOpen(p, ui)) return false; if (S.unlockAll || ni === 0) return true; return done(p, ui, ni - 1); }
function nextNode(p) {
  for (var ui = 0; ui < UNITS.length; ui++) for (var ni = 0; ni < UNITS[ui].nodes.length; ni++) if (!done(p, ui, ni) && nodeOpen(p, ui, ni)) return { ui: ui, ni: ni };
  return null;
}
function unitStars(p, ui) { var s = 0; UNITS[ui].nodes.forEach(function (n, ni) { s += (p.lessons[lk(ui, ni)] || 0); }); return s; }
function touchDay(p) {
  var t = today();
  if (p.dayKey !== t) { p.dayKey = t; p.dayXp = 0; }
  if (p.lastDay !== t) {
    var y = new Date(Date.now() - DAY); var ys = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    p.streak = p.lastDay === ys ? (p.streak || 0) + 1 : 1; p.lastDay = t;
  }
}
function wordRec(p, id) { if (!p.words[id]) p.words[id] = { s: 0, due: 0, ok: 0, bad: 0, said: 0 }; return p.words[id]; }
var SRS = [0, 1, 2, 4, 7, 15, 30];
function grade(p, id, ok) {
  var r = wordRec(p, id);
  // la fuerza sube como mucho una vez cada 8 horas (repetición espaciada de verdad)
  if (ok) { if (!r.up || Date.now() - r.up > 8 * 3600000) { r.s = Math.min(6, r.s + 1); r.up = Date.now(); } r.ok++; } else { r.s = Math.max(0, r.s - 1); r.bad++; }
  r.due = Date.now() + SRS[r.s] * DAY;
  if (r.s >= 4 && !p.gold[id]) { p.gold[id] = 1; L && L.gold.push(id); }
}
function dueWords(p, n, exclude) {
  var ids = Object.keys(p.words).filter(function (id) { return WORDS[id] && (!exclude || exclude.indexOf(id) < 0); });
  ids.sort(function (a, b) { return (p.words[a].due - p.words[b].due) || (p.words[a].s - p.words[b].s); });
  var now = Date.now(), due = ids.filter(function (id) { return p.words[id].due <= now; });
  var out = due.slice(0, n); if (out.length < n) out = out.concat(ids.filter(function (id) { return out.indexOf(id) < 0; }).slice(0, n - out.length));
  return out;
}

/* ================= MAPA ================= */
var mapUnit = null;
function openMap() {
  if (!roster().length) { play('fail', .4); toast(tt('createFirst')); if (!Object.keys(S.profiles).length) openPlayer(null); return; }
  var p = lead(); var nx = nextNode(p);
  if (mapUnit == null) mapUnit = nx ? nx.ui : 0;
  renderMap(); show('map'); play('whoosh', .4);
}
function nodeIcon(u, n) { if (n.t === 'learn') return u.words.filter(function (w) { return n.words.indexOf(w.id) >= 0; })[0].img; return n.t === 'speak' ? 'Microphone' : n.t === 'phrases' ? 'Open book' : 'Crown'; }
function nodeLabel(n) { return n.t === 'learn' ? tx('lesson') + ' ' + n.n : n.t === 'speak' ? tx('nSpeak') : n.t === 'phrases' ? tx('nPhrases') : tx('nBoss'); }
function renderMap() {
  var p = lead(); if (!p) return;
  touchDay(p);
  var u = UNITS[mapUnit], open = unitOpen(p, mapUnit), nx = nextNode(p);
  var goal = GOAL[p.level || 0], gp = Math.min(1, (p.dayXp || 0) / goal), C = 2 * Math.PI * 18;
  var learned = wordsKnown(p);
  var others = roster().slice(1);
  var h = '<div class="hud">' +
    '<span class="stat"><span class="av">' + avHtml(p.av) + '</span>' + esc(p.name) + (others.length ? ' <small>+' + others.map(function (o) { return esc(o.name); }).join(', ') + '</small>' : '') + '</span>' +
    '<span class="stat" title="' + esc(tx('streak')) + '">' + img('Fire') + (p.streak || 0) + '</span>' +
    '<span class="stat">' + img('Coin') + (p.coins || 0) + '</span>' +
    '<span class="stat">' + img('Glowing star') + (p.xp || 0) + ' XP</span>' +
    '<span class="stat"><span class="goal"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="6"/><circle cx="22" cy="22" r="18" fill="none" stroke="' + (gp >= 1 ? '#2fd27a' : '#ffd43b') + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (C * gp) + ' ' + C + '"/></svg><span>' + (gp >= 1 ? '✓' : Math.round(gp * 100) + '%') + '</span></span>' + tt('dailyGoal') + '</span>' +
    '</div>';
  var name = u[uiMain()], sub = S.ui === 'both' ? u.en : (TL() === uiMain() ? u[NL()] : u[TL()]);
  h += '<div class="unitCard" style="--uc:' + u.color + '"><div class="unitHead">' + img(u.icon, 'uimg') +
    '<div><div class="un">' + tt('unit') + ' ' + (mapUnit + 1) + '/' + UNITS.length + '</div><h2 class="title">' + esc(name) + '</h2><div class="un">' + esc(sub) + '</div></div>' +
    '<div class="prog">⭐ ' + unitStars(p, mapUnit) + '/' + u.nodes.length * 3 + '<br>' + u.words.filter(function (w) { return p.words[w.id]; }).length + '/' + u.words.length + ' ' + tt('words') + '</div></div>' +
    '<div class="path">';
  u.nodes.forEach(function (n, ni) {
    var isOpen = nodeOpen(p, mapUnit, ni), st = p.lessons[lk(mapUnit, ni)], isCur = nx && nx.ui === mapUnit && nx.ni === ni;
    h += '<button class="node nk' + (isOpen ? '' : ' lock') + (isCur ? ' cur' : '') + '" style="--uc:' + (n.t === 'boss' ? '#ffb020' : n.t === 'speak' ? '#ff4f7b' : n.t === 'phrases' ? '#b06ae0' : u.color) + '" data-act="node" data-ni="' + ni + '">' +
      (isOpen ? img(nodeIcon(u, n)) : '<span style="font-size:34px">🔒</span>') +
      '<span class="lb">' + esc(nodeLabel(n)) + '</span>' +
      (st != null ? '<span class="st">' + '⭐'.repeat(st) + '<span style="opacity:.3">' + '⭐'.repeat(3 - st) + '</span></span>' : '') +
      (isCur ? '<span class="here">' + tt('start') + '!</span>' : '') + '</button>';
  });
  h += '</div></div>';
  h += '<div class="dots">' + UNITS.map(function (x, i) { var all = x.nodes.every(function (n, ni) { return done(p, i, ni); }); return '<i class="' + (i === mapUnit ? 'on' : all ? 'done' : '') + '"></i>'; }).join('') + '</div>';
  h += '<div class="mapBtns">' +
    (mapUnit > 0 ? '<button class="btn nk" data-act="unitPrev">◀ ' + tt('prevUnit') + '</button>' : '') +
    '<button class="big" data-k="0" data-act="cont">' + (open ? tt('continue') : tt('nextUnit')) + ' ▶</button>' +
    (mapUnit < UNITS.length - 1 ? '<button class="btn nk" data-act="unitNext">' + tt('nextUnit') + ' ▶</button>' : '') +
    '</div><div class="mapBtns">' +
    '<button class="btn nk" data-act="review">' + img('Light bulb') + tt('review') + '</button>' +
    '<button class="btn nk" data-act="board">🎛️ ' + tt('board') + '</button>' +
    '<button class="btn nk" data-act="grammar">' + img('Graduation cap') + tt('grammar') + '</button>' +
    '<button class="btn nk" data-act="games">' + img('Joystick') + tt('games') + '</button>' +
    '<button class="btn nk" data-act="album">' + img('Open book') + tt('album') + ' (' + learned + ')</button>' +
    '<button class="btn nk" data-act="settings">⚙️ ' + tt('settings') + '</button></div>';
  $('#map').innerHTML = h;
}
function contMap() {
  var p = lead(), nx = nextNode(p);
  if (nx && nx.ui === mapUnit) return startLesson(nx.ui, nx.ni);
  if (nx && nx.ui !== mapUnit) { mapUnit = nx.ui; renderMap(); numberize(); play('whoosh', .4); return; }
  // todo terminado: repasar la unidad
  startLesson(mapUnit, UNITS[mapUnit].nodes.length - 1);
}

/* ================= LECCIÓN: ARMADO ================= */
var L = null;
var curPlayer = function () { return L ? S.profiles[L.players[L.turn % L.players.length]] : lead(); };
var lvl = function () { var p = curPlayer(); return p ? (p.level == null ? 1 : p.level) : 1; };
function typesFor(level) {
  var mic = micAvailable();
  var t = level === 0 ? ['listen', 'listen', 'pick', 'read'] : level === 1 ? ['listen', 'pick', 'read', 'translate', 'spell', 'reverse'] : ['read', 'translate', 'spell', 'spell', 'reverse', 'listen'];
  if (mic) t.push('say', level === 0 ? 'say' : 'listen');
  if (level === 0) t = t.filter(function (x) { return x !== 'read' || Math.random() < .5; });
  return t;
}
function keyword(ph, unit) {
  var s = personal(ph[TL()]).toLowerCase();
  var ws = unit.words.slice().sort(function (a, b) { return b[TL()].length - a[TL()].length; });
  for (var i = 0; i < ws.length; i++) if (s.indexOf(ws[i][TL()].toLowerCase()) >= 0) return ws[i].id;
  return null;
}
function buildItems(kind, ui, ni) {
  var p = lead(), level = p.level == null ? 1 : p.level, items = [], types = typesFor(level), u = UNITS[ui], n = kind === 'review' ? null : u.nodes[ni];
  var mic = micAvailable();
  if (kind === 'review') {
    var ids = dueWords(p, 8);
    ids.forEach(function (id) { items.push({ t: pick(types), w: id }); });
    if (ids.length >= 4) items.splice(3, 0, { t: 'match', ws: shuffle(ids.slice()).slice(0, 4) });
    return items;
  }
  if (n.t === 'learn') {
    var nw = n.words.slice();
    nw.forEach(function (id) { items.push({ t: 'intro', w: id }); items.push({ t: level === 2 ? 'read' : 'listen', w: id }); });
    var rest = [];
    shuffle(nw.slice()).forEach(function (id) { rest.push({ t: pick(types.filter(function (x) { return x !== 'listen' || level === 0; })), w: id }); });
    if (mic) rest.push({ t: 'say', w: pick(nw) });
    var rev = dueWords(p, 2, nw).filter(function (id) { return WORDS[id]; });
    rev.forEach(function (id) { rest.push({ t: pick(types), w: id }); });
    var mws = nw.concat(rev).concat(shuffle(u.words.map(function (w) { return w.id; }).filter(function (id) { return nw.indexOf(id) < 0 && rev.indexOf(id) < 0 && p.words[id]; })));
    if (mws.length >= 3) rest.push({ t: 'match', ws: mws.slice(0, 4) });
    shuffle(rest);
    return items.concat(rest);
  }
  if (n.t === 'speak') {
    var sw = shuffle(u.words.map(function (w) { return w.id; })).slice(0, level === 0 ? 5 : 7);
    sw.forEach(function (id) { items.push({ t: mic ? 'say' : 'listen', w: id, coach: true }); });
    return items;
  }
  if (n.t === 'phrases') {
    u.phrases.forEach(function (ph, i) {
      items.push({ t: 'phraseIntro', ph: i });
      var kw = keyword(ph, u);
      if (level === 0) { if (kw) items.push({ t: 'phrasePick', ph: i, w: kw }); }
      else items.push({ t: 'build', ph: i });
      if (mic && (level > 0 || i === 0)) items.push({ t: 'sayPhrase', ph: i });
    });
    return items;
  }
  // desafío: todo mezclado y más difícil
  var bw = shuffle(u.words.map(function (w) { return w.id; }));
  var hard = level === 0 ? ['listen', 'pick', 'listen', 'read'] : ['read', 'translate', 'spell', 'reverse', 'listen'];
  bw.slice(0, 7).forEach(function (id) { items.push({ t: pick(hard), w: id, boss: true }); });
  items.push({ t: 'match', ws: bw.slice(7, 11).length >= 3 ? bw.slice(7, 11) : bw.slice(0, 4) });
  if (level > 0) items.push({ t: 'build', ph: rnd(u.phrases.length) });
  if (mic) items.push({ t: 'say', w: pick(bw) });
  return items;
}
function startLesson(ui, ni, kind) {
  var p = lead(); if (!p) return;
  kind = kind || 'node';
  if (kind === 'node' && !nodeOpen(p, ui, ni)) { play('fail', .4); toast(tt('locked'), 2600); return; }
  if (kind === 'review' && wordsKnown(p) < 3) { toast(tt('reviewNeed')); return; }
  var items = buildItems(kind, ui, ni);
  L = { kind: kind, ui: ui, ni: ni, items: items, i: 0, total: items.length, mistakes: 0, combo: 0, maxCombo: 0, players: S.roster.slice(), turn: 0, xp: {}, ok: {}, gold: [], newW: [], retried: {} };
  L.players.forEach(function (id) { L.xp[id] = 0; L.ok[id] = 0; });
  roster().forEach(function (q) { touchDay(q); });
  play('start', .5); stopSpeak();
  show('lesson'); renderEx();
  if (touchDev && !fsEl() && !standalone()) enterFS();
}
function askQuit() {
  openOv(function () { return img('Parrot', 'chest') + '<h2>' + tt('quit') + '</h2><div class="row"><button class="big" data-k="0" data-act="closeOv">' + tt('quitNo') + '</button><button class="btn nk" data-act="quitYes">' + tt('quitYes') + '</button></div>'; });
}

/* ================= LECCIÓN: EJERCICIOS ================= */
var W = function (id) { return WORDS[id]; };
var wt = function (w) { return w[TL()]; }, wn = function (w) { return w[NL()]; };
function distract(w, n, byImg) {
  var same = UNITS[w.ui].words.filter(function (x) { return x.id !== w.id; });
  var other = ALL.filter(function (x) { return x.unit !== w.unit; });
  var pool = shuffle(same).concat(shuffle(other)), out = [], seen = {};
  seen[byImg ? w.img : wt(w)] = 1;
  for (var i = 0; i < pool.length && out.length < n; i++) { var k = byImg ? pool[i].img : wt(pool[i]); if (!seen[k]) { seen[k] = 1; out.push(pool[i].id); } }
  return out;
}
function nOpts() { return lvl() === 0 ? 3 : 4; }
function sayWord(w, slow) { return speak([{ t: wt(w), l: TL(), slow: slow }]); }
function sayBoth(w) { return speak([{ t: wt(w), l: TL() }, { pause: 350 }, { t: wn(w), l: NL() }]); }
function sayPrompt(key, w, v) {
  // la consigna en el idioma de la interfaz y la palabra en el idioma que se aprende
  var segs = [];
  if (S.ui === 'both') segs.push({ t: tx(key, v, 'es'), l: 'es' }); else segs.push({ t: tx(key, v), l: uiMain() });
  if (w) segs.push({ t: wt(w), l: TL() });
  return speak(segs);
}
function speakerBtns(text, lang, otherText, otherLang, k) {
  return '<div class="row"><button class="sbtn nk" data-act="spk" data-t="' + esc(text) + '" data-l="' + lang + '">' + img('Speaker high volume') + '</button>' +
    '<button class="sbtn slow nk" data-act="spk" data-slow="1" data-t="' + esc(text) + '" data-l="' + lang + '">' + img('Turtle') + '</button>' +
    (otherText ? '<button class="sbtn oth nk" data-act="spkOther" data-t="' + esc(otherText) + '" data-l="' + otherLang + '">🔄 ' + esc(tx('other', { lang: langName(otherLang) })) + '</button>' : '') + '</div>';
}
function turnChip() {
  if (!L || L.players.length < 2) return '';
  var p = curPlayer();
  return '<div class="turnChip"><span class="av">' + avHtml(p.av) + '</span>' + esc(tx('turnOf', { name: p.name })) + (padOf(p.id) ? ' 📱' : '') + '</div>';
}
function soundsLike(w) {
  if (TL() !== 'en' || !w.sounds || lvl() === 2) return '';
  return '<div class="soundsLike">🗣️ ' + tt('soundsLike') + ': <b>' + esc(w.sounds) + '</b></div>';
}
function tipHtml(w) { if (!w.tip || TL() !== 'en') return ''; return '<div class="tip">' + img('Light bulb') + '<span>' + esc(w.tip[uiMain()] || w.tip.es) + '</span></div>'; }

function renderEx(rer) {
  if (!L) return;
  var it = L.items[L.i]; if (!it) return finishLesson();
  $('#barFill').style.width = (L.i / Math.max(L.items.length, 1) * 100) + '%';
  $('#comboBadge').innerHTML = L.combo >= 2 ? '🔥 ' + L.combo : '';
  var ex = $('#ex'), h = turnChip(), w = it.w ? W(it.w) : null, u = UNITS[L.ui];
  var first = !rer && !it.shown; it.shown = true;
  if (!rer) { $('#foot').classList.add('hidden'); it.done = false; }
  if (it.t !== 'match' && it.t !== 'spell' && it.t !== 'build' && !it.opts) {
    if (it.t === 'listen' || it.t === 'read' || it.t === 'phrasePick') it.opts = shuffle([it.w].concat(distract(w, nOpts() - 1, true)));
    if (it.t === 'pick' || it.t === 'translate') it.opts = shuffle([it.w].concat(distract(w, nOpts() - 1)));
    if (it.t === 'reverse') { it.opts = shuffle([it.w].concat(distract(w, nOpts() - 1))); }
  }
  var nC = it.opts ? ' n' + it.opts.length : '';
  switch (it.t) {
    case 'intro':
      h += '<div class="q">' + img('Sparkles', '') + ' ' + tt('newWord') + '</div>' + img(w.img, 'pic') +
        '<div class="wordBig">' + esc(wt(w)) + '</div><div class="wordNat">' + esc(wn(w)) + '</div>' + soundsLike(w) +
        speakerBtns(wt(w), TL(), wn(w), NL()) + tipHtml(w) +
        (micAvailable() && hasSR ? '<button class="btn nk" data-act="introSay">' + img('Microphone') + tt('tapToTalk') + '</button><div id="introRes"></div>' : '');
      if (first) { grade0(w.id); setTimeout(function () { sayBoth(w); }, 350); }
      footContinue();
      break;
    case 'listen':
      h += '<div class="q">' + tt('qListen') + '</div><div class="row"><button class="sbtn nk" data-act="spk" data-t="' + esc(wt(w)) + '" data-l="' + TL() + '" style="width:clamp(90px,16vmin,130px);height:clamp(90px,16vmin,130px)">' + img('Speaker high volume') + '</button>' +
        '<button class="sbtn slow nk" data-act="spk" data-slow="1" data-t="' + esc(wt(w)) + '" data-l="' + TL() + '">' + img('Turtle') + '</button></div>' +
        '<div class="opts' + nC + '">' + it.opts.map(function (id, i) { return '<button class="opt" data-k="' + (i + 1) + '" data-act="ans" data-id="' + id + '">' + img(W(id).img) + (it.done ? '<span>' + esc(wt(W(id))) + '</span>' : '') + '</button>'; }).join('') + '</div>';
      if (first) setTimeout(function () { if (lvl() === 0) sayPrompt('qListen', w); else sayWord(w); }, 300);
      break;
    case 'read':
      h += '<div class="q">' + tt('qRead') + '</div><div class="wordBig">' + esc(wt(w)) + '</div>' +
        '<div class="opts' + nC + '">' + it.opts.map(function (id, i) { return '<button class="opt" data-k="' + (i + 1) + '" data-act="ans" data-id="' + id + '">' + img(W(id).img) + (it.done ? '<span>' + esc(wt(W(id))) + '</span>' : '') + '</button>'; }).join('') + '</div>';
      if (first && lvl() === 0) setTimeout(function () { sayWord(w); }, 300);
      break;
    case 'pick':
      h += '<div class="q">' + tt('qPick') + '</div>' + img(w.img, 'pic sm') + (lvl() < 2 ? '<div class="wordNat">' + esc(wn(w)) + '</div>' : '') +
        '<div class="opts txt' + nC + '">' + it.opts.map(function (id, i) { return '<button class="opt' + (it.sel === id ? ' sel' : '') + '" data-k="' + (i + 1) + '" data-act="sel" data-id="' + id + '">' + esc(wt(W(id))) + '</button>'; }).join('') + '</div>';
      if (first && lvl() === 0) setTimeout(function () { speak([{ t: wn(w), l: NL() }]); }, 300);
      footCheck(!!it.sel);
      break;
    case 'translate':
      h += '<div class="q">' + tt('qTranslate', { lang: langName(TL()) }) + '</div>' + (lvl() < 2 ? img(w.img, 'pic sm') : '') + '<div class="wordBig" style="color:#fff">' + esc(wn(w)) + '</div>' +
        '<div class="opts txt' + nC + '">' + it.opts.map(function (id, i) { return '<button class="opt' + (it.sel === id ? ' sel' : '') + '" data-k="' + (i + 1) + '" data-act="sel" data-id="' + id + '">' + esc(wt(W(id))) + '</button>'; }).join('') + '</div>';
      if (first) setTimeout(function () { speak([{ t: wn(w), l: NL() }]); }, 300);
      footCheck(!!it.sel);
      break;
    case 'reverse':
      h += '<div class="q">' + tt('qReverse') + '</div><div class="wordBig">' + esc(wt(w)) + '</div>' + speakerBtns(wt(w), TL()) +
        '<div class="opts txt' + nC + '">' + it.opts.map(function (id, i) { return '<button class="opt' + (it.sel === id ? ' sel' : '') + '" data-k="' + (i + 1) + '" data-act="sel" data-id="' + id + '">' + esc(wn(W(id))) + '</button>'; }).join('') + '</div>';
      if (first) setTimeout(function () { sayWord(w); }, 300);
      footCheck(!!it.sel);
      break;
    case 'spell': h += renderSpell(it, w, first); break;
    case 'say': case 'sayPhrase': h += renderSay(it, first); break;
    case 'match': h += renderMatch(it, first); break;
    case 'phraseIntro': h += renderPhraseIntro(it, first); footContinue(); break;
    case 'phrasePick': {
      var ph = u.phrases[it.ph];
      h += '<div class="q">' + tt('qPhrasePick') + '</div><div class="phraseBig">' + esc(personal(ph[TL()])) + '</div>' + speakerBtns(personal(ph[TL()]), TL()) +
        '<div class="opts' + nC + '">' + it.opts.map(function (id, i) { return '<button class="opt" data-k="' + (i + 1) + '" data-act="ans" data-id="' + id + '">' + img(W(id).img) + '</button>'; }).join('') + '</div>';
      if (first) setTimeout(function () { speak([{ t: personal(ph[TL()]), l: TL() }]); }, 300);
      break;
    }
    case 'build': h += renderBuild(it, first); break;
  }
  ex.innerHTML = h;
  if (it.done && it.result) markResult(it);
  numberize(); broadcast();
  if (first && L.players.length > 1 && L.lastTurn !== L.turn + ':' + L.i) {
    L.lastTurn = L.turn + ':' + L.i;
    var cp = curPlayer(); if (L.announced !== cp.id) { L.announced = cp.id; toast(esc(tx('yourTurn', { name: cp.name })), 1500); sendPad(cp.id, { t: 'vib', p: [60, 40, 60] }); }
  }
}
function grade0(id) { roster().forEach(function (p) { if (!p.words[id]) { wordRec(p, id); if (L && L.newW.indexOf(id) < 0) L.newW.push(id); } }); save(); }
function footContinue() {
  var f = $('#foot'); f.className = ''; f.innerHTML = '<button class="big" data-k="0" data-act="next">' + tt('continue') + '</button>';
}
function footCheck(enabled) {
  var f = $('#foot'); f.className = ''; f.innerHTML = '<button class="big" data-k="0" data-act="check"' + (enabled ? '' : ' disabled') + '>' + tt('check') + '</button>';
}
// marca visual del resultado cuando se re-dibuja (cambio de idioma)
function markResult(it) {
  var good = it.correctId;
  $$('#ex .opt[data-id]').forEach(function (b) { if (b.dataset.id === good) b.classList.add('good'); else if (b.dataset.id === it.chosen) b.classList.add('wrong'); else b.classList.add('dim'); });
  showFoot(it.result === 'ok', it);
}

/* ---- deletrear ---- */
function renderSpell(it, w, first) {
  var word = wt(w).toLowerCase();
  if (!it.st) {
    var letters = word.split(''), fixed = {}, level = lvl();
    letters.forEach(function (c, i) { if (!/[a-zñáéíóúü]/.test(c)) fixed[i] = 1; });
    var idx = letters.map(function (c, i) { return i; }).filter(function (i) { return !fixed[i]; });
    if (level <= 1) { var keep = idx.length - Math.max(1, Math.min(level === 0 ? 2 : 3, Math.ceil(idx.length / 2))); shuffle(idx.slice()).slice(0, keep).forEach(function (i) { fixed[i] = 1; }); }
    var need = letters.map(function (c, i) { return i; }).filter(function (i) { return !fixed[i]; });
    var tiles = need.map(function (i) { return letters[i]; });
    if (level === 2) { var ab = 'aeioustrnlmdcbp'; tiles.push(pick(ab.split('')), pick(ab.split(''))); }
    it.st = { letters: letters, fixed: fixed, need: need, tiles: shuffle(tiles).map(function (c, i) { return { c: c, used: false, i: i }; }), fill: {} };
  }
  var st = it.st, slotHtml = st.letters.map(function (c, i) {
    if (c === ' ') return '<span class="slot sp"></span>';
    if (st.fixed[i]) return '<span class="slot fix">' + esc(c) + '</span>';
    var f = st.fill[i]; return '<button class="slot' + (f != null ? ' f' : '') + '" data-act="unslot" data-i="' + i + '">' + (f != null ? esc(st.tiles[f].c) : '') + '</button>';
  }).join('');
  if (first) setTimeout(function () { sayWord(w); }, 300);
  var full = st.need.every(function (i) { return st.fill[i] != null; });
  footCheck(full && !it.done);
  return '<div class="q">' + tt('qSpell') + '</div>' + img(w.img, 'pic sm') + speakerBtns(wt(w), TL()) +
    '<div class="slots">' + slotHtml + '</div><div class="tiles">' + st.tiles.map(function (t, k) { return '<button class="tileB' + (t.used ? ' used' : '') + '" data-k="' + (k + 1) + '" data-act="tile" data-n="' + k + '">' + esc(t.c) + '</button>'; }).join('') + '</div>';
}
function spellTile(k) {
  var it = L.items[L.i], st = it.st, t = st.tiles[k]; if (!t || t.used || it.done) return;
  var slot = st.need.filter(function (i) { return st.fill[i] == null; })[0]; if (slot == null) return;
  st.fill[slot] = k; t.used = true; play('popsmall', .4); renderEx(true);
}
function spellUn(i) { var it = L.items[L.i], st = it.st; if (it.done || st.fill[i] == null) return; st.tiles[st.fill[i]].used = false; delete st.fill[i]; play('tap', .3); renderEx(true); }

/* ---- unir parejas ---- */
function renderMatch(it, first) {
  if (!it.st) {
    var ws = it.ws.filter(function (id) { return W(id); }).slice(0, 4);
    it.st = { left: shuffle(ws.slice()), right: shuffle(ws.slice()), gone: {}, sel: null, bad: null };
  }
  var st = it.st, level = lvl();
  var leftHtml = st.left.map(function (id, i) { return '<button class="opt' + (st.gone[id] ? ' gone' : '') + (st.sel === id ? ' sel' : '') + '" data-k="' + (i + 1) + '" data-act="mL" data-id="' + id + '">' + esc(wt(W(id))) + '</button>'; });
  var rightHtml = st.right.map(function (id, i) { return '<button class="opt' + (st.gone[id] ? ' gone' : '') + (st.bad === id ? ' wrong' : '') + '" data-k="' + (i + 5) + '" data-act="mR" data-id="' + id + '">' + (level === 2 ? esc(wn(W(id))) : img(W(id).img)) + '</button>'; });
  var rows = ''; for (var i = 0; i < st.left.length; i++) rows += leftHtml[i] + rightHtml[i];
  if (first && level === 0) setTimeout(function () { sayPrompt('qMatch'); }, 300);
  $('#foot').classList.add('hidden');
  return '<div class="q">' + tt('qMatch') + '</div><div class="match">' + rows + '</div>';
}
function matchL(id) { var st = L.items[L.i].st; if (st.gone[id]) return; st.sel = id; st.bad = null; play('tap', .3); sayWord(W(id)); renderEx(true); }
function matchR(id) {
  var it = L.items[L.i], st = it.st; if (st.gone[id]) return;
  if (!st.sel) { play('tap', .3); if (lvl() === 2) speak([{ t: wn(W(id)), l: NL() }]); return; }
  if (st.sel === id) {
    st.gone[id] = 1; st.sel = null; st.bad = null; play('pop', .5, 1 + Object.keys(st.gone).length * .08); credit(true, id, true);
    if (Object.keys(st.gone).length === st.left.length) { it.done = true; it.result = 'ok'; renderEx(true); confetti(40); praise(); showFoot(true, it); return; }
  } else { st.bad = id; play('fail', .3); if (!it.missed) { it.missed = 1; L.mistakes++; L.combo = 0; } credit(false, st.sel, true); }
  renderEx(true);
}

/* ---- frases ---- */
function renderPhraseIntro(it, first) {
  var ph = UNITS[L.ui].phrases[it.ph], t = personal(ph[TL()]), n = personal(ph[NL()]);
  var words = t.split(' ');
  if (first) setTimeout(function () { karaoke(t); }, 350);
  return '<div class="q">' + img('Parrot', '') + ' ' + tt('qPhrase') + '</div><div class="phraseBig" id="kara">' + words.map(function (x, i) { return '<span data-wi="' + i + '">' + esc(x) + '</span>'; }).join(' ') + '</div>' +
    '<div class="wordNat">' + esc(n) + '</div>' + speakerBtns(t, TL(), n, NL());
}
function karaoke(t, slow) {
  var words = t.split(' '), starts = [], pos = 0; words.forEach(function (w) { starts.push(pos); pos += w.length + 1; });
  var lit = function (ci) { var wi = 0; for (var i = 0; i < starts.length; i++) if (ci >= starts[i]) wi = i; $$('#kara span').forEach(function (s) { s.classList.toggle('lit', +s.dataset.wi === wi); }); };
  var tm = null, k = 0;
  tm = setInterval(function () { if (k < words.length) lit(starts[k++]); }, slow ? 600 : 330);
  return speak([{ t: t, l: TL(), slow: slow }], { onWord: function (ci) { if (ci < 0) return; clearInterval(tm); tm = null; lit(ci); } }).then(function () { clearInterval(tm); $$('#kara span').forEach(function (s) { s.classList.remove('lit'); }); });
}
function tokens(s) { return s.replace(/([.,!?¡¿])/g, ' ').split(/\s+/).filter(Boolean); }
function renderBuild(it, first) {
  var ph = UNITS[L.ui].phrases[it.ph], t = personal(ph[TL()]);
  if (!it.st) {
    var toks = tokens(t), extra = [];
    if (lvl() === 2) { var pool = ALL.map(function (w) { return w[TL()]; }).filter(function (x) { return x.indexOf(' ') < 0 && toks.indexOf(x) < 0; }); extra = [pick(pool), pick(pool)]; }
    it.st = { want: toks, tiles: shuffle(toks.concat(extra)).map(function (x) { return { w: x, used: false }; }), line: [] };
  }
  var st = it.st;
  if (first) setTimeout(function () { speak([{ t: t, l: TL() }]); }, 300);
  footCheck(st.line.length > 0 && !it.done);
  return '<div class="q">' + tt('qBuild') + '</div>' + speakerBtns(t, TL()) +
    (lvl() < 2 || it.done ? '<div class="wordNat">' + esc(personal(ph[NL()])) + '</div>' : '') +
    '<div class="buildLine">' + st.line.map(function (k, i) { return '<button class="tileB w" data-act="unbuild" data-i="' + i + '">' + esc(st.tiles[k].w) + '</button>'; }).join('') + '</div>' +
    '<div class="tiles">' + st.tiles.map(function (x, k) { return '<button class="tileB w' + (x.used ? ' used' : '') + '" data-k="' + (k + 1) + '" data-act="btile" data-n="' + k + '">' + esc(x.w) + '</button>'; }).join('') + '</div>';
}
function buildTile(k) { var it = L.items[L.i], st = it.st, x = st.tiles[k]; if (!x || x.used || it.done) return; x.used = true; st.line.push(k); play('popsmall', .4); speak([{ t: x.w, l: TL() }]); renderEx(true); }
function unbuild(i) { var it = L.items[L.i], st = it.st; if (it.done) return; var k = st.line.splice(i, 1)[0]; st.tiles[k].used = false; play('tap', .3); renderEx(true); }

/* ---- hablar ---- */
function sayTarget(it) { if (it.t === 'sayPhrase') return personal(UNITS[L.ui].phrases[it.ph][TL()]); return wt(W(it.w)); }
function renderSay(it, first) {
  var target = sayTarget(it), w = it.w ? W(it.w) : null, ph = it.t === 'sayPhrase' ? UNITS[L.ui].phrases[it.ph] : null;
  var st = it.st || (it.st = { tries: 0, res: null, rec: null });
  var h = '<div class="q">' + tt('qSay') + '</div>' + (w ? img(w.img, 'pic sm') : '') +
    (w ? '<div class="wordBig">' + esc(target) + '</div><div class="wordNat">' + esc(wn(w)) + '</div>' + soundsLike(w) : '<div class="phraseBig" id="kara">' + tokens(target).map(function (x, i) { return '<span data-wi="' + i + '">' + esc(x) + '</span>'; }).join(' ') + '</div><div class="wordNat">' + esc(personal(ph[NL()])) + '</div>') +
    speakerBtns(target, TL(), w ? wn(w) : personal(ph[NL()]), NL());
  if (w && (it.coach || st.tries > 0)) h += tipHtml(w);
  var useSR = hasSR || padCount() > 0;
  h += '<div class="micWrap' + (st.listening ? ' on' : '') + '"><button class="sbtn mic micBig nk" data-act="mic">' + img('Microphone') + '</button></div>' +
    '<div class="sub">' + (st.listening ? tt('listening') : useSR ? tt('tapToTalk') : tt('recYou')) + (padOf(curPlayer().id) && !hasSR ? ' 📱' : '') + '</div>';
  if (st.res) {
    h += '<div class="stars">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < st.res.stars ? '' : 'off') + '" style="animation-delay:' + (i * .15) + 's">⭐</i>'; }).join('') + '</div>';
    if (st.res.heard) h += '<div class="heardBox">👂 ' + tt('heard') + ': “' + esc(st.res.heard) + '”</div>';
  }
  if (st.rec) h += '<div class="row"><button class="btn nk" data-act="playRec">▶️ ' + (uiMain() === 'en' ? 'Me' : 'Yo') + '</button><button class="btn nk" data-act="spk" data-t="' + esc(target) + '" data-l="' + TL() + '">🔊 ' + img('Parrot') + '</button></div>' +
    '<div class="q" style="font-size:22px">' + tt('sameQ') + '</div>';
  if (first) setTimeout(function () { if (w) sayWord(w); else karaoke(target); }, 300);
  var f = $('#foot');
  if (!it.done) {
    f.className = '';
    f.innerHTML = (st.rec ? '<button class="big ok" data-k="0" data-act="selfOk">' + tt('yes') + '</button>' : '') +
      (st.tries >= 1 || !useSR ? '<button class="btn" data-act="skipSay" data-k="' + (st.rec ? '9' : '0') + '">' + tt('skip') + ' ⏭</button>' : '');
    if (!f.innerHTML) f.classList.add('hidden');
  }
  return h;
}
function doMic(fromPadAlts) {
  var it = L.items[L.i]; if (!it || it.done) return;
  var st = it.st, target = sayTarget(it);
  if (fromPadAlts) return gotSpeech(fromPadAlts);
  if (st.listening) return;
  stopSpeak();
  var cp = curPlayer();
  if (!hasSR && padOf(cp.id)) { sendPad(cp.id, { t: 'listen', lang: TL(), target: target }); st.listening = true; renderEx(true); return; }
  if (!hasSR && padCount() > 0) { var any = padsArr()[0]; sendPad(any.id, { t: 'listen', lang: TL(), target: target }); st.listening = true; renderEx(true); return; }
  if (hasSR) {
    st.listening = true; play('appear', .35); renderEx(true);
    listen(TL()).then(function (alts) { gotSpeech(alts); }).catch(function (e) {
      st.listening = false;
      if (canRec && /not-allowed|service|network|no-sr/.test(e.message)) { hasSR = false; }
      toast('🎤 ' + esc(tx('noMic')), 2200); renderEx(true);
    });
    return;
  }
  if (canRec) {
    st.listening = true; renderEx(true); play('appear', .35);
    recordClip(2800).then(function (url) { st.listening = false; st.rec = url; st.tries++; renderEx(true); new Audio(url).play().catch(function () {}); })
      .catch(function () { st.listening = false; toast('🎤 ' + esc(tx('noMic'))); renderEx(true); });
  }
}
function gotSpeech(alts) {
  var it = L.items[L.i]; if (!it || it.done || !it.st) return;
  var st = it.st; st.listening = false; st.tries++;
  var r = scoreSpeech(alts || [], sayTarget(it), TL()); st.res = r;
  if (r.stars >= 2) {
    it.done = true; it.result = 'ok'; renderEx(true);
    play(r.stars === 3 ? 'sparklebig' : 'sparkle', .55); confetti(r.stars === 3 ? 70 : 30);
    var p = curPlayer(); if (r.stars === 3) p.pron = (p.pron || 0) + 1;
    if (it.w) { var rec = wordRec(p, it.w); rec.said++; }
    credit(true, it.w, false, r.stars === 3 ? 5 : 0);
    praise(); showFoot(true, it);
  } else {
    play('fail', .3); renderEx(true);
    setTimeout(function () { if (L && L.items[L.i] === it) speak([{ t: tx('tryAgain'), l: uiMain() }, { t: sayTarget(it), l: TL(), slow: true }]); }, 400);
  }
}
function selfOk() { var it = L.items[L.i]; if (!it || it.done) return; it.done = true; it.result = 'ok'; credit(true, it.w); play('sparkle', .5); confetti(30); praise(); renderEx(true); showFoot(true, it); }
function skipSay() { var it = L.items[L.i]; if (!it) return; it.done = true; it.result = 'skip'; stopSpeak(); next(); }

/* ---- responder ---- */
function praise() { var l = uiMain(); var s = pick(PRAISE[l]); if (S.ui === 'both') speak([{ t: s, l: 'es' === l ? 'es' : 'en' }]); else speak([{ t: s, l: l }]); return s; }
function credit(ok, wid, silentXp, bonus) {
  var p = curPlayer(); if (!p) return;
  if (wid) grade(p, wid, ok);
  if (ok) {
    if (!silentXp) { L.combo++; L.maxCombo = Math.max(L.maxCombo, L.combo); }
    var gain = (silentXp ? 3 : 10) + (bonus || 0) + (L.combo >= 3 && !silentXp ? 5 : 0);
    L.xp[p.id] = (L.xp[p.id] || 0) + gain; L.ok[p.id] = (L.ok[p.id] || 0) + (silentXp ? 0 : 1);
    if (!silentXp && L.combo >= 3) { play('combo', .45); var c = $('#comboBadge'); c.innerHTML = '🔥 ' + L.combo; }
  } else if (!silentXp) { L.combo = 0; }
  save();
}
function judge(choice) {
  var it = L.items[L.i]; if (!it || it.done) return;
  var ok = choice === it.w; it.done = true; it.chosen = choice; it.correctId = it.w; it.result = ok ? 'ok' : 'bad';
  if (ok) { play('coin', .5); credit(true, it.w); praise(); if (L.combo >= 3) confetti(25); }
  else {
    play('fail', .35); vib(80); L.mistakes++; credit(false, it.w);
    // se repite al final (estilo Duolingo)
    if (!L.retried[L.i]) { L.retried[L.i] = 1; L.items.push({ t: it.t === 'intro' ? 'listen' : it.t, w: it.w, ph: it.ph, retry: true }); }
    var w = W(it.w); setTimeout(function () { speak([{ t: tx('almost'), l: uiMain() }, { t: wt(w), l: TL() }]); }, 250);
  }
  renderEx(true);
}
function showFoot(ok, it) {
  var f = $('#foot'), w = it && it.w ? W(it.w) : null;
  f.className = ok ? 'ok' : 'bad';
  var msg = ok ? (img(S.princess ? 'Crown' : 'Party popper') + '<span>' + esc(it.praise || (it.praise = pick(PRAISE[uiMain()]))) + '</span>') :
    (img('Parrot') + '<span>' + esc(tx('almost')) + ' <b>' + (w ? esc(wt(w)) + ' <small>(' + esc(wn(w)) + ')</small>' : '') + '</b></span>');
  f.innerHTML = '<div class="msg">' + msg + '</div>' + (w ? '<button class="sbtn nk" data-act="spk" data-t="' + esc(wt(w)) + '" data-l="' + TL() + '" style="width:64px;height:64px;border-radius:20px">' + img('Speaker high volume') + '</button>' : '') +
    '<button class="big ' + (ok ? 'ok' : 'bad') + '" data-k="0" data-act="next">' + tt('continue') + '</button>';
  f.classList.remove('hidden'); numberize(); broadcast();
}
function checkSel() {
  var it = L.items[L.i]; if (!it || it.done) return;
  if (it.t === 'spell') {
    var st = it.st, got = st.letters.map(function (c, i) { return st.fixed[i] ? c : (st.fill[i] != null ? st.tiles[st.fill[i]].c : '?'); }).join('');
    var ok = got === st.letters.join('');
    it.done = true; it.result = ok ? 'ok' : 'bad';
    if (ok) { play('coin', .5); credit(true, it.w); praise(); confetti(25); } else { play('fail', .35); L.mistakes++; credit(false, it.w); if (!L.retried[L.i]) { L.retried[L.i] = 1; L.items.push({ t: 'spell', w: it.w, retry: true }); } sayWord(W(it.w)); }
    renderEx(true); showFoot(ok, it); return;
  }
  if (it.t === 'build') {
    var line = it.st.line.map(function (k) { return it.st.tiles[k].w; }).join(' ').toLowerCase(), want = it.st.want.join(' ').toLowerCase();
    var ok2 = line === want;
    it.done = true; it.result = ok2 ? 'ok' : 'bad';
    if (ok2) { play('coin', .5); credit(true, null); praise(); confetti(40); } else { play('fail', .35); L.mistakes++; credit(false, null); }
    renderEx(true);
    var f = $('#foot'); f.className = ok2 ? 'ok' : 'bad';
    var t = personal(UNITS[L.ui].phrases[it.ph][TL()]);
    f.innerHTML = '<div class="msg">' + img(ok2 ? 'Party popper' : 'Parrot') + '<span>' + (ok2 ? esc(pick(PRAISE[uiMain()])) : esc(tx('almost')) + ' <b>' + esc(t) + '</b>') + '</span></div>' +
      '<button class="big ' + (ok2 ? 'ok' : 'bad') + '" data-k="0" data-act="next">' + tt('continue') + '</button>';
    f.classList.remove('hidden'); numberize(); broadcast();
    if (!ok2) speak([{ t: t, l: TL() }]);
    return;
  }
  if (it.sel) judge(it.sel);
}
function next() {
  if (!L) return;
  stopSpeak();
  var it = L.items[L.i];
  if (it && it.t === 'intro') { /* ver una palabra no es turno */ }
  L.i++;
  if (L.players.length > 1 && it && it.t !== 'intro' && it.t !== 'phraseIntro') L.turn++;
  play('whoosh', .3);
  if (L.i >= L.items.length) return finishLesson();
  renderEx();
}

/* ================= FIN DE LECCIÓN ================= */
var R = null;
function finishLesson() {
  stopSpeak();
  var stars = L.mistakes <= 1 ? 3 : L.mistakes <= 3 ? 2 : 1;
  var ach = [], chest = false;
  L.players.forEach(function (id) {
    var p = S.profiles[id]; if (!p) return;
    var xp = (L.xp[id] || 0) + 10, coins = 5 + stars * 5;
    p.xp = (p.xp || 0) + xp; p.coins = (p.coins || 0) + coins; touchDay(p); p.dayXp = (p.dayXp || 0) + xp;
    if (L.kind === 'node') { var k = lk(L.ui, L.ni); p.lessons[k] = Math.max(p.lessons[k] || 0, stars); }
    if (stars === 3 && L.mistakes === 0) p.perfect = (p.perfect || 0) + 1;
    if (p.dayXp >= GOAL[p.level || 0] && p.goalDone !== today()) { p.goalDone = today(); chest = true; p.coins += 20; }
    checkAch(p).forEach(function (a) { ach.push({ a: a, p: p }); });
  });
  save();
  R = { stars: stars, L: L, ach: ach, chest: chest };
  var u = UNITS[L.ui];
  if (L.kind === 'node' && L.ni === u.nodes.length - 1 && mapUnit < UNITS.length - 1) mapUnit = L.ui; // se queda para ver la corona
  L = null;
  renderResults(); show('results');
  play('applause', .5); play(stars === 3 ? 'fireworks' : 'confetti', .5); confetti(140);
  speak([{ t: pick(PRAISE[uiMain()]), l: uiMain() }]);
  setTimeout(function () { if (cur !== 'results') return; if (R && R.chest) showChest(); else if (R && R.ach.length) showAch(); }, 1600);
}
function checkAch(p) {
  var got = [], n = wordsKnown(p), gold = Object.keys(p.gold).length;
  var bossDone = UNITS.some(function (u, ui) { return done(p, ui, u.nodes.length - 1); });
  var allDone = UNITS.every(function (u, ui) { return done(p, ui, u.nodes.length - 1); });
  var princ = UNITS.map(function (u, ui) { return u.id === 'princess' ? done(p, ui, u.nodes.length - 1) : false; }).some(Boolean);
  var test = { first: Object.keys(p.lessons).length >= 1, w10: n >= 10, w50: n >= 50, w100: n >= 100, perfect: (p.perfect || 0) >= 1, s3: p.streak >= 3, s7: p.streak >= 7, p10: (p.pron || 0) >= 10, p50: (p.pron || 0) >= 50, boss: bossDone, royal: princ, g10: gold >= 10, all: allDone };
  ACH.forEach(function (a) { if (test[a.id] && !p.ach[a.id]) { p.ach[a.id] = Date.now(); got.push(a); } });
  return got;
}
function renderResults() {
  if (!R) return;
  var Lr = R.L, u = UNITS[Lr.ui], isBoss = Lr.kind === 'node' && u.nodes[Lr.ni].t === 'boss';
  var tot = Lr.players.reduce(function (a, id) { return a + (Lr.ok[id] || 0); }, 0);
  var h = img(isBoss ? 'Trophy' : S.princess ? 'Crown' : 'Parrot', 'pic') +
    '<h1 class="title" style="font-size:clamp(34px,7vmin,64px)">' + tt(isBoss ? 'bossDone' : 'lessonDone') + '</h1>' +
    '<div class="stars">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < R.stars ? '' : 'off') + '" style="animation-delay:' + (.3 + i * .25) + 's">⭐</i>'; }).join('') + '</div>';
  if (Lr.players.length > 1) {
    var rank = Lr.players.slice().sort(function (a, b) { return (Lr.xp[b] || 0) - (Lr.xp[a] || 0); });
    var order = rank.length >= 3 ? [rank[1], rank[0], rank[2]] : rank.length === 2 ? [rank[1], rank[0]] : rank;
    h += '<div class="podium">' + order.map(function (id) { var p = S.profiles[id], pos = rank.indexOf(id); return '<div><span class="av">' + avHtml(p.av) + '</span>' + esc(p.name) + '<span>' + (Lr.xp[id] || 0) + ' XP</span><span class="blk" style="height:' + (pos === 0 ? 110 : pos === 1 ? 80 : 56) + 'px">' + ['🥇', '🥈', '🥉'][pos] + '</span></div>'; }).join('') + '</div>';
    rank.slice(3).forEach(function (id) { var p = S.profiles[id]; h += '<div class="sub">' + esc(p.name) + ' · ' + (Lr.xp[id] || 0) + ' XP</div>'; });
  } else {
    var id0 = Lr.players[0];
    h += '<div class="resRow"><div class="resBox"><b>+' + ((Lr.xp[id0] || 0) + 10) + '</b>XP</div><div class="resBox"><b>+' + (5 + R.stars * 5) + '</b>' + img('Coin', '').replace('<img', '<img style="width:26px;height:26px;vertical-align:middle"') + '</div><div class="resBox"><b>' + tot + '</b>' + tt('correct') + '</div>' + (Lr.maxCombo >= 3 ? '<div class="resBox"><b>🔥' + Lr.maxCombo + '</b>combo</div>' : '') + '</div>';
  }
  var stk = Lr.newW.concat(Lr.gold.filter(function (x) { return Lr.newW.indexOf(x) < 0; }));
  if (stk.length) h += '<div class="sub">' + tt('newStickers') + '</div><div class="stk">' + stk.map(function (id) { return cardHtml(W(id), lead(), true); }).join('') + '</div>';
  h += '<div class="row" style="margin-top:10px"><button class="big" data-k="0" data-act="oneMore">' + tt('oneMore') + ' ▶</button><button class="btn nk" data-act="toMap">' + img(u.icon) + tt('toMap') + '</button></div>';
  $('#results').innerHTML = h;
}
function showChest() {
  play('sting', .5);
  openOv(function () { return '<h2>' + tt('goalReached') + '</h2>' + img('Wrapped gift', 'chest') + '<div class="sub">+20 🪙</div><button class="big" data-k="0" data-act="chestOk">' + tt('openChest') + '</button>'; });
}
function showAch() {
  var x = R.ach.shift(); if (!x) return;
  play('sparklebig', .6); confetti(60);
  openOv(function () { return '<h2>🏅 ' + tt('achievement') + '</h2>' + img(x.a.img.replace(/-/g, ' '), 'chest') + '<h2 class="title">' + esc(x.a[uiMain()]) + '</h2><div class="sub">' + esc(x.a.d[uiMain()]) + ' · ' + esc(x.p.name) + '</div><button class="big" data-k="0" data-act="achOk">' + tt('continue') + '</button>'; });
}
function oneMore() {
  var p = lead(); var nx = nextNode(p);
  if (nx) { mapUnit = nx.ui; startLesson(nx.ui, nx.ni); } else startLesson(0, 0, 'review');
}

/* ================= ÁLBUM ================= */
var albumTab = 'stk';
function cardHtml(w, p, fresh) {
  var r = p && p.words[w.id], gold = p && p.gold[w.id];
  if (!r && !fresh) return '<button class="card no">' + img(w.img) + '?</button>';
  var lv = r ? Math.min(5, r.s) : 0;
  return '<button class="card' + (gold ? ' gold' : '') + '" data-act="cardSay" data-id="' + w.id + '">' + img(w.img) + '<b>' + esc(wt(w)) + '</b><div class="ws">' + esc(wn(w)) + '</div><div class="lv">' + '★'.repeat(lv) + '<span style="opacity:.25">' + '★'.repeat(5 - lv) + '</span></div></button>';
}
function renderAlbum() {
  var p = lead() || Object.keys(S.profiles).map(function (k) { return S.profiles[k]; })[0];
  if (!p) { $('#album').innerHTML = '<p class="sub">' + tt('createFirst') + '</p>'; return; }
  var n = wordsKnown(p), g = Object.keys(p.gold).length, cost = 30;
  var h = '<h1 class="title" style="font-size:clamp(30px,6vmin,54px)">' + img('Open book', '').replace('<img', '<img style="width:1em;height:1em;vertical-align:-6px"') + ' ' + tt('album') + ' · ' + esc(p.name) + '</h1>' +
    '<div class="tabs"><button class="btn nk' + (albumTab === 'stk' ? ' on' : '') + '" data-act="tab" data-t="stk">' + tt('stickers') + ' ' + n + '/' + ALL.length + '</button><button class="btn nk' + (albumTab === 'ach' ? ' on' : '') + '" data-act="tab" data-t="ach">🏅 ' + tt('achievements') + ' ' + Object.keys(p.ach).length + '/' + ACH.length + '</button></div>';
  if (albumTab === 'stk') {
    h += '<div class="row"><span class="stat">' + img('Coin') + (p.coins || 0) + '</span><span class="stat">✨ ' + g + '</span><button class="big" data-k="0" data-act="pack" style="font-size:clamp(18px,3.4vmin,28px)">' + img('Wrapped gift', '').replace('<img', '<img style="width:1em;height:1em;vertical-align:-4px"') + ' ' + tt('pack') + ' · ' + esc(tx('packCost', { n: cost })) + '</button></div><div class="albumGrid">';
    UNITS.forEach(function (u) { h += '<div class="albumUnit"><h3>' + img(u.icon) + esc(u[uiMain()]) + (S.ui === 'both' ? ' · ' + esc(u.en) : '') + ' <small style="opacity:.7">' + u.words.filter(function (w) { return p.words[w.id]; }).length + '/' + u.words.length + '</small></h3><div class="cards">' + u.words.map(function (w) { return cardHtml(w, p); }).join('') + '</div></div>'; });
    h += '</div>';
  } else {
    h += '<div class="achGrid">' + ACH.map(function (a) { var got = p.ach[a.id]; return '<div class="ach' + (got ? '' : ' no') + '">' + img(a.img.replace(/-/g, ' ')) + '<div><b>' + esc(a[uiMain()]) + '</b><small>' + esc(a.d[uiMain()]) + '</small></div></div>'; }).join('') + '</div>';
  }
  $('#album').innerHTML = h;
}
function openPack() {
  var p = lead(); if (!p) return; var cost = 30;
  var cand = Object.keys(p.words).filter(function (id) { return !p.gold[id] && WORDS[id]; });
  if ((p.coins || 0) < cost) { play('fail', .4); toast(esc(tx('noCoins')), 2600); return; }
  if (!cand.length) { toast(tt('reviewNeed')); return; }
  p.coins -= cost; var got = shuffle(cand).slice(0, 3); got.forEach(function (id) { p.gold[id] = 1; }); save();
  play('popper', .6); confetti(100);
  var a = checkAch(p);
  openOv(function () { return '<h2>✨ ' + tt('gold') + '</h2><div class="stk">' + got.map(function (id) { return cardHtml(W(id), p); }).join('') + '</div><button class="big" data-k="0" data-act="packOk">' + tt('continue') + '</button>'; });
  setTimeout(function () { got.forEach(function (id, i) { setTimeout(function () { sayWord(W(id)); }, i * 1200); }); }, 400);
  if (a.length) { R = R || { ach: [] }; a.forEach(function (x) { R.ach.push({ a: x, p: p }); }); }
}

/* ================= AJUSTES ================= */
function renderSettings() {
  var yn = function (v) { return v ? '✅ ' + tx('on') : '⬜ ' + tx('off'); };
  var vName = function (l) { var v = bestVoice(l); return v ? v.name.replace(/Microsoft |Google |\(.*\)/g, '').trim() + ' · ' + v.lang : tx('noVoice'); };
  var h = '<h1 class="title" style="font-size:clamp(30px,6vmin,54px)">⚙️ ' + tt('settings') + '</h1><div class="setList">' +
    '<div class="setRow"><span>' + tt('learnWhat') + '</span><button class="btn nk' + (S.target === 'en' ? ' on' : '') + '" data-act="target" data-l="en">🇬🇧 ' + tt('learnEn') + '</button><button class="btn nk' + (S.target === 'es' ? ' on' : '') + '" data-act="target" data-l="es">🇦🇷 ' + tt('learnEs') + '</button></div>' +
    '<div class="setRow"><span>🎙️ ' + tt('voiceWho') + '</span><button class="btn nk' + (S.voiceG === 'f' ? ' on' : '') + '" data-act="voiceG" data-v="f">👩 ' + tt('female') + '</button><button class="btn nk' + (S.voiceG === 'm' ? ' on' : '') + '" data-act="voiceG" data-v="m">👨 ' + tt('male') + '</button><button class="btn nk' + (S.voiceG === 'mix' ? ' on' : '') + '" data-act="voiceG" data-v="mix">👩👨 ' + tt('mix') + '</button></div>' +
    '<div class="setRow"><span>🗣️ ' + tt('voiceEn') + '</span><button class="btn nk" data-act="voice" data-l="en">' + esc(vName('en')) + ' ▸</button><button class="btn nk" data-act="testV" data-l="en">🔊 ' + tt('test') + '</button></div>' +
    '<div class="setRow"><span>🗣️ ' + tt('voiceEs') + '</span><button class="btn nk" data-act="voice" data-l="es">' + esc(vName('es')) + ' ▸</button><button class="btn nk" data-act="testV" data-l="es">🔊 ' + tt('test') + '</button></div>' +
    '<div class="setRow"><span>🐢 ' + tt('speed') + '</span><button class="btn nk' + (!S.slowVoice ? ' on' : '') + '" data-act="speed" data-v="0">' + tt('normal') + '</button><button class="btn nk' + (S.slowVoice ? ' on' : '') + '" data-act="speed" data-v="1">' + tt('slower') + '</button></div>' +
    '<div class="setRow"><span>🎤 ' + tt('mic') + (hasSR ? '' : canRec ? ' (🎙️ ' + (uiMain() === 'en' ? 'record & compare' : 'grabar y comparar') + ')' : ' (📱)') + '</span><button class="btn nk" data-act="opt" data-o="mic">' + yn(S.mic) + '</button></div>' +
    '<div class="setRow"><span>👑 ' + tt('princess') + '</span><button class="btn nk" data-act="opt" data-o="princess">' + yn(S.princess) + '</button></div>' +
    '<div class="setRow"><span>🌙 ' + tt('night') + '</span><button class="btn nk" data-act="opt" data-o="night">' + yn(S.night) + '</button></div>' +
    '<div class="setRow"><span>🔊 ' + tt('sounds') + '</span><button class="btn nk" data-act="opt" data-o="sfx">' + yn(S.sfx) + '</button></div>' +
    '<div class="setRow"><span>🎵 ' + tt('music') + '</span><button class="btn nk" data-act="opt" data-o="music">' + yn(S.music) + '</button></div>' +
    '<div class="setRow"><span>🌐 ES / EN</span><button class="btn nk' + (S.ui === 'es' ? ' on' : '') + '" data-act="lang" data-l="es">🇦🇷 ES</button><button class="btn nk' + (S.ui === 'en' ? ' on' : '') + '" data-act="lang" data-l="en">🇬🇧 EN</button><button class="btn nk' + (S.ui === 'both' ? ' on' : '') + '" data-act="lang" data-l="both">🔁</button></div>' +
    '<div class="setRow"><span>🔓 ' + tt('unlockAll') + '</span><button class="btn nk" data-act="opt" data-o="unlockAll">' + yn(S.unlockAll) + '</button></div>' +
    '</div><button class="big" data-k="0" data-act="toMapOrStart" style="margin-top:14px">' + tt('back') + '</button>' +
    '<p class="credits">' + tt('credits') + ': dibujos 3D Fluent Emoji de Microsoft (MIT) · sonidos SFX Kit de Wyzowl vía @fastmotion/sfx (CC0) · tipografías Fredoka (OFL) y Luckiest Guy (Apache 2.0) · voz y reconocimiento del habla del propio navegador.</p>';
  $('#settings').innerHTML = h;
}
function cycleVoice(l) {
  var list = voicesFor(l); if (!list.length) { toast(esc(tx('noVoice'))); return; }
  list.sort(function (a, b) { return voiceScore(b, l) - voiceScore(a, l); });
  var cv = bestVoice(l), i = list.indexOf(cv), nv = list[(i + 1) % list.length];
  S.voices[l] = nv.voiceURI; save(); renderSettings(); numberize();
  speak([{ t: l === 'en' ? 'Hello! I am your teacher.' : '¡Hola! Soy tu maestra.', l: l }]);
}


/* ================= BOTONERA ================= */
var EXS = window.HH_EX || {};
var bSel = null;
var ESL = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'efe', g: 'ge', h: 'hache', i: 'i', j: 'jota', k: 'ka', l: 'ele', m: 'eme', n: 'ene', 'ñ': 'eñe', o: 'o', p: 'pe', q: 'cu', r: 'erre', s: 'ese', t: 'te', u: 'u', v: 've', w: 'doble ve', x: 'equis', y: 'ye', z: 'zeta' };
function letterSeg(c, l) {
  var base = c.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (c === 'ñ') base = 'ñ';
  if (l === 'es') return { k: 'l-' + (base === 'ñ' ? 'nn' : base), l: 'es', t: ESL[base] || base };
  return { k: 'l-' + base, l: 'en', t: base.toUpperCase() + '.' };
}
function bLangs() { var b = S.boardLang || TL(); return b === 'both' ? [TL(), NL()] : [b]; }
function bMain() { var b = S.boardLang || TL(); return b === 'both' ? TL() : b; }
function openBoard() { renderBoard(); show('board'); play('whoosh', .4); speak([{ t: tx('boardHi'), l: uiMain() === 'en' ? 'en' : 'es' }]); }
function boardPlay(sel, onlyLang, slow) {
  if (!sel) return;
  var langs = onlyLang ? [onlyLang] : bLangs(), segs = [];
  langs.forEach(function (l, i) {
    if (i) segs.push({ pause: 300 });
    if (sel.t === 'w') segs.push({ t: WORDS[sel.id][l], l: l, slow: slow });
    else segs.push({ t: UNITS[S.boardUnit].phrases[sel.i][l], l: l, slow: slow });
  });
  var card = $('#bCard .pic'); if (card) { card.classList.remove('bump'); void card.offsetWidth; card.classList.add('bump'); }
  if (sel.t === 'p' && langs.length === 1) return karaoke2(segs[0].t, langs[0], slow);
  return speak(segs);
}
function karaoke2(t, l, slow) {
  var words = t.split(' '), k = 0;
  var lit = function (i) { $$('#kara span').forEach(function (s) { s.classList.toggle('lit', +s.dataset.wi === i); }); };
  var tm = setInterval(function () { if (k < words.length) lit(k++); }, slow ? 600 : 330);
  return speak([{ t: t, l: l, slow: slow }]).then(function () { clearInterval(tm); lit(-1); });
}
function boardExample(l) { if (!bSel || bSel.t !== 'w' || !EXS[bSel.id]) return; var e = EXS[bSel.id]; var langs = l ? [l] : bLangs(); speak(langs.map(function (x) { return { t: e[x === 'en' ? 0 : 1], l: x }; })); }
function boardSpell(l) {
  if (!bSel || bSel.t !== 'w') return;
  var word = WORDS[bSel.id][l].toLowerCase(), segs = [], btns = $$('#bLetters [data-act="bLetter"]');
  word.split('').forEach(function (c) { if (/[a-zñáéíóúü]/.test(c)) segs.push(letterSeg(c, l)); else segs.push({ pause: 350 }); });
  segs.push({ pause: 250 }, { t: WORDS[bSel.id][l], l: l });
  var n = 0; var tm = setInterval(function () { btns.forEach(function (b, i) { b.classList.toggle('playing', i === n); }); n++; if (n > btns.length) clearInterval(tm); }, 620);
  speak(segs).then(function () { clearInterval(tm); btns.forEach(function (b) { b.classList.remove('playing'); }); });
}
function boardMic() {
  if (!bSel || !hasSR) { toast('🎤 ' + esc(tx('noMic'))); return; }
  var l = bMain(), target = bSel.t === 'w' ? WORDS[bSel.id][l] : UNITS[S.boardUnit].phrases[bSel.i][l];
  stopSpeak(); var box = $('#bMicRes'); box.innerHTML = '<div class="sub">' + tt('listening') + '</div>'; $('#bMicWrap').classList.add('on');
  listen(l).then(function (alts) {
    $('#bMicWrap').classList.remove('on');
    var r = scoreSpeech(alts, target, l);
    box.innerHTML = '<div class="stars" style="font-size:36px">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < r.stars ? '' : 'off') + '">⭐</i>'; }).join('') + '</div>' + (r.heard ? '<div class="heardBox">👂 ' + esc(r.heard) + '</div>' : '');
    if (r.stars >= 2) { play('sparkle', .5); confetti(30); speak([{ t: pick(PRAISE[uiMain()]), l: uiMain() }]); } else { play('fail', .3); speak([{ t: tx('tryAgain'), l: uiMain() }, { t: target, l: l, slow: true }]); }
  }).catch(function () { $('#bMicWrap').classList.remove('on'); box.innerHTML = ''; toast('🎤 ' + esc(tx('noMic'))); });
}
function renderBoard(keepScroll) {
  var sc = $('#board'), y = sc.scrollTop;
  var u = UNITS[S.boardUnit] || UNITS[0], bl = S.boardLang || TL(), main = bMain(), oth = main === 'en' ? 'es' : 'en';
  var flag = function (l) { return l === 'en' ? '🇬🇧' : '🇦🇷'; };
  var h = '<h1 class="title" style="font-size:clamp(28px,5.6vmin,50px)">🎛️ ' + tt('board') + '</h1>' +
    '<div class="row"><span class="sub">' + tt('soundIn') + ':</span>' +
    ['en', 'es', 'both'].map(function (l) { return '<button class="btn nk' + (bl === l ? ' on' : '') + '" data-act="bLang" data-l="' + l + '">' + (l === 'both' ? '🔁 ' + tt('bothL') : flag(l) + ' ' + esc(langName(l))) + '</button>'; }).join('') + '</div>' +
    '<div class="row"><button class="btn nk" data-act="bUnit" data-u="' + Math.max(0, S.boardUnit - 1) + '">◀</button><span class="stat">' + img(u.icon) + esc(u[uiMain()]) + '</span><button class="btn nk" data-act="bUnit" data-u="' + Math.min(UNITS.length - 1, S.boardUnit + 1) + '">▶</button></div>' +
    '<div class="bUnits">' + UNITS.map(function (x, i) { return '<button class="btn' + (i === S.boardUnit ? ' on' : '') + '" data-act="bUnit" data-u="' + i + '">' + img(x.icon) + esc(x[uiMain()]) + '</button>'; }).join('') + '</div>';
  // tarjeta de detalle
  h += '<div class="bWrap"><div id="bCard" class="bCard" style="--uc:' + u.color + '">';
  if (!bSel) h += img('Parrot', 'pic') + '<div class="q">' + tt('boardHi') + '</div>';
  else if (bSel.t === 'w') {
    var w = WORDS[bSel.id], ex = EXS[w.id];
    h += '<div class="bTop">' + img(w.img, 'pic') + '<div class="bWords"><div class="wordBig">' + esc(w[main]) + '</div><div class="wordNat">' + flag(oth) + ' ' + esc(w[oth]) + '</div>' +
      (w.sounds && main === 'en' ? '<div class="soundsLike">🗣️ ' + tt('soundsLike') + ': <b>' + esc(w.sounds) + '</b></div>' : '') + '</div></div>' +
      '<div class="row"><button class="sbtn nk" data-act="bSay" data-l="' + main + '">' + img('Speaker high volume') + '</button><button class="sbtn slow nk" data-act="bSay" data-slow="1" data-l="' + main + '">' + img('Turtle') + '</button>' +
      '<button class="sbtn oth nk" data-act="bSay" data-l="' + oth + '">' + flag(oth) + ' ' + esc(langName(oth)) + '</button>' +
      (hasSR ? '<span class="micWrap" id="bMicWrap"><button class="sbtn mic nk" data-act="bMic">' + img('Microphone') + '</button></span>' : '') + '</div><div id="bMicRes"></div>' +
      '<div class="sub">✏️ ' + tt('writes') + ' (' + esc(langName(main)) + '):</div><div class="slots" id="bLetters">' +
      w[main].split('').map(function (c) { return /[a-zñáéíóúü]/i.test(c) ? '<button class="slot f" data-act="bLetter" data-c="' + esc(c.toLowerCase()) + '" data-l="' + main + '">' + esc(c) + '</button>' : '<span class="slot sp"></span>'; }).join('') +
      '</div><button class="btn nk" data-act="bSpell" data-l="' + main + '">🔤 ' + tt('spellIt') + '</button>' +
      (w.tip && main === 'en' ? '<div class="tip">' + img('Light bulb') + '<span>' + esc(w.tip[uiMain()] || w.tip.es) + '</span></div>' : '') +
      (ex ? '<div class="bEx"><div class="sub">💬 ' + tt('example') + '</div><div class="phraseBig" style="font-size:clamp(22px,4vmin,34px)">' + esc(ex[main === 'en' ? 0 : 1]) + '</div><div class="wordNat" style="font-size:clamp(16px,3vmin,24px)">' + esc(ex[main === 'en' ? 1 : 0]) + '</div>' +
        '<div class="row"><button class="btn nk" data-act="bEx" data-l="' + main + '">🔊 ' + flag(main) + '</button><button class="btn nk" data-act="bEx" data-l="' + oth + '">🔊 ' + flag(oth) + '</button></div></div>' : '');
  } else {
    var ph = u.phrases[bSel.i];
    h += img('Parrot', 'pic') + '<div class="phraseBig" id="kara">' + ph[main].split(' ').map(function (x, i) { return '<span data-wi="' + i + '">' + esc(x) + '</span>'; }).join(' ') + '</div><div class="wordNat">' + flag(oth) + ' ' + esc(ph[oth]) + '</div>' +
      '<div class="row"><button class="sbtn nk" data-act="bSay" data-l="' + main + '">' + img('Speaker high volume') + '</button><button class="sbtn slow nk" data-act="bSay" data-slow="1" data-l="' + main + '">' + img('Turtle') + '</button><button class="sbtn oth nk" data-act="bSay" data-l="' + oth + '">' + flag(oth) + ' ' + esc(langName(oth)) + '</button>' +
      (hasSR ? '<span class="micWrap" id="bMicWrap"><button class="sbtn mic nk" data-act="bMic">' + img('Microphone') + '</button></span>' : '') + '</div><div id="bMicRes"></div>';
  }
  h += '</div><div class="bRight">';
  // botonera
  h += '<div class="pads">' + u.words.map(function (w) { return '<button class="pad nk' + (bSel && bSel.id === w.id ? ' on' : '') + '" style="--uc:' + u.color + '" data-act="bPad" data-id="' + w.id + '">' + img(w.img) + '<b>' + esc(w[main]) + '</b>' + (bl === 'both' ? '<small>' + esc(w[oth]) + '</small>' : '') + '</button>'; }).join('') + '</div>' +
    '<h3 class="bH3">💬 ' + tt('phrasesTab') + '</h3><div class="pads wide">' + u.phrases.map(function (p, i) { return '<button class="pad ph nk' + (bSel && bSel.t === 'p' && bSel.i === i ? ' on' : '') + '" style="--uc:' + u.color + '" data-act="bPh" data-i="' + i + '"><b>' + esc(p[main]) + '</b>' + (bl === 'both' ? '<small>' + esc(p[oth]) + '</small>' : '') + '</button>'; }).join('') + '</div></div></div>' +
    '<button class="big" data-k="0" data-act="toMapOrStart" style="margin:18px 0">' + tt('back') + '</button>';
  sc.innerHTML = h;
  if (keepScroll) sc.scrollTop = y;
}


/* ================= GRAMÁTICA ================= */
var GR = (window.HH_G || {}).GRAMMAR || [], OPP = (window.HH_G || {}).OPP || [];
var gTopic = null, gQuiz = null, gShow = {};
function openGrammar() { gTopic = null; gQuiz = null; renderGrammar(); show('grammar'); play('whoosh', .4); }
function both(o) { if (S.ui === 'both') return esc(o.es) + '<span class="tb">' + esc(o.en) + '</span>'; return esc(o[uiMain()]); }
function renderGrammar() {
  var p = lead(), best = (p && p.gram) || {}, h;
  if (!gTopic) {
    h = '<h1 class="title" style="font-size:clamp(28px,5.6vmin,50px)">' + img('Graduation cap', '').replace('<img', '<img style="width:1em;height:1em;vertical-align:-6px"') + ' ' + tt('grammar') + '</h1><p class="sub">' + tt('gramHi') + '</p>' +
      '<div class="gList">' + GR.map(function (t, i) { var b = best[t.id] || 0; return '<button class="gItem nk" data-act="gOpen" data-i="' + i + '">' + img(t.icon) + '<span><b>' + (i + 1) + '. ' + both(t) + '</b><small>' + '⭐'.repeat(b) + '<span style="opacity:.3">' + '⭐'.repeat(3 - b) + '</span></small></span></button>'; }).join('') + '</div>' +
      '<button class="big" data-k="0" data-act="toMapOrStart" style="margin:16px 0">' + tt('back') + '</button>';
    $('#grammar').innerHTML = h; return;
  }
  var t = GR[gTopic], xl = S.ui === 'en' ? t.x.en : t.x.es;
  if (gQuiz) return renderGQuiz(t);
  h = '<div class="gHead">' + img(t.icon, 'pic sm') + '<h1 class="title" style="font-size:clamp(26px,5vmin,46px)">' + both(t) + '</h1></div>' +
    '<div class="gBox"><div class="gBoxH"><b>📘 ' + tt('howWorks') + '</b><button class="btn nk" data-act="gExpl">🔊 ' + tt('listenExpl') + '</button></div>' +
    xl.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + (S.ui === 'both' ? t.x.en.map(function (x) { return '<p class="tbp">' + esc(x) + '</p>'; }).join('') : '') + '</div>' +
    '<div class="gTable">' + t.t.map(function (r, i) { return '<button class="gRow nk" data-act="gSayT" data-i="' + i + '"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span><i>🔊</i></button>'; }).join('') + '</div>' +
    '<h3 class="bH3">💬 ' + tt('examples') + '</h3><div class="gEx">' + t.ex.map(function (e, i) {
      var shown = gShow[t.id + i];
      return '<div class="gExC"><div class="gEn">' + esc(e[0]) + '</div>' + (shown ? '<div class="gEs">🇦🇷 ' + esc(e[1]) + '</div>' : '') +
        '<div class="row"><button class="sbtn nk" data-act="gSay" data-i="' + i + '" data-l="en" style="width:58px;height:58px;border-radius:18px">' + img('Speaker high volume') + '</button>' +
        '<button class="sbtn slow nk" data-act="gSay" data-i="' + i + '" data-l="en" data-slow="1" style="width:50px;height:50px">' + img('Turtle') + '</button>' +
        '<button class="btn nk" data-act="gTr" data-i="' + i + '">' + (shown ? '🔊 🇦🇷' : '👁️ ' + tt('translate')) + '</button>' +
        (hasSR ? '<button class="btn nk" data-act="gMic" data-i="' + i + '">🎤 ' + tt('sayIt') + '</button>' : '') + '</div><div class="gRes" id="gRes' + i + '"></div></div>';
    }).join('') + '</div>' +
    '<div class="row" style="margin:14px 0"><button class="big" data-k="0" data-act="gPractice">✏️ ' + tt('practice') + '</button><button class="btn nk" data-act="gBack">' + tt('back') + '</button></div>';
  $('#grammar').innerHTML = h;
}
function renderGQuiz(t) {
  var Q = gQuiz, q = t.q[Q.i];
  if (!q) {
    var stars = Q.bad === 0 ? 3 : Q.bad <= 1 ? 2 : 1, p = lead();
    if (!Q.saved && p) { Q.saved = 1; p.gram = p.gram || {}; p.gram[t.id] = Math.max(p.gram[t.id] || 0, stars); p.coins = (p.coins || 0) + 5 + stars * 3; p.xp = (p.xp || 0) + 15; touchDay(p); p.dayXp = (p.dayXp || 0) + 15; save(); play('applause', .5); confetti(100); }
    $('#grammar').innerHTML = img('Graduation cap', 'pic') + '<h1 class="title">' + both(t) + '</h1><div class="stars">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < stars ? '' : 'off') + '">⭐</i>'; }).join('') + '</div>' +
      '<div class="resRow"><div class="resBox"><b>+' + (5 + stars * 3) + '</b>🪙</div></div><div class="row"><button class="big" data-k="0" data-act="gNextTopic">' + tt('continue') + ' ▶</button><button class="btn nk" data-act="gBack">' + tt('back') + '</button></div>';
    return;
  }
  var h = '<div class="bar" style="width:min(600px,90vw);flex:none"><i style="width:' + (Q.i / t.q.length * 100) + '%"></i></div>' +
    '<div class="q">✏️ ' + both(t) + '</div><div class="phraseBig">' + esc(q.q).replace('___', '<span class="blank">' + (Q.done ? esc(q.o[q.a]) : '___') + '</span>') + '</div>' +
    '<div class="opts txt n' + q.o.length + '">' + q.o.map(function (o, i) { var c = Q.done ? (i === q.a ? ' good' : i === Q.pick ? ' wrong' : ' dim') : ''; return '<button class="opt' + c + '" data-k="' + (i + 1) + '" data-act="gAns" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div>';
  if (Q.done) h += '<div class="row"><button class="sbtn nk" data-act="gSayQ" style="width:64px;height:64px;border-radius:20px">' + img('Speaker high volume') + '</button><button class="big ' + (Q.ok ? 'ok' : 'bad') + '" data-k="0" data-act="gQNext">' + tt('continue') + '</button></div>';
  $('#grammar').innerHTML = h;
}
function gAnswer(i) {
  var t = GR[gTopic], Q = gQuiz, q = t.q[Q.i]; if (Q.done) return;
  Q.done = true; Q.pick = i; Q.ok = i === q.a;
  if (Q.ok) { play('coin', .5); confetti(25); } else { play('fail', .35); Q.bad++; }
  renderGrammar(); numberize(); broadcast();
  speak([{ k: 'gq-' + t.id + '-' + Q.i, t: q.s, l: 'en' }]);
}

/* ================= MINI-JUEGOS ================= */
var MG = null, bubT = null;
function openGames() { stopGame(); MG = null; renderGames(); show('games'); play('whoosh', .4); }
function stopGame() { clearInterval(bubT); bubT = null; if (MG && MG.timer) clearInterval(MG.timer); }
function gameBest(k) { var p = lead(); return p && p.best ? (p.best[k] || 0) : 0; }
function setBest(k, v) { var p = lead(); if (!p) return false; p.best = p.best || {}; var nb = v > (p.best[k] || 0); if (nb) p.best[k] = v; save(); return nb; }
function payCoins(n) { var p = lead(); if (p) { p.coins = (p.coins || 0) + n; p.xp = (p.xp || 0) + n; touchDay(p); p.dayXp = (p.dayXp || 0) + n; save(); } }
function renderGames() {
  var h;
  if (!MG) {
    h = '<h1 class="title" style="font-size:clamp(28px,5.6vmin,50px)">' + img('Joystick', '').replace('<img', '<img style="width:1em;height:1em;vertical-align:-6px"') + ' ' + tt('games') + '</h1>' +
      '<div class="gmList">' +
      [['opp', 'Left-right arrow', 'gOpp', 'gOppD', '#ff7f50'], ['mem', 'Brain', 'gMem', 'gMemD', '#b06ae0'], ['bub', 'Bubbles', 'gBub', 'gBubD', '#00a8ff']].map(function (g, i) {
        return '<button class="gmCard nk" style="--uc:' + g[4] + '" data-act="mgStart" data-g="' + g[0] + '">' + img(g[1]) + '<b>' + tt(g[2]) + '</b><small>' + tt(g[3]) + '</small><span class="mini">🏆 ' + tt('record') + ': ' + gameBest(g[0]) + '</span></button>';
      }).join('') + '</div><button class="big" data-k="0" data-act="toMapOrStart" style="margin:16px 0">' + tt('back') + '</button>';
    $('#games').innerHTML = h; return;
  }
  if (MG.g === 'opp') return renderOpp();
  if (MG.g === 'mem') return renderMem();
  if (MG.g === 'bub') return renderBub();
}
function mgStart(g) {
  stopGame();
  if (g === 'opp') { var rounds = []; shuffle(OPP.map(function (o, i) { return i; })).forEach(function (i) { rounds.push({ i: i, side: rnd(2) }); }); MG = { g: g, rounds: rounds, r: 0, score: 0, done: false, list: false }; play('start', .5); renderGames(); oppAsk(); }
  if (g === 'mem') {
    var p = lead(), known = p ? Object.keys(p.words).filter(function (id) { return WORDS[id]; }) : [];
    var pool = known.length >= 6 ? shuffle(known) : shuffle(UNITS[0].words.concat(UNITS[1].words, UNITS[2].words).map(function (w) { return w.id; }));
    var n = lvl() === 0 ? 4 : 6, ids = pool.slice(0, n), cards = [];
    ids.forEach(function (id) { cards.push({ id: id, kind: 'img' }, { id: id, kind: 'txt' }); });
    var pl = S.roster.slice(); if (!pl.length) pl = [null];
    MG = { g: g, cards: shuffle(cards), open: [], got: {}, turn: 0, players: pl, pts: {}, tries: 0, lock: false };
    pl.forEach(function (id) { MG.pts[id] = 0; });
    play('start', .5); renderGames(); speak([{ t: tx('memHi'), l: uiMain() }]);
  }
  if (g === 'bub') { MG = { g: g, score: 0, left: 60, bubbles: [], target: null, seq: 0, over: false, miss: 0 }; play('start', .5); renderGames(); bubNextTarget(); bubT = setInterval(bubTick, 900); MG.timer = setInterval(function () { if (!MG || MG.g !== 'bub' || MG.over) return; MG.left--; var e = $('#bubTime'); if (e) e.textContent = MG.left; if (MG.left <= 0) bubEnd(); }, 1000); }
  numberize(); broadcast();
}
/* --- Opuestos --- */
function oppPair(r) { var o = OPP[r.i]; return { a: o[r.side], b: o[1 - r.side], s: o[2], i: r.i }; }
function oppAsk() { var r = MG.rounds[MG.r]; if (!r) return; var pr = oppPair(r); speak([{ k: 'o-' + pr.a[0], t: TL() === 'en' ? pr.a[0] : pr.a[1], l: TL() }, { pause: 250 }, { t: tx('oppQ'), l: uiMain() }]); }
function renderOpp() {
  var h, L2 = TL();
  if (MG.list) {
    h = '<h1 class="title">↔️ ' + tt('gOpp') + '</h1><div class="oppList">' + OPP.map(function (o, i) {
      return '<div class="oppRow">' + [o[0], o[1]].map(function (w) { return '<button class="pad nk" style="--uc:#ff7f50" data-act="oppSay" data-w="' + esc(w[0]) + '">' + img(w[2]) + '<b>' + esc(L2 === 'en' ? w[0] : w[1]) + '</b><small>' + esc(L2 === 'en' ? w[1] : w[0]) + '</small></button>'; }).join('<span class="oppVs">↔️</span>') +
        '<button class="btn nk" data-act="oppSent" data-i="' + i + '">💬 🔊</button></div>';
    }).join('') + '</div><button class="big" data-k="0" data-act="oppList">' + tt('back') + '</button>';
    $('#games').innerHTML = h; return;
  }
  var r = MG.rounds[MG.r];
  if (!r) {
    var nb = setBest('opp', MG.score); payCoins(MG.score);
    h = img('Trophy', 'pic') + '<h1 class="title">' + tt('gOpp') + '</h1><div class="resRow"><div class="resBox"><b>' + MG.score + '/' + MG.rounds.length + '</b>' + tt('score') + '</div><div class="resBox"><b>+' + MG.score + '</b>🪙</div>' + (nb ? '<div class="resBox"><b>🏆</b>' + tt('record') + '!</div>' : '') + '</div>' +
      '<div class="row"><button class="big" data-k="0" data-act="mgStart" data-g="opp">' + tt('again2') + '</button><button class="btn nk" data-act="mgMenu">' + tt('back') + '</button></div>';
    $('#games').innerHTML = h; play('applause', .5); confetti(120); return;
  }
  var pr = oppPair(r);
  if (!MG.opts || MG.optR !== MG.r) {
    var others = shuffle(OPP.map(function (o, i) { return i; }).filter(function (i) { return i !== r.i; })).slice(0, lvl() === 0 ? 1 : 2).map(function (i) { return OPP[i][rnd(2)]; });
    MG.opts = shuffle([pr.b].concat(others)); MG.optR = MG.r; MG.pick = null;
  }
  var wl = function (w) { return L2 === 'en' ? w[0] : w[1]; }, wo = function (w) { return L2 === 'en' ? w[1] : w[0]; };
  h = '<div class="hud"><span class="stat">↔️ ' + (MG.r + 1) + '/' + MG.rounds.length + '</span><span class="stat">⭐ ' + MG.score + '</span><button class="btn nk" data-act="oppList">📖 ' + tt('seeAll') + '</button></div>' +
    '<div class="oppStage"><button class="oppCard nk" data-act="oppSay" data-w="' + esc(pr.a[0]) + '">' + img(pr.a[2]) + '<b>' + esc(wl(pr.a)) + '</b><small>' + esc(wo(pr.a)) + '</small></button>' +
    '<div class="oppVs big2">↔️</div>' +
    (MG.pick != null ? '<button class="oppCard on nk" data-act="oppSay" data-w="' + esc(pr.b[0]) + '">' + img(pr.b[2]) + '<b>' + esc(wl(pr.b)) + '</b><small>' + esc(wo(pr.b)) + '</small></button>' : '<div class="oppCard q2">?</div>') + '</div>' +
    '<div class="q">' + tt('oppQ') + '</div>';
  if (MG.pick == null) h += '<div class="opts n' + MG.opts.length + '">' + MG.opts.map(function (w, i) { return '<button class="opt" data-k="' + (i + 1) + '" data-act="oppAns" data-i="' + i + '">' + img(w[2]) + '</button>'; }).join('') + '</div>';
  else h += '<div class="gExC" style="max-width:760px"><div class="gEn">' + esc(L2 === 'en' ? pr.s[0] : pr.s[1]) + '</div><div class="gEs">' + esc(L2 === 'en' ? pr.s[1] : pr.s[0]) + '</div></div>' +
    '<div class="row"><button class="btn nk" data-act="oppSent" data-i="' + pr.i + '">💬 🔊</button><button class="big ' + (MG.okLast ? 'ok' : 'bad') + '" data-k="0" data-act="oppNext">' + tt('continue') + '</button></div>';
  $('#games').innerHTML = h;
}
function oppAnswer(i) {
  var r = MG.rounds[MG.r], pr = oppPair(r), w = MG.opts[i]; if (MG.pick != null) return;
  MG.pick = i; MG.okLast = w === pr.b;
  if (MG.okLast) { MG.score++; play('coin', .5); confetti(40); } else play('fail', .35);
  renderGames(); numberize(); broadcast();
  var L2 = TL();
  speak([{ k: 'o-' + pr.a[0], t: L2 === 'en' ? pr.a[0] : pr.a[1], l: L2 }, { pause: 200 }, { k: 'o-' + pr.b[0], t: L2 === 'en' ? pr.b[0] : pr.b[1], l: L2 }, { pause: 400 }, { k: 'os-' + pr.i, t: pr.s[L2 === 'en' ? 0 : 1], l: L2 }]);
}
/* --- Memoria --- */
function renderMem() {
  var M = MG, all = Object.keys(M.got).length === M.cards.length / 2;
  var h = '<div class="hud">' + M.players.map(function (id, i) { var p = id ? S.profiles[id] : null; return '<span class="stat' + (i === M.turn && M.players.length > 1 ? ' turnOn' : '') + '">' + (p ? '<span class="av">' + avHtml(p.av) + '</span>' + esc(p.name) : '🧠') + ' · ' + M.pts[id] + '</span>'; }).join('') + '</div>' +
    '<div class="memGrid n' + M.cards.length + '">' + M.cards.map(function (c, i) {
      var up = M.open.indexOf(i) >= 0 || M.got[c.id], w = WORDS[c.id];
      return '<button class="mem' + (up ? ' up' : '') + (M.got[c.id] ? ' got' : '') + '" data-k="' + (i + 1) + '" data-act="memFlip" data-i="' + i + '">' + (up ? (c.kind === 'img' ? img(w.img) : '<b>' + esc(wt(w)) + '</b>') : '<span class="back">?</span>') + '</button>';
    }).join('') + '</div>';
  if (all) {
    var best = Math.max.apply(null, M.players.map(function (id) { return M.pts[id]; })), win = M.players.filter(function (id) { return M.pts[id] === best; });
    var nb = setBest('mem', M.pts[M.players[0]] || 0);
    h += '<div class="q">' + (M.players.length > 1 ? (win.length > 1 ? tt('tie') : esc(tx('winner', { name: S.profiles[win[0]].name }))) : '🎉 ' + M.cards.length / 2 + ' ' + tt('pairs')) + (nb ? ' 🏆' : '') + '</div>' +
      '<div class="row"><button class="big" data-k="0" data-act="mgStart" data-g="mem">' + tt('again2') + '</button><button class="btn nk" data-act="mgMenu">' + tt('back') + '</button></div>';
  }
  $('#games').innerHTML = h;
}
function memFlip(i) {
  var M = MG, c = M.cards[i]; if (M.lock || M.got[c.id] || M.open.indexOf(i) >= 0) return;
  M.open.push(i); play('popsmall', .4); sayWord(WORDS[c.id]);
  if (M.open.length === 2) {
    var a = M.cards[M.open[0]], b = M.cards[M.open[1]];
    if (a.id === b.id) {
      M.got[a.id] = 1; M.pts[M.players[M.turn]]++; M.open = []; play('coin', .5); confetti(30);
      if (Object.keys(M.got).length === M.cards.length / 2) { payCoins(M.cards.length / 2 * 2); setTimeout(function () { play('applause', .5); confetti(120); }, 300); }
    } else {
      M.lock = true;
      setTimeout(function () { M.open = []; M.lock = false; M.turn = (M.turn + 1) % M.players.length; if (MG === M) { renderGames(); numberize(); broadcast(); var pp = S.profiles[M.players[M.turn]]; if (M.players.length > 1 && pp) toast(esc(tx('yourTurn', { name: pp.name })), 1400); } }, 1300);
    }
  }
  renderGames(); numberize(); broadcast();
}
/* --- Burbujas --- */
var BUB_COL = ['#ff7ac6', '#3fa7ff', '#2fd27a', '#ffb020', '#b06ae0', '#ff5b6b'];
function bubPool() { var p = lead(), known = p ? Object.keys(p.words).filter(function (id) { return WORDS[id]; }) : []; return known.length >= 6 ? known : UNITS[0].words.concat(UNITS[1].words).map(function (w) { return w.id; }); }
function bubNextTarget() { var pool = bubPool(); MG.target = pick(pool); var e = $('#bubWord'); if (e) e.textContent = lvl() === 0 ? '🔊' : wt(WORDS[MG.target]); sayWord(WORDS[MG.target]); MG.needTarget = 2; }
function renderBub() {
  if (MG.over) {
    var nb = setBest('bub', MG.score); payCoins(Math.ceil(MG.score / 2));
    $('#games').innerHTML = img('Bubbles', 'pic') + '<h1 class="title">' + tt('gBub') + '</h1><div class="resRow"><div class="resBox"><b>' + MG.score + '</b>' + tt('score') + '</div><div class="resBox"><b>+' + Math.ceil(MG.score / 2) + '</b>🪙</div>' + (nb ? '<div class="resBox"><b>🏆</b>' + tt('record') + '!</div>' : '') + '</div>' +
      '<div class="row"><button class="big" data-k="0" data-act="mgStart" data-g="bub">' + tt('again2') + '</button><button class="btn nk" data-act="mgMenu">' + tt('back') + '</button></div>';
    return;
  }
  $('#games').innerHTML = '<div class="hud"><span class="stat">⏱️ <span id="bubTime">' + MG.left + '</span></span><span class="stat">⭐ <span id="bubScore">' + MG.score + '</span></span><button class="btn nk" data-act="bubSay">🔊 <span id="bubWord">' + (lvl() === 0 ? '🔊' : esc(wt(WORDS[MG.target] || ALL[0]))) + '</span></button></div><div id="bubField"></div>';
  MG.bubbles = [];
}
function bubTick() {
  if (!MG || MG.g !== 'bub' || MG.over) return;
  var f = $('#bubField'); if (!f) return;
  var pool = bubPool(), id = MG.needTarget-- > 0 || Math.random() < .35 ? MG.target : pick(pool);
  var b = document.createElement('button'); b.className = 'bub'; b.dataset.act = 'bubPop'; b.dataset.id = id;
  var n = ++MG.seq; b.dataset.k = String((n % 9) + 1);
  b.style.left = (5 + Math.random() * 78) + '%'; b.style.setProperty('--c', pick(BUB_COL));
  var dur = Math.max(5, 9 - (60 - MG.left) / 15); b.style.animationDuration = dur + 's';
  b.innerHTML = img(WORDS[id].img) + '<span class="kb">' + b.dataset.k + '</span>';
  // no repetir número con una burbuja visible
  $$('.bub', f).forEach(function (o) { if (o.dataset.k === b.dataset.k) o.remove(); });
  f.appendChild(b); setTimeout(function () { if (b.parentNode) b.remove(); }, dur * 1000);
}
function bubPop(el) {
  if (!MG || MG.over) return;
  var ok = el.dataset.id === MG.target;
  var r = el.getBoundingClientRect(); el.classList.add('pop'); setTimeout(function () { el.remove(); }, 250);
  if (ok) { MG.score += 2; play('pop', .6); confetti(25, r.left + r.width / 2, r.top + r.height / 2); bubNextTarget(); }
  else { MG.score = Math.max(0, MG.score - 1); play('fail', .3); sayWord(WORDS[el.dataset.id]); }
  var e = $('#bubScore'); if (e) e.textContent = MG.score;
}
function bubEnd() { MG.over = true; stopGame(); renderGames(); numberize(); play('applause', .5); confetti(100); }

/* ================= CLICS ================= */
document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-act]'); if (!el) return;
  ac();
  var a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case 'toggleP': toggleP(id); break;
    case 'newP': play('tap', .4); openPlayer(null); break;
    case 'editP': play('tap', .4); var ks = Object.keys(S.profiles); if (ks.length === 1) openPlayer(ks[0]); else openPlayer(null, true); break;
    case 'editOne': openPlayer(id); break;
    case 'av': editAv = el.dataset.av; play('pop', .4); ovRender(); break;
    case 'lvl': editLvl = +el.dataset.l; play('tap', .4); ovRender(); break;
    case 'saveP': saveP(); break;
    case 'resetP': if (!resetArm) { resetArm = true; ovRender(); break; } var rp = S.profiles[editId]; Object.assign(rp, { xp: 0, coins: 20, streak: 0, lastDay: '', dayXp: 0, goalDone: '', lessons: {}, words: {}, gold: {}, ach: {}, pron: 0, perfect: 0 }); save(); closeOv(); renderStart(); numberize(); play('whoosh', .4); break;
    case 'delP': if (!delArm) { delArm = true; ovRender(); break; } delete S.profiles[editId]; S.roster = S.roster.filter(function (x) { return x !== editId; }); save(); closeOv(); renderStart(); numberize(); break;
    case 'closeOv': play('tap', .3); closeOv(); break;
    case 'play': ac(); play('tap', .4); if (!roster().length && Object.keys(S.profiles).length) { toast(tt('pickPlayer')); break; } if (!Object.keys(S.profiles).length) { toast(tt('createFirst')); openPlayer(null); break; } mapUnit = null; openMap(); if (touchDev && !fsEl()) enterFS(); break;
    case 'album': albumTab = 'stk'; renderAlbum(); show('album'); play('whoosh', .4); break;
    case 'settings': renderSettings(); show('settings'); play('whoosh', .4); break;
    case 'hub': goHub(); break;
    case 'node': startLesson(mapUnit, +el.dataset.ni); break;
    case 'cont': contMap(); break;
    case 'unitPrev': if (mapUnit > 0) { mapUnit--; renderMap(); numberize(); play('whoosh', .35); } break;
    case 'unitNext': if (mapUnit < UNITS.length - 1) { mapUnit++; renderMap(); numberize(); play('whoosh', .35); } break;
    case 'review': startLesson(mapUnit, 0, 'review'); break;
    case 'spk': el.classList.add('playing'); speak([{ t: el.dataset.t, l: el.dataset.l, slow: !!el.dataset.slow }]).then(function () { el.classList.remove('playing'); }); break;
    case 'spkOther': { el.classList.add('playing'); toast('<b>' + esc(el.dataset.t) + '</b>', 1800); speak([{ t: el.dataset.t, l: el.dataset.l }]).then(function () { el.classList.remove('playing'); }); break; }
    case 'introSay': {
      var it0 = L.items[L.i], w0 = W(it0.w); stopSpeak(); el.disabled = true; $('#introRes').innerHTML = '<div class="sub">' + tt('listening') + '</div>';
      listen(TL()).then(function (alts) { var r = scoreSpeech(alts, wt(w0), TL()); $('#introRes').innerHTML = '<div class="stars">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < r.stars ? '' : 'off') + '">⭐</i>'; }).join('') + '</div>' + (r.heard ? '<div class="heardBox">👂 ' + esc(r.heard) + '</div>' : ''); if (r.stars >= 2) { play('sparkle', .5); confetti(25); } else play('fail', .3); el.disabled = false; })
        .catch(function () { $('#introRes').innerHTML = ''; el.disabled = false; toast('🎤 ' + esc(tx('noMic'))); });
      break;
    }
    case 'ans': judge(id); break;
    case 'sel': { var it = L.items[L.i]; if (it.done) break; it.sel = id; play('tap', .35); if (it.t !== 'reverse') sayWord(W(id)); else speak([{ t: wn(W(id)), l: NL() }]); renderEx(true); break; }
    case 'check': checkSel(); break;
    case 'next': next(); break;
    case 'tile': spellTile(+el.dataset.n); break;
    case 'unslot': spellUn(+el.dataset.i); break;
    case 'mL': matchL(id); break;
    case 'mR': matchR(id); break;
    case 'btile': buildTile(+el.dataset.n); break;
    case 'unbuild': unbuild(+el.dataset.i); break;
    case 'mic': doMic(); break;
    case 'playRec': { var it2 = L.items[L.i]; if (it2 && it2.st && it2.st.rec) new Audio(it2.st.rec).play().catch(function () {}); break; }
    case 'selfOk': selfOk(); break;
    case 'skipSay': skipSay(); break;
    case 'quitYes': closeOv(); L = null; stopSpeak(); openMap(); break;
    case 'oneMore': oneMore(); break;
    case 'toMap': openMap(); break;
    case 'chestOk': closeOv(); play('coin', .6); confetti(80); if (R && R.ach.length) setTimeout(showAch, 400); break;
    case 'achOk': closeOv(); if (R && R.ach.length) setTimeout(showAch, 300); break;
    case 'tab': albumTab = el.dataset.t; renderAlbum(); numberize(); play('tap', .3); break;
    case 'cardSay': sayBoth(W(id)); break;
    case 'pack': openPack(); break;
    case 'packOk': closeOv(); renderAlbum(); numberize(); if (R && R.ach && R.ach.length) setTimeout(showAch, 300); break;
    case 'target': S.target = el.dataset.l; save(); play('toggle', .4); renderSettings(); numberize(); break;
    case 'voice': cycleVoice(el.dataset.l); break;
    case 'testV': speak([{ t: el.dataset.l === 'en' ? 'Hello! The cat is happy.' : '¡Hola! El gato está feliz.', l: el.dataset.l }]); break;
    case 'speed': S.slowVoice = el.dataset.v === '1'; save(); renderSettings(); numberize(); break;
    case 'opt': S[el.dataset.o] = !S[el.dataset.o]; save(); play('toggle', .4); applyPrefs(); if (el.dataset.o === 'music' || el.dataset.o === 'sfx') music(true); renderSettings(); numberize(); break;
    case 'lang': setLang(el.dataset.l); break;
    case 'voiceG': S.voiceG = el.dataset.v; save(); renderSettings(); numberize(); speak([{ t: uiMain() === 'en' ? 'Great job!' : '¡Muy bien!', l: uiMain() }]); break;
    case 'board': openBoard(); break;
    case 'bUnit': S.boardUnit = +el.dataset.u; save(); bSel = null; renderBoard(); numberize(); play('tap', .3); break;
    case 'bLang': S.boardLang = el.dataset.l; save(); renderBoard(); numberize(); play('toggle', .3); if (bSel) boardPlay(bSel); break;
    case 'bPad': bSel = { t: 'w', id: id }; renderBoard(true); numberize(); boardPlay(bSel); break;
    case 'bPh': bSel = { t: 'p', i: +el.dataset.i }; renderBoard(true); numberize(); boardPlay(bSel); break;
    case 'bSay': boardPlay(bSel, el.dataset.l, !!el.dataset.slow); break;
    case 'bEx': boardExample(el.dataset.l); break;
    case 'bLetter': speak([letterSeg(el.dataset.c, el.dataset.l)]); el.classList.add('playing'); setTimeout(function () { el.classList.remove('playing'); }, 500); break;
    case 'bSpell': boardSpell(el.dataset.l); break;
    case 'bMic': boardMic(); break;
    case 'grammar': openGrammar(); break;
    case 'gOpen': gTopic = +el.dataset.i; gQuiz = null; gShow = {}; renderGrammar(); numberize(); $('#grammar').scrollTop = 0; play('whoosh', .35); break;
    case 'gBack': gTopic = null; gQuiz = null; renderGrammar(); numberize(); break;
    case 'gExpl': { var tp = GR[gTopic]; if (S.ui === 'en') speak(tp.x.en.map(function (x) { return { t: x, l: 'en' }; })); else speak(tp.x.es.map(function (x, i) { return { k: 'gx-' + tp.id + '-' + i, t: x, l: 'es' }; })); break; }
    case 'gSayT': { var tp2 = GR[gTopic], r0 = tp2.t[+el.dataset.i]; var segs = r0[0].split(' → ').map(function (x) { return { t: x, l: 'en' }; }); if (segs.length === 1) segs[0].k = 'gt-' + tp2.id + '-' + el.dataset.i; speak(segs.concat([{ pause: 300 }, { t: r0[1].replace(/\(.*?\)/g, '').replace('→', ','), l: 'es' }])); break; }
    case 'gSay': { var tp3 = GR[gTopic], ex0 = tp3.ex[+el.dataset.i]; speak([{ k: 'g-' + tp3.id + '-' + el.dataset.i, t: el.dataset.l === 'en' ? ex0[0] : ex0[1], l: el.dataset.l, slow: !!el.dataset.slow }]); break; }
    case 'gTr': { var tp4 = GR[gTopic], key = tp4.id + el.dataset.i; if (!gShow[key]) { gShow[key] = 1; renderGrammar(); numberize(); } speak([{ k: 'g-' + tp4.id + '-' + el.dataset.i, t: tp4.ex[+el.dataset.i][1], l: 'es' }]); break; }
    case 'gMic': { var tp5 = GR[gTopic], ix = +el.dataset.i, box = $('#gRes' + ix); box.innerHTML = '<div class="sub">' + tt('listening') + '</div>'; stopSpeak();
      listen('en').then(function (alts) { var r = scoreSpeech(alts, tp5.ex[ix][0], 'en'); box.innerHTML = '<span class="stars" style="font-size:30px">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < r.stars ? '' : 'off') + '">⭐</i>'; }).join('') + '</span>' + (r.heard ? ' <span class="heardBox">👂 ' + esc(r.heard) + '</span>' : ''); if (r.stars >= 2) { play('sparkle', .5); confetti(20); var pp = lead(); if (pp && r.stars === 3) { pp.pron = (pp.pron || 0) + 1; save(); } } else { play('fail', .3); speak([{ k: 'g-' + tp5.id + '-' + ix, t: tp5.ex[ix][0], l: 'en', slow: true }]); } })
        .catch(function () { box.innerHTML = ''; toast('🎤 ' + esc(tx('noMic'))); }); break; }
    case 'gPractice': gQuiz = { i: 0, bad: 0, done: false }; renderGrammar(); numberize(); $('#grammar').scrollTop = 0; play('start', .4); break;
    case 'gAns': gAnswer(+el.dataset.i); break;
    case 'gSayQ': { var tq = GR[gTopic]; speak([{ k: 'gq-' + tq.id + '-' + gQuiz.i, t: tq.q[gQuiz.i].s, l: 'en' }]); break; }
    case 'gQNext': gQuiz.i++; gQuiz.done = false; renderGrammar(); numberize(); play('whoosh', .3); break;
    case 'gNextTopic': gTopic = Math.min(GR.length - 1, gTopic + 1); gQuiz = null; gShow = {}; renderGrammar(); numberize(); $('#grammar').scrollTop = 0; break;
    case 'games': openGames(); break;
    case 'mgMenu': stopGame(); MG = null; renderGames(); numberize(); break;
    case 'mgStart': mgStart(el.dataset.g); break;
    case 'oppAns': oppAnswer(+el.dataset.i); break;
    case 'oppNext': MG.r++; MG.pick = null; renderGames(); numberize(); play('whoosh', .3); oppAsk(); break;
    case 'oppList': MG.list = !MG.list; renderGames(); numberize(); break;
    case 'oppSay': { var ow = el.dataset.w, op = null; OPP.forEach(function (o) { [o[0], o[1]].forEach(function (w) { if (w[0] === ow) op = w; }); }); if (op) speak([{ k: 'o-' + op[0], t: TL() === 'en' ? op[0] : op[1], l: TL() }, { pause: 250 }, { k: 'o-' + op[0], t: TL() === 'en' ? op[1] : op[0], l: NL() }]); break; }
    case 'oppSent': { var os = OPP[+el.dataset.i][2]; speak([{ k: 'os-' + el.dataset.i, t: os[TL() === 'en' ? 0 : 1], l: TL() }, { pause: 300 }, { k: 'os-' + el.dataset.i, t: os[TL() === 'en' ? 1 : 0], l: NL() }]); break; }
    case 'memFlip': memFlip(+el.dataset.i); break;
    case 'bubPop': bubPop(el); break;
    case 'bubSay': if (MG && MG.target) sayWord(WORDS[MG.target]); break;
    case 'toMapOrStart': if (roster().length) openMap(); else { renderStart(); show('start'); } break;
  }
});
$$('#langSeg button').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); ac(); setLang(b.dataset.lang); }; });
$('#homeBtn').onclick = function () { ac(); play('tap', .3); goHome(); };
$('#fsBtn').onclick = function () { ac(); toggleFS(); };
$('#princessBtn').onclick = function () { ac(); S.princess = !S.princess; save(); play('sparkle', .5); applyPrefs(); if (S.princess) confetti(60); rerender(); };
$('#soundBtn').onclick = function () { ac(); S.sfx = !S.sfx; save(); applyPrefs(); music(cur === 'start' || cur === 'map'); };

/* ================= RED: TELE (anfitrión) ================= */
var pads = {}, peer = null, code = null;
function padsArr() { return Object.keys(pads).map(function (k) { return pads[k]; }); }
function padCount() { return padsArr().length; }
function padOf(pid) { return pads[pid] || null; }
function sendPad(id, m) { var p = pads[id]; try { if (p && p.conn && p.conn.open) p.conn.send(m); } catch (e) {} }
function sendAll(m) { padsArr().forEach(function (p) { sendPad(p.id, m); }); }
function goHub() { sendAll({ t: 'home' }); setTimeout(function () { location.href = HUB_URL + '/?tv&lang=' + S.ui; }, 250); }
// botones visibles para copiar en el celu
function visibleButtons() {
  var root = layer(), scope = root === document ? [$('#' + cur), $('#foot')] : [root], out = [];
  scope.forEach(function (sc) {
    if (!sc || sc.classList.contains('hidden')) return;
    $$('[data-k]', sc).forEach(function (e) {
      if (e.offsetParent === null || e.disabled || e.classList.contains('gone') || e.classList.contains('used')) return;
      var im = e.querySelector('img'), txt = (e.textContent || '').replace(/\s+/g, ' ').trim();
      var kb = e.querySelector('.kb'); if (kb) txt = txt.replace(new RegExp(kb.textContent + '$'), '').trim();
      out.push({ k: e.dataset.k, img: im ? im.getAttribute('src') : '', txt: txt.slice(0, 40), cls: e.classList.contains('big') ? 'wide' : '' });
    });
  });
  return out;
}
var bT = null;
function broadcast() {
  if (!padCount()) return;
  clearTimeout(bT);
  bT = setTimeout(function () {
    var btns = visibleButtons(), it = L && L.items[L.i], who = L ? curPlayer() : null;
    padsArr().forEach(function (p) {
      sendPad(p.id, { t: 'state', screen: cur, ov: !$('#ov').classList.contains('hidden'), btns: btns, myTurn: !who || L.players.length < 2 || who.id === p.id || L.players.indexOf(p.id) < 0,
        turnName: who ? who.name : '', say: !!(it && (it.t === 'say' || it.t === 'sayPhrase') && !it.done), target: it && (it.t === 'say' || it.t === 'sayPhrase') ? sayTarget(it) : '', lang: S.ui, tl: TL() });
    });
  }, 60);
}
function showJoin() {
  if (!code || !peer || !peer.open) return;
  var box = $('#joinBox'); if (!box) return;
  var url = location.origin + '/?c=' + code + (HUB ? '&hub=' + HUB : '') + '&lang=' + S.ui;
  try { var q = qrcode(0, 'M'); q.addData(url); q.make(); $('#qr').innerHTML = q.createSvgTag({ cellSize: 6, margin: 1, scalable: true }); } catch (e) {}
  $('#joinCode').textContent = code;
  if (TVQ || !touchDev || innerWidth > 900) box.classList.remove('hidden');
}
function startHost() {
  if (!window.Peer || !navigator.onLine) return;
  code = HUB || sessionStorage.getItem('hh-code') || String(1000 + rnd(9000));
  var tries = 0;
  var open = function () {
    peer = new Peer(PREFIX + code, { debug: 0 });
    peer.on('open', function () { sessionStorage.setItem('hh-code', code); showJoin(); });
    peer.on('error', function (e) { if (e.type === 'unavailable-id' && tries++ < 6) { peer.destroy(); setTimeout(function () { if (tries > 4) code = String(1000 + rnd(9000)); open(); }, 1200); } });
    peer.on('disconnected', function () { setTimeout(function () { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500); });
    peer.on('connection', function (conn) {
      conn.on('data', function (d) { onPad(conn, d); });
      conn.on('close', function () { padsArr().forEach(function (p) { if (p.conn === conn) { delete pads[p.id]; toast(esc(tx('left', { name: p.name }))); if (cur === 'start') { renderStart(); numberize(); } } }); });
    });
  };
  open();
}
function onPad(conn, d) {
  if (!d || !d.t) return;
  if (d.t === 'hello') {
    var id = 'ph-' + String(d.pid || '').slice(0, 30), prev = pads[id];
    pads[id] = { id: id, name: String(d.name || 'Jugador').slice(0, 14), av: String(d.av || 'Rabbit').slice(0, 20), conn: conn };
    var p = newProfile(pads[id].name, pads[id].av, id);
    if (S.roster.indexOf(id) < 0) S.roster.push(id);
    if (L && L.players.indexOf(id) < 0) { L.players.push(id); L.xp[id] = 0; L.ok[id] = 0; }
    save();
    conn.send({ t: 'welcome', id: id, lang: S.ui });
    if (!prev) { toast(esc(tx('joined', { name: p.name }))); play('pop', .5); }
    if (cur === 'start') { renderStart(); numberize(); }
    broadcast(); return;
  }
  var pp = padsArr().filter(function (x) { return x.conn === conn; })[0]; if (!pp) return;
  if (d.t === 'press') {
    if (L && cur === 'lesson' && L.players.length > 1 && curPlayer().id !== pp.id && $('#ov').classList.contains('hidden') && d.k !== '0') return;
    pressK(String(d.k));
  } else if (d.t === 'heard') { if (L) doMic(d.alts || []); }
  else if (d.t === 'nomic') { if (L && L.items[L.i] && L.items[L.i].st) { L.items[L.i].st.listening = false; renderEx(true); } }
  else if (d.t === 'lang') setLang(d.lang);
  else if (d.t === 'home') goHome();
}

/* ================= RED: CELULAR (mando) ================= */
function startPad(c0) {
  document.body.classList.add('pad');
  $$('.screen').forEach(function (s) { s.classList.add('hidden'); });
  $('#pad').classList.remove('hidden'); cur = 'pad';
  $('#homeBtn').classList.toggle('hidden', !HUB);
  var goHubPad = function () { location.href = HUB_URL + '/?j=' + HUB + '&lang=' + S.ui; };
  $('#homeBtn').onclick = function () { if (HUB) goHubPad(); };
  var pid = localStorage.getItem('hh-pid'); if (!pid) { pid = Math.random().toString(36).slice(2, 10); localStorage.setItem('hh-pid', pid); }
  var me = { name: QS.get('pn') || localStorage.getItem('hh-name') || '', av: QS.get('pa') || localStorage.getItem('hh-av') || '' };
  var conn = null, st = {}, connected = false, tries = 0, peerP = null;
  var send = function (m) { try { if (conn && conn.open) conn.send(m); } catch (e) {} };
  function render() {
    var h = '<div class="stat"><span class="av">' + avHtml(me.av) + '</span>' + esc(me.name || '…') + ' <span class="dot' + (connected ? ' ok' : '') + '"></span></div>';
    var status = !connected ? tx('connecting') : (st.myTurn === false ? '⏳ ' + tx('turnOf', { name: st.turnName }) : st.screen === 'lesson' ? '⭐ ' + tx('yourTurn', { name: me.name }).replace(/[¡!]/g, '') : tx('lookTv'));
    h += '<div id="pStatus" class="' + (st.myTurn && st.screen === 'lesson' ? 'turn' : '') + '">' + esc(status) + '</div>';
    if (connected && st.say && st.myTurn !== false) h += '<button class="sbtn mic micBig" id="pMic">' + img('Microphone') + '</button><div class="sub">' + esc(st.target || '') + '</div>';
    if (connected && st.btns) h += '<div id="pBtns">' + st.btns.map(function (b) { return '<button class="opt ' + b.cls + '" data-pk="' + esc(b.k) + '"' + (st.myTurn === false && b.k !== '0' ? ' disabled style="opacity:.4"' : '') + '>' + (b.img ? '<img src="' + esc(b.img) + '">' : '') + (b.txt ? '<span>' + esc(b.txt) + '</span>' : '') + '</button>'; }).join('') + '</div>';
    $('#pad').innerHTML = h;
    var m = $('#pMic'); if (m) m.onclick = function () {
      if (!SRC) { send({ t: 'nomic' }); toast('🎤 ' + esc(tx('noMic'))); return; }
      m.parentNode.classList.add('micWrap'); m.parentNode.classList.add('on'); vib(30);
      listen(st.tl || 'en').then(function (alts) { send({ t: 'heard', alts: alts }); }).catch(function () { send({ t: 'nomic' }); toast('🎤 ' + esc(tx('noMic'))); });
    };
  }
  $('#pad').addEventListener('click', function (e) { var b = e.target.closest('[data-pk]'); if (!b || b.disabled) return; vib(15); send({ t: 'press', k: b.dataset.pk }); });
  function askProfile() {
    if (me.av && me.name) return connect0();
    var av = me.av || pick(AVATARS);
    $('#pad').innerHTML = '<div class="panel"><h2>' + tt('whoAreYou') + '</h2><input class="inp" id="pNm" maxlength="14" placeholder="' + esc(tx('name')) + '" value="' + esc(me.name) + '"><div class="avs">' + AVATARS.map(function (a) { return '<button class="avb' + (a === av ? ' on' : '') + '" data-pav="' + esc(a) + '">' + img(a) + '</button>'; }).join('') + '</div><button class="big" id="pOk">' + tt('ready') + '</button></div>';
    $$('#pad .avb').forEach(function (b) { b.onclick = function () { av = b.dataset.pav; $$('#pad .avb').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#pOk').onclick = function () { me.av = av; me.name = ($('#pNm').value.trim() || 'Jugador').slice(0, 14); localStorage.setItem('hh-av', me.av); localStorage.setItem('hh-name', me.name); connect0(); };
  }
  function connect0() {
    render();
    if (!window.Peer || !navigator.onLine) { $('#pStatus').textContent = tx('noNet'); return; }
    peerP = new Peer({ debug: 0 });
    peerP.on('open', dial);
    peerP.on('error', function (e) { if (e.type === 'peer-unavailable' && tries++ < 20) setTimeout(dial, 1500); });
    peerP.on('disconnected', function () { setTimeout(function () { if (!peerP.destroyed && peerP.disconnected) peerP.reconnect(); }, 1500); });
  }
  function dial() {
    var c = peerP.connect(PREFIX + c0, { reliable: true, serialization: 'json' }); conn = c;
    c.on('open', function () { connected = true; tries = 0; c.send({ t: 'hello', pid: pid, name: me.name, av: me.av }); render(); vib(30); });
    c.on('data', function (m) {
      if (m.t === 'state') { st = m; if (m.lang && m.lang !== S.ui) { S.ui = m.lang; applyPrefs(); } render(); }
      else if (m.t === 'lang') { S.ui = m.lang; save(); applyPrefs(); render(); }
      else if (m.t === 'vib') vib(m.p);
      else if (m.t === 'listen') { st.say = true; st.target = m.target; st.tl = m.lang; render(); vib([60, 30, 60]); }
      else if (m.t === 'home' && HUB) goHubPad();
    });
    c.on('close', function () { connected = false; render(); if (HUB) setTimeout(goHubPad, 1200); else setTimeout(dial, 2000); });
  }
  // cambiar idioma desde el celu también cambia la tele
  $$('#langSeg button').forEach(function (b) { b.onclick = function () { S.ui = b.dataset.lang; save(); applyPrefs(); send({ t: 'lang', lang: S.ui }); render(); }; });
  document.addEventListener('pointerdown', function () { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); } catch (e) {} }, { once: true });
  askProfile();
}

/* ================= ARRANQUE ================= */
applyPrefs();
var padCode = (QS.get('c') || '').replace(/\D/g, '').slice(0, 4);
if (padCode.length === 4) startPad(padCode);
else {
  if (!S.roster.length) { var ids = Object.keys(S.profiles); if (ids.length === 1) S.roster = ids; }
  var lp = lead(); if (lp && lp.lang && !qLang) S.ui = lp.lang;
  applyPrefs(); renderStart(); show('start');
  startHost();
  addEventListener('online', function () { if (!peer) startHost(); });
}
document.addEventListener('pointerdown', function () { ac(); }, { once: true });
document.addEventListener('keydown', function () { ac(); }, { once: true });
document.addEventListener('visibilitychange', function () { if (document.hidden) { music(false); stopSpeak(); } else if (cur === 'start' || cur === 'map') music(true); });
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('/sw.js').catch(function () {});
window.__hh = { S: S, get L() { return L; }, UNITS: UNITS, WORDS: WORDS, startLesson: startLesson, judge: judge, next: next, gotSpeech: gotSpeech, scoreSpeech: scoreSpeech, pressK: pressK, setLang: setLang };
})();
