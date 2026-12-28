/* ENGINE + UI. No content here: see data-vietnam*.js and data-world.js. */
const $ = id => document.getElementById(id);
// The 12 Vietnamese zodiac animals, then squirrel and elephant (same set as BeHocVui)
const FACES = ['🐭', '🐃', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷', '🐿️', '🐘'];
const LEVELS = { easy: 'Lớp 1–3', hard: 'Lớp 4–5' };

/* ---------- Saved data ---------- */
// { kids: [{ id, name, face, level, openAll, stars: { easy: { 'vn-01': 3 }, hard: {} } }] }
const SAVE_KEY = 'bandokhampha:v1';
let save = { kids: [] };
try { save = JSON.parse(localStorage.getItem(SAVE_KEY)) || save; } catch { /* start fresh */ }
function store() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode: play unsaved */ }
}
let kid = null;
const totalStars = k => Object.values(k.stars).flatMap(Object.values).reduce((a, b) => a + b, 0);
const starsOf = id => kid.stars[kid.level][id] || 0;

/* ---------- Map ---------- */
const places = {};
/** One playable map. `noun` is what a single place on it is called. */
function atlasOf(name, noun, color, svg, regions, questions, names = {}) {
  const map = document.createElement('template');
  map.innerHTML = svg;
  for (const p of map.content.querySelectorAll('path[data-x]')) places[p.id] = { ...p.dataset, ...names[p.id] };
  return { name, noun, color, map, regions, questions };
}
const ATLASES = [
  atlasOf('Việt Nam', 'Nơi', '#ffd166', VIETNAM_MAP_SVG, VIETNAM_REGIONS, VIETNAM_QUESTIONS),
  atlasOf('Thế giới', 'Nước', '#8ecae6', WORLD_MAP_SVG, WORLD_REGIONS, WORLD_QUESTIONS, WORLD_COUNTRIES),
];
let atlas = ATLASES[0];

const ready = region => region.provinces.every(id => atlas.questions[id]);
const finished = region => region.provinces.every(id => starsOf(id));
const isOpen = i => i === 0 || kid.openAll || finished(atlas.regions[i - 1]);

function svgNode(tag, attrs, ...children) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  n.append(...children);
  return n;
}
function boundsOf(svg, ids) {
  const boxes = ids.map(id => svg.getElementById(id).getBBox());
  const x = Math.min(...boxes.map(b => b.x)), y = Math.min(...boxes.map(b => b.y));
  const w = Math.max(...boxes.map(b => b.x + b.width)) - x, h = Math.max(...boxes.map(b => b.y + b.height)) - y;
  return [x - 6, y - 6, w + 12, h + 12];
}
/** Draw far-away islands in frames beside the mainland, instead of at their true place. */
function addInsets(svg, insets) {
  const edge = Math.min(...insets.map(i => i.to[0]));
  svg.append(svgNode('clipPath', { id: 'mainland' }, svgNode('rect', { x: 0, y: 0, width: edge - 6, height: 2000 })));
  svg.querySelector('#vn-provinces').setAttribute('clip-path', 'url(#mainland)');
  svg.querySelector('#vn-labels').remove();
  insets.forEach(({ id, name, from, to: [x, y, width, height] }) => {
    const place = svg.getElementById(id), g = svgNode('g', { class: 'inset' });
    const label = svgNode('text', { x: x + width / 2, y: y + height });
    label.append(svgNode('tspan', { x: x + width / 2, dy: '1.1em' }, 'Quần đảo'), svgNode('tspan', { x: x + width / 2, dy: '1em' }, name));
    g.append(svgNode('rect', { x, y, width, height, rx: 8 }),
      svgNode('svg', { x, y, width, height, viewBox: from.join(' ') }, svgNode('use', { href: `#${id}`, 'stroke-width': 1.2 * Math.max(from[2] / width, from[3] / height) })), label);
    if (place.onclick) { g.classList.add('tap'); g.onclick = place.onclick; }
    svg.append(g);
  });
}
function zoomTo(svg, region) {
  const [x, y, w, h] = region.view ?? boundsOf(svg, region.provinces);
  svg.setAttribute('viewBox', `${x} ${y} ${w} ${h}`);
  if (region.insets) addInsets(svg, region.insets);
  // Numbers keep the same size on screen, however small the map is drawn
  new ResizeObserver(() => {
    const scale = Math.min(svg.clientWidth / w, svg.clientHeight / h);
    if (!scale) return;
    svg.style.setProperty('--num', `${18 / scale}px`);
    svg.querySelector('.ring')?.setAttribute('r', 20 / scale);
  }).observe(svg);
}
function putNumber(svg, id, n) {
  svg.append(svgNode('text', { class: 'num', x: places[id].x, y: places[id].y }, n));
}

