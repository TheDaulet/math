'use strict';
/* Интерфейс: меню, настройки, тест, результат. Страница задаётся атрибутом <body data-page="..."> */
(() => {
const T = {
  ru: { site: 'Подготовка в НИШ', siteSub: 'Математика: тренировочные тесты', menu: 'Меню', level: 'Сложность', easy: 'Лёгкая', med: 'Средняя', hard: 'Сложная', mode: 'Режим', c10: '10 заданий', c20: '20 заданий', t60: 'На время: 60 с', t120: 'На время: 120 с', inf: 'Бесконечно', lives: '3 жизни', start: 'Начать', next: 'Далее', skip: 'Пропустить', finish: 'Завершить', ok: 'Верно!', no: 'Неверно. Правильный ответ: ', streak: 'Серия', mistakes: 'Ошибки', again: 'Ещё раз', settings: 'Настройки', copy: 'Скопировать результат', copied: 'Скопировано!', best: 'Лучший результат', time: 'Время', your: 'Твой ответ', empty: 'пропущено', need: 'Выберите хотя бы по одному пункту в каждой группе.', none: 'Ошибок нет — отлично!', sec: 'с' },
  kk: { site: 'НЗМ-ге дайындық', siteSub: 'Математика: жаттығу тесттері', menu: 'Мәзір', level: 'Күрделілік', easy: 'Жеңіл', med: 'Орташа', hard: 'Қиын', mode: 'Режим', c10: '10 тапсырма', c20: '20 тапсырма', t60: 'Уақытқа: 60 с', t120: 'Уақытқа: 120 с', inf: 'Шексіз', lives: '3 өмір', start: 'Бастау', next: 'Келесі', skip: 'Өткізу', finish: 'Аяқтау', ok: 'Дұрыс!', no: 'Қате. Дұрыс жауап: ', streak: 'Қатар', mistakes: 'Қателер', again: 'Қайтадан', settings: 'Баптаулар', copy: 'Нәтижені көшіру', copied: 'Көшірілді!', best: 'Үздік нәтиже', time: 'Уақыт', your: 'Сенің жауабың', empty: 'өткізілді', need: 'Әр топтан кемінде бір тармақты таңдаңыз.', none: 'Қате жоқ — тамаша!', sec: 'с' }
};
const MODES = { c10: { n: 10 }, c20: { n: 20 }, t60: { t: 60 }, t120: { t: 120 }, inf: {}, lives: { l: 3 } };
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const $ = id => document.getElementById(id);
const page = document.body.dataset.page, topic = TOPICS[page];
let lang = ls.get('lang') === 'kk' ? 'kk' : 'ru';
let S = null, timer = null;
const tr = k => T[lang][k];
const tx = k => `<span data-t="${k}"></span>`;
// двуязычные подписи, которые обновляются при смене языка
const dyn = [];
const tf = fn => `<span data-f="${dyn.push(fn) - 1}"></span>`;

function header(title, sub) {
  return `<header><div><h1>${title}</h1><p class="sub">${sub}</p></div>
  <div class="lang"><button type="button" data-l="ru">RU</button><button type="button" data-l="kk">ҚАЗ</button></div></header>`;
}
function menuPage() {
  return header(tx('site'), tx('siteSub')) + `<nav class="menu">` +
    Object.entries(TOPICS).map(([id, t]) => `<div class="card"><a href="${id}.html" class="${id === 'mixed' ? 'all' : ''}">
      <span class="ico">${t.ico}</span><span><b>${tf(t.title)}</b><small>${tf(t.desc)}</small></span></a></div>`).join('') + `</nav>`;
}
function testPage() {
  const groups = topic.groups.map(gr => `<fieldset><legend>${tf(gr.label)}</legend><div class="chips">` +
    gr.items.map(([id, name, on]) => `<label class="chip"><input type="checkbox" name="${gr.name}" value="${id}"${on ? ' checked' : ''}><span>${tf(name)}</span></label>`).join('') +
    `</div></fieldset>`).join('');
  const opts = (list, sel) => list.map(k => `<option value="${k}" data-t="${k}"${k === sel ? ' selected' : ''}></option>`).join('');
  return `<a class="back" href="index.html">← ${tx('menu')}</a>` + header(tf(topic.title), tf(topic.desc)) + `
  <section id="setup" class="card">${groups}
    <fieldset><legend>${tx('level')}</legend><select id="lv">${opts(['easy', 'med', 'hard'], 'med')}</select></fieldset>
    <fieldset><legend>${tx('mode')}</legend><select id="md">${opts(Object.keys(MODES), 'c10')}</select></fieldset>
    <button type="button" class="main" id="start" data-t="start"></button>
    <p class="err" id="err"></p>
  </section>
  <section id="game" hidden>
    <div class="bar"><span id="prog"></span><span id="clock"></span><span id="hearts"></span></div>
    <div class="stats"><span>✓ <b id="sc"></b></span><span>✗ <b id="er"></b></span><span>${tx('streak')}: <b id="sk"></b></span></div>
    <div class="card q" id="qt"></div>
    <div id="opts" class="opts"></div>
    <div id="fb" aria-live="polite"></div>
    <div class="row"><button type="button" class="main" id="next" data-t="next" hidden></button><button type="button" class="ghost" id="skip" data-t="skip"></button><button type="button" class="ghost" id="stop" data-t="finish"></button></div>
  </section>
  <section id="result" hidden>
    <div class="card"><div class="big" id="rbig"></div><p class="meta" id="rmeta"></p><p class="meta" id="rbest"></p></div>
    <div class="card"><b>${tx('mistakes')}</b><ul class="mis" id="mlist"></ul></div>
    <div class="row"><button type="button" class="main" id="again" data-t="again"></button><button type="button" class="ghost" id="tosetup" data-t="settings"></button></div>
    <div class="row" style="margin-top:8px"><button type="button" class="ghost" id="copy" style="width:100%" data-t="copy"></button></div>
  </section>`;
}

function setLang(l) {
  lang = l; ls.set('lang', l); document.documentElement.lang = l;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = tr(e.dataset.t));
  document.querySelectorAll('[data-f]').forEach(e => e.innerHTML = dyn[e.dataset.f](l));
  document.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === l));
  document.title = (topic ? topic.title(l) + ' — ' : '') + tr('site');
  if (S && !$('game').hidden) draw();
  if (S && !$('result').hidden) drawResult();
}

