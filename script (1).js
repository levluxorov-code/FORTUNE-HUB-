const KEY = 'codeOfFortune.v1';
const app = document.getElementById('app');
const modal = document.getElementById('modal');
const form = document.getElementById('form');

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const ago = (months, day = 1) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - months); d.setDate(day); return iso(d); };
const money = n => Number(n).toLocaleString('ru-RU') + ' ₸';
const date = s => s.split('-').reverse().join('.');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function demo() {
  const ops = [];
  [[180000, 65000], [240000, 80000], [210000, 95000], [320000, 90000], [290000, 110000], [380000, 120000]]
    .forEach(([inc, exp], i) => {
      ops.push({ id: uid(), type: 'Доход', sum: inc, category: 'Заказы', date: ago(5 - i), note: 'Демо: оплата заказа' });
      ops.push({ id: uid(), type: 'Расход', sum: exp, category: 'Реклама', date: ago(5 - i), note: 'Демо: продвижение' });
    });
  const courses = {
    'Python': ['Переменные и типы', 'Условия и циклы', 'Функции', 'Telegram-боты'],
    'HTML': ['Структура страницы', 'Теги и ссылки', 'Формы', 'Семантика'],
    'CSS': ['Селекторы', 'Flexbox', 'Grid', 'Адаптивность'],
    'JavaScript': ['Основы синтаксиса', 'DOM', 'События', 'localStorage'],
    'Vibe Coding': ['Постановка задачи ИИ', 'Проверка кода', 'Отладка', 'Публикация проекта']
  };
  const topics = [];
  Object.entries(courses).forEach(([course, list]) => list.forEach((name, i) => topics.push({ id: uid(), course, name, done: i === 0 })));
  return {
    projects: [
      { id: uid(), name: 'MY BUSINESS', desc: 'Telegram-бот', status: 'разработка', date: today() },
      { id: uid(), name: 'ROYAL BARBER', desc: 'Сайт барбершопа', status: 'идея', date: today() }
    ],
    ops,
    clients: [{ id: uid(), name: 'Демо: Айдар', contact: '+7 700 000 00 00', desc: 'Сайт для барбершопа', status: 'В работе', sum: 150000 }],
    goals: [{ id: uid(), name: 'Новый ноутбук', need: 600000, saved: 225000 }],
    topics
  };
}

let data;
try {
  data = JSON.parse(localStorage.getItem(KEY));
} catch (e) { data = null; }
if (!data) { data = demo(); save(); }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch (e) { alert('Не удалось сохранить: хранилище браузера недоступно или заполнено.'); }
}

/* Поля форм: [ключ, подпись, тип, варианты] */
const schema = {
  projects: ['проект', [['name', 'Название'], ['desc', 'Описание', 'textarea'], ['status', 'Статус', 'select', ['идея', 'разработка', 'завершён']], ['date', 'Дата создания', 'date']]],
  ops: ['операцию', [['type', 'Тип', 'select', ['Доход', 'Расход']], ['sum', 'Сумма, ₸', 'number'], ['category', 'Категория', 'select', ['Заказы', 'Продажи', 'Реклама', 'Сервисы', 'Оборудование', 'Обучение', 'Прочее']], ['date', 'Дата', 'date'], ['note', 'Комментарий', 'optional']]],
  clients: ['клиента', [['name', 'Имя'], ['contact', 'Контакт'], ['desc', 'Описание заказа', 'textarea'], ['status', 'Статус заказа', 'select', ['Новый', 'В работе', 'Выполнен', 'Отменён']], ['sum', 'Стоимость, ₸', 'number']]],
  goals: ['цель', [['name', 'Название цели'], ['need', 'Необходимая сумма, ₸', 'number'], ['saved', 'Уже накоплено, ₸', 'number']]],
  topics: ['тему', [['course', 'Направление', 'select', ['Python', 'HTML', 'CSS', 'JavaScript', 'Vibe Coding']], ['name', 'Название темы']]]
};

let page = 'home';
let editing = null;