/** Colour the place being asked about; a tiny country also gets a ring around it. */
function light(svg, id) {
  const p = svg.getElementById(id), box = p.getBBox();
  p.style.fill = 'var(--go)';
  if (Math.max(box.width, box.height) < 12) svg.append(svgNode('circle', { class: 'ring', cx: box.x + box.width / 2, cy: box.y + box.height / 2 }));
}

/* ---------- Sound ---------- */
let audio;
function beep(...notes) {
  try {
    audio ??= new AudioContext();
    notes.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .12;
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(.18, t);
      g.gain.exponentialRampToValueAtTime(.001, t + .22);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + .24);
    });
  } catch { /* no sound on this device */ }
}
/** Text as the voice reads it: "Singapore (Xin-ga-po)" is said "Xin-ga-po". */
function spoken(text) {
  for (const { name, say } of Object.values(places)) if (say) text = text.replaceAll(name, say);
  return text;
}

/* ---------- UI helpers ---------- */
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
/** Picture of an emoji; falls back to the system emoji when there is no file. */
function face(emoji) {
  const img = el('img', 'emoji');
  img.alt = emoji;
  img.src = `assets/images/emoji/${[...emoji].map(c => c.codePointAt(0).toString(16)).filter(c => c !== 'fe0f').join('-')}.svg`;
  img.onerror = () => img.replaceWith(el('span', 'glyph', emoji));
  return img;
}
function button(text, onclick, cls, mark) {
  const b = el('button', cls);
  b.append(el('span', '', text));
  if (mark) b.append(mark);
  b.onclick = onclick;
  return b;
}
function header(title, back) {
  hush();
  $('title').textContent = title;
  $('back').style.visibility = back ? 'visible' : 'hidden';
  $('back').onclick = back;
  $('stars').replaceChildren(...kid ? [face(kid.face), ` ⭐ ${totalStars(kid)}`] : []);
}
function centerScreen(friend, ...nodes) {
  const c = el('div', 'center');
  c.append(...nodes);
  $('main').replaceChildren(c, ...friend ? [friend] : []);
}
function mapScreen(friend, ...nodes) {
  const map = el('div'), side = el('div'), panel = el('section');
  map.id = 'map';
  side.id = 'side';
  panel.id = 'panel';
  map.append(atlas.map.content.cloneNode(true));
  panel.append(...nodes);
  side.append(panel, friend);
  $('main').replaceChildren(map, side);
  return map.querySelector('svg');
}

/* ---------- Buddy: Bé Trâu ---------- */
const TAP_LINES = ['Chào bé!', 'Cố lên nhé!', 'Tớ ở đây nè!', 'Mình đi khám phá nào!'];
const RIGHT_LINES = ['Đúng rồi!', 'Giỏi quá!', 'Tuyệt vời!'];
const RESULT_LINES = {
  3: 'Bé giỏi quá! Tớ cũng học được bao nhiêu điều hay!',
  2: 'Cảm ơn bé! Tớ biết thêm nhiều điều rồi.',
  1: 'Mình chơi lại lần nữa để thêm sao nhé!',
};
const pick = a => a[Math.floor(Math.random() * a.length)];

/**
 * Strip along the bottom: the buffalo in the right corner, its speech bubble and
 * `nodes` (the screen's action) beside it. Without 3D, the emoji buffalo stands in.
 */
function buddy(hello, ...nodes) {
  const box = el('div', 'buddy'), beside = el('div', 'beside'), stage = el('div', 'stage'), bubble = el('div', 'bubble');
  const stand = face('🐃');
  stage.append(stand);
  beside.append(bubble, ...nodes);
  box.append(beside, stage);
  let timer;
  box.say = (mood, text, keep) => {
    Buddy3D.react(mood);
    bubble.textContent = text;
    bubble.classList.toggle('show', Boolean(text));
    clearTimeout(timer);
    if (text && !keep) timer = setTimeout(() => bubble.classList.remove('show'), 2200);
  };
  stage.onclick = () => { beep(523, 392); box.say('wave', pick(TAP_LINES)); };
  Buddy3D.mount(stage).then(ok => {
    if (!ok) return;
    stage.querySelector('img')?.remove();
    if (hello && box.isConnected) Buddy3D.react(hello);
  });
  return box;
}

