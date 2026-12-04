'use strict';
/* Генераторы заданий. Каждое задание: {id, long, text(l), opts[4](l), correct, sol(l)} */

// ---------- числа и дроби ----------
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
function mk(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g + 0, d: d / g }; }
const F = {
  add: (a, b) => mk(a.n * b.d + b.n * a.d, a.d * b.d),
  sub: (a, b) => mk(a.n * b.d - b.n * a.d, a.d * b.d),
  mul: (a, b) => mk(a.n * b.n, a.d * b.d),
  div: (a, b) => mk(a.n * b.d, a.d * b.n)
};
const neg = a => mk(-a.n, a.d);
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sg = () => Math.random() < .5 ? -1 : 1;
const pick = a => a[R(0, a.length - 1)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const group = n => n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : String(n);
const fracHtml = (n, d) => `<span class="fr"><b>${n}</b><i>${d}</i></span>`;
// число: десятичная запись, если она конечная, иначе дробь
function num(v, asFrac) {
  if (typeof v === 'number') v = mk(Math.round(v * 10000), 10000);
  const n = Math.abs(v.n), sign = v.n < 0 ? '−' : '';
  if (v.d === 1) return sign + group(n);
  if (!asFrac && 10000 % v.d === 0) return sign + String(n / v.d).replace('.', ',');
  return sign + fracHtml(n, v.d);
}
const par = (v, asFrac) => (v.n < 0 ? `(${num(v, asFrac)})` : num(v, asFrac));
const L = (ru, kk) => l => l === 'kk' ? kk : ru;
const nw = s => `<span class="nw">${s}</span>`;

// ---------- сборка вариантов ----------
function build(o) {
  // o: {text, answer, wrong[], fmt(v,l), fill(k), sol, long, valid(v)}
  const seen = new Set([o.fmt(o.answer, 'ru')]), list = [];
  const tryAdd = v => {
    if (list.length >= 3 || (o.valid && !o.valid(v))) return;
    const key = o.fmt(v, 'ru');
    if (!seen.has(key)) { seen.add(key); list.push(v); }
  };
  shuffle(o.wrong || []).forEach(tryAdd);
  for (let k = 1; list.length < 3 && k < 60; k++) shuffle([o.fill(k), o.fill(-k)]).forEach(tryAdd);
  const all = shuffle([o.answer, ...list]);
  return {
    id: o.text('ru'), long: !!o.long, text: o.text, sol: o.sol,
    opts: all.map(v => l => o.fmt(v, l)), correct: all.indexOf(o.answer)
  };
}
// задача с положительным числовым ответом и единицей измерения
function amount(text, value, unit, wrong, sol, long = true) {
  const a = typeof value === 'number' ? mk(Math.round(value * 10000), 10000) : value;
  const step = a.d > 1 ? mk(1, a.d) : mk(Math.max(1, Math.pow(10, String(a.n).length - 2)));
  return build({
    text, sol, long, answer: a,
    wrong: wrong.map(w => typeof w === 'number' ? mk(Math.round(w * 100), 100) : w),
    valid: v => v.n > 0,
    fill: k => F.add(a, F.mul(step, mk(k))),
    fmt: (v, l) => { const u = typeof unit === 'function' ? unit(l) : unit; return num(v) + (u ? (u === '%' ? '%' : '\u00a0' + u) : ''); }
  });
}
const U = { km: 'км', cm: 'см', mm: 'мм', m: 'м', tg: 'тг', h: L('ч', 'сағ'), kmh: L('км/ч', 'км/сағ'), km2: 'км²' };

// ---------- 1. Рациональные числа ----------
const LV = { easy: { i: 9, m: 9, d: 5, q: 5 }, med: { i: 20, m: 12, d: 10, q: 9 }, hard: { i: 50, m: 15, d: 30, q: 12 } };
const SYM = { add: '+', sub: '−', mul: '×', div: '÷' };
const RULE = {
  add: L('Одинаковые знаки: складываем модули и сохраняем знак. Разные знаки: из большего модуля вычитаем меньший и берём знак числа с большим модулем.',
         'Таңбалары бірдей болса, модульдерін қосып, таңбасын сақтаймыз. Таңбалары әр түрлі болса, үлкен модульден кішісін азайтып, модулі үлкен санның таңбасын қоямыз.'),
  sub: L('Вычитание заменяем сложением с противоположным числом: a − b = a + (−b).',
         'Азайтуды қарама-қарсы санды қосумен ауыстырамыз: a − b = a + (−b).'),
  mul: L('Одинаковые знаки дают «+», разные знаки дают «−».', 'Таңбалары бірдей болса «+», әр түрлі болса «−».'),
  div: L('Одинаковые знаки дают «+», разные «−». Делить на дробь — значит умножить на обратную.',
         'Таңбалары бірдей болса «+», әр түрлі болса «−». Бөлшекке бөлу — кері бөлшекке көбейту.')
};
function genRational(sel, lv) {
  const C = LV[lv], op = pick(sel.op), kind = pick(sel.kind);
  let a, b;
  if (kind === 'int') {
    if (op === 'add' || op === 'sub') { a = mk(sg() * R(1, C.i)); b = mk(sg() * R(1, C.i)); }
    else if (op === 'mul') { a = mk(sg() * R(2, C.m)); b = mk(sg() * R(2, C.m)); }
    else { const y = sg() * R(2, C.m), q = sg() * R(1, C.m); a = mk(y * q); b = mk(y); }
  } else if (kind === 'dec') {
    const t = () => { let x; do { x = R(1, C.d * 10); } while (x % 10 === 0); return sg() * x; };
    if (op === 'add' || op === 'sub') { a = mk(t(), 10); b = mk(t(), 10); }
    else if (op === 'mul') {
      a = mk(t(), 10); b = lv === 'hard' ? mk(sg() * R(2, 30), 10) : mk(sg() * R(2, 9));
      if (Math.random() < .5) [a, b] = [b, a];
    } else { const y = sg() * R(2, 9), q = t(); a = mk(y * q, 10); b = mk(y); }
  } else {
    const f = () => { const q = R(2, C.q); return mk(sg() * R(1, q - 1), q); };
    a = f(); b = f();
  }
  const frac = kind === 'frac', ans = F[op](a, b);
  const st = frac ? mk(1, ans.d) : kind === 'dec' ? mk(1, 10) : mk(1);
  const expr = `${num(a, frac)} ${SYM[op]} ${par(b, frac)}`;
  return build({
    text: l => `<span class="task">${L('Вычислите', 'Есептеңіз')(l)}</span>${nw(expr + ' = ?')}`,
    answer: ans,
    wrong: [neg(ans), F.add(ans, st), F.sub(ans, st), F.add(neg(ans), st), F[op](a, neg(b)), F[op](neg(a), b)],
    fill: k => F.add(ans, F.mul(st, mk(k))),
    fmt: v => num(v, frac),
    sol: l => `${RULE[op](l)}<br>${nw(`${expr} = ${num(ans, frac)}`)}`
  });
}

// ---------- 2. Масштаб ----------
function genScale(sel, lv) {
  const type = pick(sel.type);
  const Ns = { easy: [100000, 200000, 500000], med: [25000, 50000, 200000, 500000, 1000000], hard: [25000, 50000, 250000, 1500000, 2500000] }[lv];
  const N = pick(Ns), km = N / 100000; // км в 1 см
  const d = lv === 'easy' ? R(2, 9) : lv === 'med' ? R(2, 15) : R(11, 99) / (Math.random() < .5 ? 1 : 10);
  const real = mk(Math.round(d * 10) * N, 1000000), r = num(real), S = `1\u00a0:\u00a0${group(N)}`;
  const one = L(`В 1 см карты — ${num(km)} км.`, `Картадағы 1 см — ${num(km)} км.`);
  const x = real.n / real.d;
  if (type === 'real') return amount(
    L(`Масштаб карты ${S}. Расстояние между городами на карте ${num(d)} см. Найдите расстояние на местности.`,
      `Картаның масштабы ${S}. Картада екі қаланың арақашықтығы ${num(d)} см. Жер бетіндегі арақашықтықты табыңыз.`),
    real, U.km, [x * 10, x / 10, x * 2, x + km],
    l => `${one(l)} ${num(d)} × ${num(km)} = ${r} км`);
  if (type === 'map') return amount(
    L(`Расстояние между сёлами ${r} км. Чему равно это расстояние на карте с масштабом ${S}?`,
      `Екі ауылдың арақашықтығы ${r} км. Масштабы ${S} картада бұл арақашықтық неше см?`),
    d, U.cm, [d * 10, d / 10, d * 2, d + 1],
    l => `${one(l)} ${r} ÷ ${num(km)} = ${num(d)} см`);
  if (type === 'find') return build({
    long: true,
    text: L(`Отрезок на карте ${num(d)} см соответствует ${r} км на местности. Найдите масштаб карты.`,
            `Картадағы ${num(d)} см кесінді жер бетіндегі ${r} км-ге сәйкес. Картаның масштабын табыңыз.`),
    answer: N, wrong: [N * 10, N / 10, N * 2, N / 2], fill: k => N + k * 5000, valid: v => v > 0,
    fmt: v => `1\u00a0:\u00a0${group(v)}`,
    sol: l => `${r} км = ${group(Math.round(x * 100000))} см. ${group(Math.round(x * 100000))} ÷ ${num(d)} = ${group(N)}`
  });
  if (type === 'draw') {
    const up = Math.random() < .5, k = pick(lv === 'easy' ? [2, 5, 10] : [4, 5, 10, 20, 25]);
    const base = R(2, lv === 'hard' ? 40 : 12), len = up ? base : base * k, res = up ? base * k : base;
    const sc = up ? `${k}\u00a0:\u00a01` : `1\u00a0:\u00a0${k}`;
    return amount(
      L(`Длина детали ${len} мм. Какой будет её длина на чертеже с масштабом ${sc}?`,
        `Бөлшектің ұзындығы ${len} мм. Масштабы ${sc} сызбада оның ұзындығы қандай болады?`),
      res, U.mm, [up ? base / k : base * k * k, len, len + k, res * 10],
      l => up ? `${L('Увеличение', 'Үлкейту')(l)}: ${len} × ${k} = ${res} мм` : `${L('Уменьшение', 'Кішірейту')(l)}: ${len} ÷ ${k} = ${res} мм`);
  }
  // площадь (средняя, сложная) или перевод с карты на карту
  if (lv !== 'easy' && Math.random() < .5) {
    const n = pick([100000, 200000, 500000]), c = n / 100000, a = R(2, 8), b = R(2, 8), ar = a * b * c * c;
    return amount(
      L(`На карте с масштабом 1\u00a0:\u00a0${group(n)} участок имеет форму прямоугольника ${a} см × ${b} см. Найдите его площадь на местности.`,
        `Масштабы 1\u00a0:\u00a0${group(n)} картада жер телімі ${a} см × ${b} см тіктөртбұрыш болып кескінделген. Оның нақты ауданын табыңыз.`),
      ar, U.km2, [a * b * c, a * b, ar * 10, 2 * (a + b) * c],
      () => `${a} × ${num(c)} = ${num(a * c)} км; ${b} × ${num(c)} = ${num(b * c)} км; S = ${num(a * c)} × ${num(b * c)} = ${num(ar)} км²`);
  }
  const n2 = pick([50000, 100000, 200000]), m = pick([2, 3, 4, 5]), n1 = n2 * m, s = R(2, 12);
  return amount(
    L(`На карте с масштабом 1\u00a0:\u00a0${group(n1)} длина дороги ${s} см. Какой будет длина этой дороги на карте с масштабом 1\u00a0:\u00a0${group(n2)}?`,
      `Масштабы 1\u00a0:\u00a0${group(n1)} картада жолдың ұзындығы ${s} см. Масштабы 1\u00a0:\u00a0${group(n2)} картада бұл жолдың ұзындығы қандай болады?`),
    s * m, U.cm, [s / m, s + m, s * m * 10, s * (m + 1)],
    () => `${s} × ${group(n1)} ÷ ${group(n2)} = ${s * m} см`);
}

// ---------- 3. Уравнения ----------
const ax = (a, v = 'x') => a === 1 ? v : a === -1 ? '−' + v : num(a) + v;
const plus = n => n < 0 ? ` − ${num(-n)}` : ` + ${num(n)}`;
const lin = (a, b) => ax(a) + (b ? plus(b) : '');
const nz = (m, min = 1) => sg() * R(min, m);
const SOLVE = L('Перенесите слагаемые с x в одну часть, числа — в другую (при переносе знак меняется).',
                'x бар қосылғыштарды бір жағына, сандарды екінші жағына шығарыңыз (көшіргенде таңба өзгереді).');
function eqQ(eq, x, wrong, hint) {
  return build({
    text: l => `<span class="task">${L('Решите уравнение', 'Теңдеуді шешіңіз')(l)}</span>${nw(eq)}`,
    answer: mk(x), wrong: [-x, ...wrong].filter(Number.isInteger).map(v => mk(v)),
    fill: k => mk(x + k), fmt: v => `x = ${num(v)}`,
    sol: l => `${hint(l)}<br>x = ${num(x)}. ${L('Проверьте подстановкой в уравнение.', 'Теңдеуге қойып тексеріңіз.')(l)}`
  });
}
function genEquations(sel, lv) {
  const type = pick(sel.type), M = { easy: 9, med: 12, hard: 20 }[lv], x = nz(M);
  if (type === 'lin') {
    if (lv === 'easy') {
      const t = R(1, 4), a = nz(M, 2);
      if (t === 1) return eqQ(`x${plus(a)} = ${num(x + a)}`, x, [x + 2 * a, x + 1, x - 1], SOLVE);
      if (t === 2) return eqQ(`${num(a)} − x = ${num(a - x)}`, x, [2 * a - x, x + 1, x - 1], SOLVE);
      if (t === 3) return eqQ(`${ax(a)} = ${num(a * x)}`, x, [a * x - a, x + 1, x - 1],
        L('Разделите обе части на коэффициент при x.', 'Екі жағын да x-тің коэффициентіне бөліңіз.'));
      return eqQ(`x ÷ ${par(mk(a))} = ${num(x)}`, a * x, [x + a, -a * x, x - a],
        L('Чтобы найти делимое, умножьте частное на делитель.', 'Бөлінгішті табу үшін бөліндіні бөлгішке көбейтіңіз.'));
    }
    const a = nz(lv === 'hard' ? 15 : 9, 2), b = nz(M * 2);
    let c = nz(9); while (c === a) c = nz(9);
    if (lv === 'med' && Math.random() < .5)
      return eqQ(`${lin(a, b)} = ${num(a * x + b)}`, x, [(a * x + 2 * b) / a, x + 1, x - 1, x + 2], SOLVE);
    const d = (a - c) * x + b;
    return eqQ(`${lin(a, b)} = ${lin(c, d)}`, x, [(d + b) / (a - c), (d - b) / (a + c), x + 1, x - 2], SOLVE);
  }
  if (type === 'br') {
    const a = lv === 'easy' ? R(2, 6) : nz(9, 2), b = nz(M);
    const open = L('Сначала раскройте скобки (следите за знаками), затем приведите подобные.',
                   'Алдымен жақшаны ашыңыз (таңбаларға мұқият болыңыз), содан кейін ұқсас мүшелерді біріктіріңіз.');
    if (lv !== 'hard') return eqQ(`${num(a)}(${lin(1, b)}) = ${num(a * (x + b))}`, x, [x + 2 * b, x + b, x - b, x + 1], open);
    let c = R(2, 9); while (c === a) c = R(2, 9);
    const d = nz(M), e = a * (x + b) - c * (x + d);
    return eqQ(`${num(a)}(${lin(1, b)}) − ${c}(${lin(1, d)}) = ${num(e)}`, x, [x + 2 * d, x + 1, x - 1, x + b], open);
  }
  if (type === 'prop') {
    // (x + s) / k = p / q
    const q = R(2, lv === 'easy' ? 5 : 9), m = R(2, 6), k = q * m, p = nz(lv === 'hard' ? 15 : 9);
    const s = lv === 'easy' ? 0 : nz(M), root = m * p - s;
    const left = fracHtml(s ? lin(1, s) : 'x', k), right = (p < 0 ? '−' : '') + fracHtml(Math.abs(p), q);
    return eqQ(`${left} = ${right}`, root, [m * p + s, p * q - s, root + m, root - 1],
      L('Основное свойство пропорции: произведение крайних членов равно произведению средних.',
        'Пропорцияның негізгі қасиеті: шеткі мүшелерінің көбейтіндісі ортаңғы мүшелерінің көбейтіндісіне тең.'));
  }
  // модуль: |x + a| = b
  const a = lv === 'easy' ? 0 : nz(M), b = R(1, M), roots = [-b - a, b - a];
  const fmt = v => `x = ${num(Math.min(...v))}; x = ${num(Math.max(...v))}`;
  return build({
    text: l => `<span class="task">${L('Решите уравнение', 'Теңдеуді шешіңіз')(l)}</span>${nw(`|${a ? lin(1, a) : 'x'}| = ${b}`)}`,
    answer: roots,
    wrong: [[a - b, a + b], [-b - a, b + a], [-b, b], [b - a - 1, b - a + 1]].filter(v => v[0] !== v[1]),
    fill: k => [roots[0] + k, roots[1] + k], fmt,
    sol: l => `${L('Выражение под модулем равно', 'Модуль ішіндегі өрнек тең')(l)} ${b} ${L('или', 'немесе')(l)} −${b}. ${fmt(roots)}`
  });
}

// ---------- 4. Текстовые задачи ----------
const WORD = {
  motion(lv) {
    const v1 = R(4, 9) * 10, v2 = v1 - pick([5, 10, 15]), t = R(2, lv === 'hard' ? 6 : 4);
    const kind = lv === 'easy' ? pick(['meetS', 'one']) : lv === 'med' ? pick(['meetT', 'meetS', 'catch']) : pick(['catch', 'river', 'meetT']);
    if (kind === 'one') return amount(
      L(`Автомобиль проехал ${v1 * t} км за ${t} ч. Найдите его скорость.`, `Автомобиль ${v1 * t} км жолды ${t} сағатта жүріп өтті. Оның жылдамдығын табыңыз.`),
      v1, U.kmh, [v1 + 10, v1 - 5, v1 * t - t, v1 + 5], () => `v = s ÷ t = ${v1 * t} ÷ ${t} = ${v1}`);
    if (kind === 'meetS') return amount(
      L(`Из двух городов одновременно навстречу друг другу выехали два автомобиля со скоростями ${v1} км/ч и ${v2} км/ч. Они встретились через ${t} ч. Найдите расстояние между городами.`,
        `Екі қаладан бір мезгілде бір-біріне қарама-қарсы екі автомобиль шықты. Жылдамдықтары ${v1} км/сағ және ${v2} км/сағ. Олар ${t} сағаттан кейін кездесті. Қалалардың арақашықтығын табыңыз.`),
      (v1 + v2) * t, U.km, [(v1 - v2) * t, v1 * t, v1 + v2, (v1 + v2) * (t + 1)], () => `(${v1} + ${v2}) × ${t} = ${(v1 + v2) * t} км`);
    if (kind === 'meetT') return amount(
      L(`Расстояние между городами ${(v1 + v2) * t} км. Из них одновременно навстречу друг другу выехали два автомобиля со скоростями ${v1} км/ч и ${v2} км/ч. Через сколько часов они встретятся?`,
        `Екі қаланың арақашықтығы ${(v1 + v2) * t} км. Олардан бір мезгілде бір-біріне қарама-қарсы жылдамдықтары ${v1} км/сағ және ${v2} км/сағ екі автомобиль шықты. Олар неше сағаттан кейін кездеседі?`),
      t, U.h, [t + 1, t - 1, t * 2, t + .5], () => `${(v1 + v2) * t} ÷ (${v1} + ${v2}) = ${t}`);
    if (kind === 'catch') {
      const slow = R(10, 15), diff = pick([2, 3, 4, 5]), time = R(2, 5), gap = diff * time;
      return amount(
        L(`Расстояние между двумя велосипедистами ${gap} км. Они одновременно поехали в одном направлении: передний со скоростью ${slow} км/ч, задний — ${slow + diff} км/ч. Через сколько часов задний догонит переднего?`,
          `Екі велосипедшінің арақашықтығы ${gap} км. Олар бір мезгілде бір бағытта жолға шықты: алдыңғысының жылдамдығы ${slow} км/сағ, артқысынікі ${slow + diff} км/сағ. Артқысы алдыңғысын неше сағаттан кейін қуып жетеді?`),
        time, U.h, [time + 1, time - 1, time * 2, time + 2], () => `${gap} ÷ (${slow + diff} − ${slow}) = ${time}`);
    }
    const v = R(12, 25), u = R(2, 4), h = R(2, 5);
    return amount(
      L(`Собственная скорость катера ${v} км/ч, скорость течения реки ${u} км/ч. За сколько часов катер пройдёт ${(v - u) * h} км против течения?`,
        `Катердің меншікті жылдамдығы ${v} км/сағ, өзен ағысының жылдамдығы ${u} км/сағ. Катер ағысқа қарсы ${(v - u) * h} км жолды неше сағатта жүреді?`),
      h, U.h, [h + 1, h - 1, h + 2, h * 2], () => `${(v - u) * h} ÷ (${v} − ${u}) = ${h}`);
  },
  percent(lv) {
    const p = pick(lv === 'easy' ? [10, 20, 25, 50] : [5, 15, 20, 30, 35, 40, 60]), base = R(2, 30) * 100, part = base * p / 100;
    const kind = lv === 'easy' ? 'of' : lv === 'med' ? pick(['sale', 'whole']) : pick(['whole', 'twice']);
    if (kind === 'of') return amount(
      L(`В библиотеке ${base} книг. Учебники составляют ${p}% всех книг. Сколько в библиотеке учебников?`,
        `Кітапханада ${base} кітап бар. Оқулықтар барлық кітаптың ${p}%-ын құрайды. Кітапханада неше оқулық бар?`),
      part, '', [base - part, part * 10, part + p, part / 10], () => `${base} × ${p} ÷ 100 = ${part}`);
    if (kind === 'sale') return amount(
      L(`Куртка стоила ${base * 10} тг. Её цену снизили на ${p}%. Сколько стоит куртка теперь?`,
        `Күртенің бағасы ${base * 10} тг болды. Оның бағасы ${p}%-ға арзандады. Күрте қазір қанша тұрады?`),
      base * 10 - part * 10, U.tg, [part * 10, base * 10 + part * 10, base * 10 - p, base * 10 - p * 100],
      () => `${base * 10} × (100 − ${p}) ÷ 100 = ${base * 10 - part * 10}`);
    if (kind === 'whole') return amount(
      L(`Турист прошёл ${part} м, это ${p}% всего маршрута. Найдите длину всего маршрута.`,
        `Турист ${part} м жүрді, бұл бүкіл маршруттың ${p}%-ы. Бүкіл маршруттың ұзындығын табыңыз.`),
      base, U.m, [part * p / 100, part + p, base - part, base * 2], () => `${part} ÷ ${p} × 100 = ${base}`);
    const q = pick([10, 20, 30, 50]), price = R(2, 20) * 1000, up = price * (100 + q) / 100, end = up * (100 - q) / 100;
    return amount(
      L(`Товар стоил ${price} тг. Сначала цену повысили на ${q}%, а потом снизили на ${q}%. Какой стала цена?`,
        `Тауардың бағасы ${price} тг болды. Алдымен бағасы ${q}%-ға қымбаттады, кейін ${q}%-ға арзандады. Соңғы бағасы қандай?`),
      end, U.tg, [price, up, price * (100 - q) / 100, price + price * q / 100 / 10],
      () => `${price} → ${up} → ${end}`);
  },
  work(lv) {
    const set = { easy: [[3, 6, 2], [4, 12, 3], [6, 3, 2]], med: [[6, 12, 4], [10, 15, 6], [12, 24, 8], [9, 18, 6]], hard: [[20, 30, 12], [12, 36, 9], [14, 35, 10], [21, 28, 12], [24, 40, 15]] };
    const [a, b, t] = pick(set[lv]);
    return amount(
      L(`Первая труба наполняет бассейн за ${a} ч, вторая — за ${b} ч. За сколько часов наполнят бассейн обе трубы вместе?`,
        `Бірінші құбыр бассейнді ${a} сағатта, екіншісі ${b} сағатта толтырады. Екі құбыр бірге бассейнді неше сағатта толтырады?`),
      t, U.h, [a + b, (a + b) / 2, Math.abs(a - b), t + 1],
      () => `1/${a} + 1/${b} = 1/${t} ⇒ t = ${t}`);
  },
  ratio(lv) {
    let a = R(1, lv === 'easy' ? 3 : 7), b = R(2, lv === 'easy' ? 5 : 9);
    while (a >= b || gcd(a, b) > 1) { a = R(1, 7); b = R(2, 9); }
    const k = R(3, lv === 'hard' ? 40 : 12);
    if (lv === 'hard') {
      const c = b + R(1, 4), total = (a + b + c) * k;
      return amount(
        L(`Число ${total} разделили на три части в отношении ${a} : ${b} : ${c}. Найдите наибольшую часть.`,
          `${total} санын ${a} : ${b} : ${c} қатынасында үш бөлікке бөлді. Ең үлкен бөлігін табыңыз.`),
        c * k, '', [a * k, b * k, k, total - c * k], () => `${total} ÷ (${a} + ${b} + ${c}) = ${k}; ${k} × ${c} = ${c * k}`);
    }
    const total = (a + b) * k, big = Math.random() < .5, res = (big ? b : a) * k;
    return amount(
      L(`Верёвку длиной ${total} м разрезали на две части в отношении ${a} : ${b}. Найдите длину ${big ? 'большей' : 'меньшей'} части.`,
        `Ұзындығы ${total} м арқанды ${a} : ${b} қатынасында екі бөлікке кесті. ${big ? 'Үлкен' : 'Кіші'} бөлігінің ұзындығын табыңыз.`),
      res, U.m, [total - res, k, total / 2, res + k], () => `${total} ÷ (${a} + ${b}) = ${k}; ${k} × ${big ? b : a} = ${res}`);
  },
  numbers(lv) {
    const x = R(5, lv === 'easy' ? 20 : 60), k = R(2, lv === 'easy' ? 3 : 6), d = R(3, 25);
    const kind = lv === 'easy' ? 'times' : lv === 'med' ? pick(['times', 'more', 'avg']) : pick(['more', 'avg', 'both']);
    if (kind === 'times') return amount(
      L(`Сумма двух чисел равна ${x * (k + 1)}. Одно из них в ${k} раза${k >= 5 ? '' : ''} больше другого. Найдите меньшее число.`.replace(/в ([56]) раза/, 'в $1 раз'),
        `Екі санның қосындысы ${x * (k + 1)}. Біреуі екіншісінен ${k} есе артық. Кіші санды табыңыз.`),
      x, '', [x * k, x * (k + 1) / k, x + k, x * (k + 1) - k], () => `x + ${k}x = ${x * (k + 1)} ⇒ x = ${x}`);
    if (kind === 'more') return amount(
      L(`Сумма двух чисел равна ${2 * x + d}, а их разность равна ${d}. Найдите большее число.`,
        `Екі санның қосындысы ${2 * x + d}, ал айырмасы ${d}. Үлкен санды табыңыз.`),
      x + d, '', [x, 2 * x, x + 2 * d, x + d + 1], () => `(${2 * x + d} + ${d}) ÷ 2 = ${x + d}`);
    if (kind === 'both') return amount(
      L(`Одно число в ${k} раза больше другого. Если к меньшему прибавить ${(k - 1) * x}, числа станут равными. Найдите меньшее число.`.replace(/в ([56]) раза/, 'в $1 раз'),
        `Бір сан екіншісінен ${k} есе артық. Кіші санға ${(k - 1) * x} қосса, сандар теңеседі. Кіші санды табыңыз.`),
      x, '', [x * k, (k - 1) * x, x + k, x + 1], () => `${k}x = x + ${(k - 1) * x} ⇒ x = ${x}`);
    const avg = R(20, 60), a = avg + R(-12, 12), b = avg + R(-12, 12), c = 3 * avg - a - b;
    return amount(
      L(`Среднее арифметическое трёх чисел равно ${avg}. Два из них — ${a} и ${b}. Найдите третье число.`,
        `Үш санның арифметикалық ортасы ${avg}. Олардың екеуі ${a} және ${b}. Үшінші санды табыңыз.`),
      c, '', [avg, 2 * avg - a, c + 3, c - 2], () => `${avg} × 3 − ${a} − ${b} = ${c}`);
  }
};
const genWord = (sel, lv) => WORD[pick(sel.type)](lv);

// ---------- описание тем ----------
const g = (name, label, items) => ({ name, label, items });
const TOPICS = {
  rational: {
    ico: '±', title: L('Рациональные числа', 'Рационал сандар'),
    desc: L('Действия с числами разных знаков', 'Таңбалары әр түрлі сандармен амалдар'),
    groups: [
      g('op', L('Действия', 'Амалдар'), [['add', L('Сложение', 'Қосу'), 1], ['sub', L('Вычитание', 'Азайту'), 1], ['mul', L('Умножение', 'Көбейту'), 1], ['div', L('Деление', 'Бөлу'), 1]]),
      g('kind', L('Числа', 'Сандар'), [['int', L('Целые', 'Бүтін'), 1], ['dec', L('Десятичные', 'Ондық бөлшектер'), 1], ['frac', L('Обыкновенные дроби', 'Жай бөлшектер'), 0]])
    ],
    gen: genRational
  },
  scale: {
    ico: '1:n', title: L('Масштаб', 'Масштаб'),
    desc: L('Карты, планы и чертежи', 'Карталар, жоспарлар және сызбалар'),
    groups: [g('type', L('Виды заданий', 'Тапсырма түрлері'), [['real', L('Расстояние на местности', 'Жердегі арақашықтық'), 1], ['map', L('Длина на карте', 'Картадағы ұзындық'), 1], ['find', L('Найти масштаб', 'Масштабты табу'), 1], ['draw', L('Чертёж', 'Сызба'), 1], ['adv', L('Площадь и две карты', 'Аудан және екі карта'), 1]])],
    gen: genScale
  },
  equations: {
    ico: 'x=?', title: L('Уравнения', 'Теңдеулер'),
    desc: L('Линейные, со скобками, пропорции, модуль', 'Сызықтық, жақшалы, пропорция, модуль'),
    groups: [g('type', L('Виды уравнений', 'Теңдеу түрлері'), [['lin', L('Линейные', 'Сызықтық'), 1], ['br', L('Со скобками', 'Жақшалы'), 1], ['prop', L('Пропорции', 'Пропорция'), 1], ['mod', L('С модулем', 'Модульді'), 1]])],
    gen: genEquations
  },
  word: {
    ico: 'Аа', title: L('Текстовые задачи', 'Мәтінді есептер'),
    desc: L('Движение, проценты, работа, отношения', 'Қозғалыс, пайыз, жұмыс, қатынас'),
    groups: [g('type', L('Виды задач', 'Есеп түрлері'), [['motion', L('Движение', 'Қозғалыс'), 1], ['percent', L('Проценты', 'Пайыз'), 1], ['work', L('Совместная работа', 'Бірлескен жұмыс'), 1], ['ratio', L('Отношения', 'Қатынас'), 1], ['numbers', L('Задачи на числа', 'Сандарға есептер'), 1]])],
    gen: genWord
  }
};
// общий тест: темы чередуются равномерно
const allOf = id => Object.fromEntries(TOPICS[id].groups.map(gr => [gr.name, gr.items.map(i => i[0])]));
let bag = [];
TOPICS.mixed = {
  ico: '★', title: L('Тест по всем темам', 'Барлық тақырып бойынша тест'),
  desc: L('Смешанные задания, как на экзамене', 'Емтихандағыдай аралас тапсырмалар'),
  groups: [g('topic', L('Темы', 'Тақырыптар'), ['rational', 'scale', 'equations', 'word'].map(id => [id, TOPICS[id].title, 1]))],
  gen(sel, lv) {
    bag = bag.filter(id => sel.topic.includes(id));
    if (!bag.length) bag = shuffle(sel.topic);
    const id = bag.pop();
    return TOPICS[id].gen(allOf(id), lv);
  }
};
if (typeof module !== 'undefined') module.exports = { TOPICS, allOf };