function openForm(type, id) {
  const item = data[type].find(x => x.id === id) || {};
  editing = { type, id };
  document.getElementById('formTitle').textContent = (id ? 'Изменить ' : 'Добавить ') + schema[type][0];
  document.getElementById('fields').innerHTML = schema[type][1].map(([key, label, kind = 'text', options]) => {
    const value = item[key] ?? (kind === 'date' ? today() : '');
    let input;
    if (kind === 'select') input = `<select name="${key}">${options.map(o => `<option ${o === value ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    else if (kind === 'textarea') input = `<textarea name="${key}" rows="3" required>${esc(value)}</textarea>`;
    else if (kind === 'number') input = `<input name="${key}" type="number" inputmode="decimal" step="any" min="${key === 'saved' ? 0 : 1}" value="${esc(value)}" required>`;
    else input = `<input name="${key}" type="${kind === 'date' ? 'date' : 'text'}" value="${esc(value)}" ${kind === 'optional' ? '' : 'required'}>`;
    return `<label class="field">${label}${input}</label>`;
  }).join('');
  modal.showModal();
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  for (const [key, , kind] of schema[editing.type][1]) {
    if (kind === 'number') values[key] = Number(values[key]);
    else values[key] = values[key].trim();
    if (kind !== 'optional' && values[key] === '') return alert('Заполните все обязательные поля.');
  }
  const list = data[editing.type];
  const old = list.find(x => x.id === editing.id);
  if (old) Object.assign(old, values);
  else list.push({ id: uid(), done: false, ...values });
  save();
  modal.close();
  render();
});
document.getElementById('cancel').onclick = () => modal.close();

const sumOf = list => list.reduce((s, x) => s + Number(x.sum), 0);
const byType = type => sumOf(data.ops.filter(o => o.type === type));
const percent = (a, b) => b ? Math.min(100, Math.floor(a / b * 100)) : 0;
const head = (title, type) => `<div class="head"><h1>${title}</h1>${type ? `<button class="btn" data-add="${type}">+ Добавить</button>` : ''}</div>`;
const buttons = (type, id) => `<div class="actions"><button class="btn ghost small" data-edit="${type}" data-id="${id}">Изменить</button><button class="btn ghost small danger" data-del="${type}" data-id="${id}">Удалить</button></div>`;
const stat = (label, value, cls = '') => `<div class="card ${cls}"><div class="muted">${label}</div><div class="big">${value}</div></div>`;
const bar = p => `<div class="bar"><b style="width:${p}%"></b></div>`;
const empty = '<div class="card muted">Записей пока нет. Нажмите «+ Добавить».</div>';

function chart() {
  const months = [5, 4, 3, 2, 1, 0].map(n => {
    const key = ago(n).slice(0, 7);
    const list = data.ops.filter(o => o.date.startsWith(key));
    return {
      name: new Date(key + '-02').toLocaleString('ru-RU', { month: 'short' }),
      inc: sumOf(list.filter(o => o.type === 'Доход')),
      exp: sumOf(list.filter(o => o.type === 'Расход'))
    };
  });
  const max = Math.max(1, ...months.flatMap(m => [m.inc, m.exp]));
  return `<div class="card"><h2>Финансы за 6 месяцев</h2><div class="chart">${months.map(m => `
    <div class="month"><div class="bars">
      <span class="in" style="height:${m.inc / max * 100}%" title="Доход: ${money(m.inc)}"></span>
      <span class="out" style="height:${m.exp / max * 100}%" title="Расход: ${money(m.exp)}"></span>
    </div>${m.name}</div>`).join('')}</div>
    <div class="legend"><span><i class="in"></i>Доходы</span><span><i class="out"></i>Расходы</span></div></div>`;
}