/* ---------- Children ---------- */
function showKids() {
  kid = null;
  if (!save.kids.length) return kidForm();
  header('Bản Đồ Khám Phá');
  const row = el('div', 'row');
  save.kids.forEach(k => {
    const card = el('div', 'card'), choose = el('button', 'kid'), edit = el('button', 'edit', '✏️');
    choose.append(face(k.face), el('b', '', k.name), el('small', '', LEVELS[k.level]), el('small', '', `⭐ ${totalStars(k)}`));
    choose.onclick = () => { kid = k; beep(523, 659); showAtlases(); };
    edit.setAttribute('aria-label', `Sửa ${k.name}`);
    edit.onclick = () => kidForm(k);
    card.append(choose, edit);
    row.append(card);
  });
  const add = el('button', 'kid add');
  add.append(el('span', 'plus', '➕'), el('b', '', 'Thêm bé'));
  add.onclick = () => kidForm();
  row.append(add);
  centerScreen(buddy('wave'), el('h2', 'big', 'Ai đi khám phá nào?'), row);
}

/** Add a child, or edit / delete `old`. */
function kidForm(old) {
  const draft = { face: old?.face ?? FACES[save.kids.length % FACES.length], level: old?.level ?? 'easy', openAll: Boolean(old?.openAll) };
  header(old ? 'Sửa thông tin bé' : 'Thêm bé', save.kids.length ? showKids : null);
  const name = el('input');
  name.value = old?.name ?? '';
  name.maxLength = 20;
  name.placeholder = 'Ví dụ: Bông';
  name.setAttribute('aria-label', 'Tên bé');

  const choices = (values, key, cls, content) => {
    const row = el('div', 'row');
    const mark = () => [...row.children].forEach((b, i) => {
      b.classList.toggle('on', values[i] === draft[key]);
      b.setAttribute('aria-pressed', values[i] === draft[key]);
    });
    values.forEach(v => {
      const b = el('button', cls);
      b.append(content(v));
      b.onclick = () => { draft[key] = v; mark(); };
      row.append(b);
    });
    mark();
    return row;
  };
  const submit = () => {
    draft.name = name.value.trim();
    if (!draft.name) return name.focus();
    if (old) Object.assign(old, draft);
    else save.kids.push({ id: Date.now(), ...draft, stars: { easy: {}, hard: {} } });
    store();
    showKids();
  };
  name.onkeydown = e => { if (e.key === 'Enter') submit(); };
  const actions = el('div', 'row');
  actions.append(button('Lưu', submit, 'go'));
  if (old) {
    actions.append(button('Xoá bé này', () => {
      if (!confirm(`Xoá bé "${old.name}" và toàn bộ sao đã đạt?`)) return;
      save.kids = save.kids.filter(k => k !== old);
      store();
      showKids();
    }, 'danger'));
  }
  centerScreen(null, el('h2', '', 'Tên bé'), name, el('h2', '', 'Hình của bé'), choices(FACES, 'face', 'face', face),
    el('h2', '', 'Bé học lớp mấy?'), choices(Object.keys(LEVELS), 'level', 'level', v => LEVELS[v]),
    ...old ? [el('h2', '', 'Mở vùng (dành cho bố mẹ)'), choices([false, true], 'openAll', 'level', v => v ? 'Mở hết các vùng' : 'Lần lượt từng vùng')] : [],
    actions);
}

/* ---------- Map screens ---------- */
function showAtlases() {
  header(`${kid.name} ơi, mình đi đâu nào?`, showKids);
  const row = el('div', 'row');
  ATLASES.forEach(a => {
    const all = a.regions.flatMap(r => r.provinces), b = el('button', 'atlas');
    b.append(a.map.content.cloneNode(true), el('b', '', a.name), el('small', '', `${all.filter(starsOf).length}/${all.length}`));
    b.style.background = a.color;
    b.onclick = () => { atlas = a; beep(523); showCountry(); };
    row.append(b);
  });
  centerScreen(buddy('wave'), row);
}

function showCountry() {
  header(atlas.name, showAtlases);
  const list = el('div', 'list'), svg = mapScreen(buddy('wave'), list);
  atlas.regions.forEach((r, i) => {
    const open = isOpen(i), play = open && ready(r);
    const go = () => { beep(523); showRegion(r); };
    const count = r.provinces.filter(starsOf).length;
    const b = button(r.name, go, '', !open ? '🔒' : play ? `${count}/${r.provinces.length}` : 'Sắp có');
    b.disabled = !play;
    if (open) b.style.background = r.color;
    list.append(b);
    r.provinces.forEach(id => {
      const p = svg.getElementById(id);
      if (open) p.style.fill = r.color;
      if (play) { p.classList.add('tap'); p.onclick = go; }
    });
  });
}

