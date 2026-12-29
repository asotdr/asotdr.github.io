const root = document.documentElement;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
// Set the theme before the page paints
root.dataset.theme = store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON = {
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>'),
  moon: svg('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7.1 19.7l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>')
};
const $ = s => document.querySelector(s);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
const load = async id => {
  const r = await fetch(`chapters/${id}.html`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(r.status);
  return r.text();
};

function button(icon, label, onClick) {
  const b = el('button', { className: 'icon', innerHTML: icon });
  b.setAttribute('aria-label', label);
  b.onclick = onClick;
  $('.tools').append(b);
  return b;
}

document.addEventListener('DOMContentLoaded', () => {
  $('.brand').textContent = NOVEL.title;
  const themeIcon = () => root.dataset.theme === 'dark' ? ICON.sun : ICON.moon;
  const theme = button(themeIcon(), 'Toggle light or dark mode', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', root.dataset.theme);
    theme.innerHTML = themeIcon();
  });
  $('#toc') ? home() : reader();
});

function home() {
  document.title = NOVEL.title;
  $('#title').textContent = NOVEL.title;
  $('#synopsis').textContent = NOVEL.synopsis;
  $('#author').textContent = NOVEL.author;
  $('#cover').src = NOVEL.cover;
  $('#raws').href = NOVEL.raws;
  NOVEL.volumes.forEach((vol, i) => {
    const box = el('details', { open: i === 0 });
    box.append(el('summary', { textContent: vol.title }));
    vol.chapters.forEach(c => {
      const row = el('a', { className: 'row', href: `chapter.html?c=${c.id}` });
      const date = new Date(c.date + 'T00:00').toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
      const time = el('span', { className: 'meta' });
      row.append(el('span', { textContent: c.title }), el('time', { className: 'meta', textContent: date, dateTime: c.date }), time);
      box.append(row);
      // Reading time: about 230 words per minute
      load(c.id).then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        doc.querySelectorAll('style,script').forEach(n => n.remove());
        const words = doc.body.textContent.trim().split(/\s+/).length;
        time.textContent = `${Math.max(1, Math.ceil(words / 230))} min read`;
      }).catch(() => {});
    });
    $('#toc').append(box);
  });
}

async function reader() {
  settings();
  const all = NOVEL.volumes.flatMap(v => v.chapters);
  const id = new URLSearchParams(location.search).get('c') || all[0]?.id;
  const i = all.findIndex(c => c.id === id);
  if (i < 0) { $('#content').textContent = 'Chapter not found. Return to the table of contents.'; }
  else {
    document.title = `${all[i].title} | ${NOVEL.title}`;
    $('#ch-title').textContent = all[i].title;
    try { $('#content').innerHTML = await load(id); footnotes(); }
    catch { $('#content').textContent = `Could not load chapters/${id}.html. Check the file name. (Previewing on your computer needs a local server.)`; }
  }
  const link = (c, text, cls) => c
    ? el('a', { textContent: text, href: `chapter.html?c=${c.id}`, className: cls })
    : el('span', { textContent: text, className: cls + ' off' });
  $('#pager').append(
    link(all[i - 1], 'Previous', 'btn'),
    el('a', { textContent: 'Table of contents', href: 'index.html#toc' }),
    link(i < 0 ? null : all[i + 1], 'Next', 'btn'));
}

function footnotes() {
  const pop = $('#pop');
  document.querySelectorAll('#content fn').forEach((note, i) => {
    const n = i + 1, html = note.innerHTML;
    const ref = el('a', { className: 'ref', id: `ref${n}`, href: `#note${n}`, textContent: n });
    note.replaceWith(ref);
    const li = el('li', { id: `note${n}`, innerHTML: html + ' ' });
    li.append(el('a', { href: `#ref${n}`, textContent: '↩', ariaLabel: 'Back to text' }));
    $('#notes ol').append(li);
    $('#notes').hidden = false;
    ref.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      pop.innerHTML = `<div>${html}</div><a href="#note${n}">Go to footnote ${n}</a>`;
      pop.hidden = false;
      const r = ref.getBoundingClientRect();
      pop.style.left = Math.max(12, Math.min(r.left, root.clientWidth - pop.offsetWidth - 12)) + 'px';
      pop.style.top = r.bottom + scrollY + 8 + 'px';
    };
  });
  document.addEventListener('click', e => { if (!pop.contains(e.target) || e.target.closest('a')) pop.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pop.hidden = true; });
}

function settings() {
  const def = { width: 900, size: 18, line: 1.8, para: 1.2, font: "'Inter', sans-serif" };
  let s = { ...def, ...store.get('reader') };
  const fonts = { 'Inter': def.font, 'Source Sans': "'Source Sans 3', sans-serif", 'Nunito': "'Nunito', sans-serif",
    'Lora': "'Lora', serif", 'Literata': "'Literata', serif", 'Merriweather': "'Merriweather', serif", 'Georgia': 'Georgia, serif' };
  const slider = (k, label, min, max, step) => `<label>${label}<output></output><input type="range" name="${k}" min="${min}" max="${max}" step="${step}"></label>`;
  const panel = el('div', { id: 'panel', hidden: true, innerHTML:
    `<label>Font<select name="font">${Object.entries(fonts).map(([n, v]) => `<option value="${v}">${n}</option>`).join('')}</select></label>`
    + slider('size', 'Font size', 14, 28, 1) + slider('width', 'Page width', 560, 1400, 20)
    + slider('line', 'Line height', 1.3, 2.4, .1) + slider('para', 'Paragraph spacing', .4, 2.4, .1)
    + '<button type="button">Reset</button>' });
  const apply = () => {
    for (const [k, v] of Object.entries(s)) {
      root.style.setProperty('--r-' + k, k === 'width' || k === 'size' ? v + 'px' : k === 'para' ? v + 'em' : v);
      const input = panel.querySelector(`[name="${k}"]`);
      input.value = v;
      const out = input.parentElement.querySelector('output');
      if (out) out.textContent = v;
    }
    store.set('reader', s);
  };
  panel.oninput = e => { s[e.target.name] = e.target.value; apply(); };
  panel.querySelector('button').onclick = () => { s = { ...def }; apply(); };
  document.body.append(panel);
  button(ICON.gear, 'Reader settings', () => panel.hidden = !panel.hidden);
  apply();
}