const views = {
  home() {
    const inc = byType('Доход'), exp = byType('Расход');
    const hour = new Date().getHours();
    const hello = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
    return head(`${hello}! Ваш бизнес сегодня`) + `
      <div class="stats">
        ${stat('Чистая прибыль за всё время', money(inc - exp), 'hero')}
        ${stat('Проектов', data.projects.length)}
        ${stat('Общий доход', money(inc), 'plus')}
        ${stat('Расходы', money(exp), 'minus')}
        ${stat('Клиентов', data.clients.length)}
      </div>${chart()}`;
  },
  projects() {
    return head('Проекты', 'projects') + `<div class="grid">${data.projects.map(p => `
      <article class="card"><h3>${esc(p.name)}</h3><span class="tag">${p.status}</span>
      <p class="text">${esc(p.desc)}</p><p class="muted">Создан ${date(p.date)}</p>${buttons('projects', p.id)}</article>`).join('') || empty}</div>`;
  },
  finance() {
    const inc = byType('Доход'), exp = byType('Расход');
    const history = [...data.ops].sort((a, b) => b.date.localeCompare(a.date));
    return head('Финансы', 'ops') + `
      <div class="stats">${stat('Баланс', money(inc - exp), 'hero')}${stat('Доходы', money(inc), 'plus')}${stat('Расходы', money(exp), 'minus')}</div>
      <div class="card"><h2>История операций</h2>${history.map(o => `
        <div class="row"><div><h3>${esc(o.category)}</h3><div class="muted">${date(o.date)} ${esc(o.note)}</div></div>
        <div class="end"><b class="${o.type === 'Доход' ? 'plus' : 'minus'}">${o.type === 'Доход' ? '+' : '−'}${money(o.sum)}</b>${buttons('ops', o.id)}</div></div>`).join('') || '<p class="muted">Операций пока нет.</p>'}</div>`;
  },
  clients() {
    return head('Клиенты', 'clients') + `<div class="grid">${data.clients.map(c => `
      <article class="card"><h3>${esc(c.name)}</h3><div class="muted">${esc(c.contact)}</div><span class="tag">${c.status}</span>
      <p class="text">${esc(c.desc)}</p><div class="big">${money(c.sum)}</div>${buttons('clients', c.id)}</article>`).join('') || empty}</div>`;
  },
  goals() {
    return head('Цели', 'goals') + `<div class="grid">${data.goals.map(g => {
      const p = percent(g.saved, g.need);
      return `<article class="card"><h3>${esc(g.name)}</h3>${bar(p)}<b>${p}%</b>
        <p class="muted">${money(g.saved)} из ${money(g.need)}</p>${buttons('goals', g.id)}</article>`;
    }).join('') || empty}</div>`;
  },
  learn() {
    const done = list => percent(list.filter(t => t.done).length, list.length);
    const total = done(data.topics);
    return head('Обучение', 'topics') + `<div class="card" style="margin-bottom:14px"><b>Общий прогресс: ${total}%</b>${bar(total)}</div>
      <div class="grid">${schema.topics[1][0][3].map(course => {
        const list = data.topics.filter(t => t.course === course);
        return `<article class="card"><h2>${course}</h2>${bar(done(list))}<p class="muted">Пройдено ${done(list)}%</p>${list.map(t => `
          <div class="topic"><label><input type="checkbox" data-check="${t.id}" ${t.done ? 'checked' : ''}><span>${esc(t.name)}</span></label>
          <button class="icon" data-edit="topics" data-id="${t.id}" aria-label="Изменить тему">✎</button>
          <button class="icon danger" data-del="topics" data-id="${t.id}" aria-label="Удалить тему">✕</button></div>`).join('')}</article>`;
      }).join('')}</div>`;
  }
};

function render() {
  app.innerHTML = views[page]();
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.page === page));
}

document.getElementById('nav').addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  page = btn.dataset.page;
  render();
  scrollTo(0, 0);
});

app.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { add, edit, del, id } = btn.dataset;
  if (add) openForm(add);
  if (edit) openForm(edit, id);
  if (del && confirm('Удалить запись?')) {
    data[del] = data[del].filter(x => x.id !== id);
    save();
    render();
  }
});

app.addEventListener('change', e => {
  const id = e.target.dataset.check;
  if (!id) return;
  data.topics.find(t => t.id === id).done = e.target.checked;
  save();
  render();
});

render();