function showRegion(r) {
  header(r.name, showCountry);
  const list = el('div', 'list two'), svg = mapScreen(buddy('', el('p', '', 'Chạm vào bản đồ hoặc chọn một ' + atlas.noun.toLowerCase() + ' nhé!')), list);
  r.provinces.forEach((id, i) => {
    const p = svg.getElementById(id), n = starsOf(id);
    const go = () => { beep(523); startRound(r, id); };
    p.style.fill = n ? r.color : '#fff';
    p.classList.add('tap');
    p.onclick = go;
    const b = button(n ? `${i + 1}. ${places[id].name}` : `${atlas.noun} số ${i + 1}`, go, '', n ? '⭐'.repeat(n) : '❓');
    if (n) b.style.background = r.color;
    list.append(b);
    putNumber(svg, id, i + 1);
  });
  zoomTo(svg, r);
}

/* ---------- One round: name the place + 5 authored questions ---------- */
function startRound(r, id) {
  const others = shuffle(r.provinces.filter(p => p !== id)).slice(0, 2).map(p => places[p].name);
  const first = {
    q: `${atlas.noun} đang sáng trên bản đồ tên là gì?`, right: places[id].name, wrong: others,
    why: `Đây là ${places[id].name}.`,
  };
  ask({ r, id, questions: [first, ...shuffle(atlas.questions[id][kid.level])], at: 0, missed: 0 });
}

function ask(round) {
  const { r, id, questions, at } = round, item = questions[at];
  header(`Câu ${at + 1} / ${questions.length}`, () => showRegion(r));
  const list = el('div', 'list'), say = el('p');
  say.id = 'say';
  say.setAttribute('aria-live', 'polite');
  let clean = true;
  shuffle([item.right, ...item.wrong]).forEach(answer => {
    const b = button(answer, () => {
      if (answer !== item.right) {
        beep(330, 294);
        b.disabled = true;
        if (clean) round.missed++;
        clean = false;
        say.textContent = 'Chưa đúng rồi, bé thử lại nhé!';
        friend.say('think', 'Thử lại nhé!');
        return;
      }
      beep(523, 659, 784);
      list.childNodes.forEach(x => { x.disabled = true; });
      b.classList.add('right');
      say.textContent = item.why;
      friend.say('happy', pick(RIGHT_LINES));
      speak(spoken(item.why));
      const next = button(at + 1 < questions.length ? 'Câu tiếp ▶' : 'Xem kết quả ▶', () => {
        round.at++;
        if (round.at < questions.length) ask(round); else finish(round);
      }, 'go');
      listen.replaceWith(next);
      next.focus({ preventScroll: true });
      say.scrollIntoView({ block: 'nearest' });
    });
    b.dataset.right = answer === item.right;
    list.append(b);
  });
  const listen = button('🔊 Nghe câu hỏi', () => speak(...[item.q, ...[...list.childNodes].map(b => b.textContent)].map(spoken)));
  const friend = buddy(at === 0 ? 'wave' : '', listen);
  const svg = mapScreen(friend, el('h2', '', item.q), list, say);
  light(svg, id);
  zoomTo(svg, r);
}

function finish({ r, id, missed }) {
  const before = finished(r), stars = missed <= 1 ? 3 : missed <= 3 ? 2 : 1;
  kid.stars[kid.level][id] = Math.max(starsOf(id), stars);
  store();
  header('Giỏi quá!', () => showRegion(r));
  beep(523, 659, 784, 1047);
  const stamp = el('div', 'stamp', places[id].fullName ?? places[id].name);
  stamp.prepend(el('div', '', '⭐'.repeat(stars)));
  const friend = buddy(stars === 3 ? 'celebrate' : stars === 2 ? 'happy' : 'wave',
    button('Đi tiếp ▶', () => done ? showCountry() : showRegion(r), 'go'));
  const nodes = [el('h2', 'big', 'Bé đã khám phá'), stamp], done = !before && finished(r);
  if (done) {
    const next = atlas.regions[atlas.regions.indexOf(r) + 1];
    nodes.push(el('p', '', `🏅 Bé đã đi hết vùng ${r.name}!${next ? ` Vùng ${next.name} ${ready(next) ? 'đã mở' : 'sắp có'}.` : ''}`));
  }
  centerScreen(friend, ...nodes);
  friend.say('', RESULT_LINES[stars], true);
  speak(spoken(`Giỏi quá! Bé đã khám phá ${places[id].name}.`));
}

showKids();