const show = id => ['setup', 'game', 'result'].forEach(x => $(x).hidden = x !== id);
const fmtT = s => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

function start() {
  const sel = {};
  for (const gr of topic.groups) {
    sel[gr.name] = [...document.querySelectorAll(`[name=${gr.name}]:checked`)].map(e => e.value);
    if (!sel[gr.name].length) { $('err').textContent = tr('need'); return; }
  }
  $('err').textContent = '';
  const md = $('md').value;
  S = { sel, lv: $('lv').value, md, m: MODES[md], ok: 0, bad: 0, done: 0, streak: 0, lives: 3, t0: Date.now(), miss: [], seen: new Set(), q: null, chosen: undefined };
  show('game');
  clearInterval(timer); timer = setInterval(tick, 250);
  next();
}
function tick() {
  const el = (Date.now() - S.t0) / 1000;
  if (!S.m.t) { $('clock').textContent = '⏱ ' + fmtT(el); return; }
  const left = Math.max(0, S.m.t - el);
  $('clock').textContent = `⏱ ${Math.ceil(left)} ${tr('sec')}`;
  if (left <= 0) finish();
}
function next() {
  if ((S.m.n && S.done >= S.m.n) || (S.m.l && S.lives <= 0)) return finish();
  let q, tries = 0;
  do { q = topic.gen(S.sel, S.lv); } while (S.seen.has(q.id) && ++tries < 20);
  S.seen.add(q.id); S.q = q; S.chosen = undefined;
  draw(); tick(); window.scrollTo(0, 0);
}
// chosen: undefined — ещё не отвечено, -1 — пропуск, 0..3 — выбранный вариант
function draw() {
  const q = S.q, done = S.chosen !== undefined, ok = S.chosen === q.correct;
  $('qt').className = 'card q' + (q.long ? ' long' : '');
  $('qt').innerHTML = q.text(lang);
  $('opts').innerHTML = '';
  q.opts.forEach((f, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = f(lang); b.disabled = done;
    if (done && i === q.correct) b.className = 'ok';
    else if (done && i === S.chosen) b.className = 'no';
    b.onclick = () => answer(i);
    $('opts').appendChild(b);
  });
  $('fb').className = done ? (ok ? 'ok' : 'no') : '';
  $('fb').innerHTML = !done ? '' : ok ? '✓ ' + tr('ok') : `✗ ${tr('no')}${q.opts[q.correct](lang)}<div class="sol">${q.sol(lang)}</div>`;
  $('next').hidden = !done || ok;
  $('skip').hidden = done;
  $('sc').textContent = S.ok; $('er').textContent = S.bad; $('sk').textContent = S.streak;
  $('prog').textContent = S.m.n ? `${Math.min(S.done + (done ? 0 : 1), S.m.n)}/${S.m.n}` : '';
  $('hearts').textContent = S.m.l ? '♥'.repeat(S.lives) + '♡'.repeat(3 - S.lives) : '';
}
function answer(i) {
  if (S.chosen !== undefined) return;
  S.chosen = i; S.done++;
  const q = S.q, ok = i === q.correct;
  if (ok) { S.ok++; S.streak++; }
  else { S.bad++; S.streak = 0; if (S.m.l) S.lives--; S.miss.push({ q, i }); }
  draw();
  if (ok) setTimeout(() => { if (S.q === q && !$('game').hidden) next(); }, 700);
}
function finish() {
  clearInterval(timer);
  const el = (Date.now() - S.t0) / 1000;
  S.time = S.m.t ? Math.min(el, S.m.t) : el;
  // рекорд сохраняем только для законченных попыток с одной темой, режимом и сложностью
  const key = `best_${page}_${S.md}_${S.lv}`;
  let best = null;
  try { best = JSON.parse(ls.get(key)); } catch (e) {}
  const complete = !S.m.n || S.done >= S.m.n;
  if (complete && S.done && (!best || S.ok > best.c || (S.m.n && S.ok === best.c && S.time < best.t))) {
    best = { c: S.ok, t: Math.round(S.time) }; ls.set(key, JSON.stringify(best));
  }
  S.best = best;
  show('result'); drawResult(); window.scrollTo(0, 0);
}
const percent = () => S.done ? Math.round(S.ok / S.done * 100) : 0;
function drawResult() {
  $('rbig').textContent = `${S.ok} / ${S.done}`;
  $('rmeta').textContent = `${percent()}% · ${tr('time')}: ${fmtT(S.time)}`;
  $('rbest').textContent = S.best ? `${tr('best')}: ${S.best.c}` + (S.m.n ? ` / ${S.m.n} · ${fmtT(S.best.t)}` : '') : '';
  $('mlist').innerHTML = S.miss.map(({ q, i }) => `<li><div>${q.text(lang)}</div>
    <div class="bad">${tr('your')}: ${i < 0 ? tr('empty') : q.opts[i](lang)}</div>
    <div class="good">✓ ${q.opts[q.correct](lang)}</div><div class="sol">${q.sol(lang)}</div></li>`).join('') ||
    `<li>${S.done ? tr('none') : '—'}</li>`;
}
async function copy() {
  const text = `${topic.title(lang)}: ${S.ok}/${S.done} (${percent()}%) · ${tr(S.md)} · ${tr(S.lv)} · ${fmtT(S.time)}`;
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); }
  $('copy').textContent = tr('copied');
  setTimeout(() => $('copy').textContent = tr('copy'), 1500);
}

$('app').innerHTML = topic ? testPage() : menuPage();
document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => setLang(b.dataset.l));
if (topic) {
  $('start').onclick = start;
  $('again').onclick = start;
  $('next').onclick = next;
  $('skip').onclick = () => answer(-1);
  $('stop').onclick = finish;
  $('tosetup').onclick = () => show('setup');
  $('copy').onclick = copy;
}
setLang(lang);
})();
