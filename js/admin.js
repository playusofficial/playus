(function () {
  'use strict';
  const OWNER = 'playusofficial', REPO = 'playus', FILE = 'data/site-data.js', KEY = 'playus-admin-token';
  const HEAD = '/* 플레이어스 홈페이지에서 자주 바뀌는 내용입니다.\n   관리자 화면(admin.html)에서 고치면 이 파일이 자동으로 바뀝니다. */\n';
  const $ = s => document.querySelector(s), copy = o => JSON.parse(JSON.stringify(o));
  const el = (t, a, ...k) => { const e = document.createElement(t); Object.entries(a || {}).forEach(([n, v]) => { if (n === 'text') e.textContent = v; else if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else if (v === true) e.setAttribute(n, ''); else if (v !== false && v != null) e.setAttribute(n, v); }); e.append(...k.filter(x => x != null)); return e; };
  let token = '', sha = '', base = copy(window.SITE), data = copy(window.SITE), tab = 'notices', busy = false, opened = null;
  const pics = {}; /* 아직 올리지 않은 로고: 경로 -> { b64, url } */

  /* ── GitHub ── */
  async function gh(path, opt) {
    const r = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path}`, { cache: 'no-store', ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, ...(opt && opt.body ? { 'Content-Type': 'application/json' } : {}) } });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.message || r.status); e.status = r.status; throw e; }
    return j;
  }
  const enc = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 8192) o += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(o); };
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  function parse(txt) { const a = txt.indexOf('{', txt.indexOf('window.SITE')), b = txt.lastIndexOf('}'); return JSON.parse(txt.slice(a, b + 1)); }
  const build = d => HEAD + 'window.SITE = ' + JSON.stringify(d, null, 2) + ';\n';
  async function pull() { const f = await gh('/contents/' + FILE + '?ref=main'); sha = f.sha; base = parse(dec(f.content)); data = copy(base); }
  const why = e => e.status === 401 ? '토큰이 맞지 않거나 만료되었습니다. 새로 만들어 붙여 넣어 주세요.' : e.status === 403 || e.status === 404 ? '이 토큰으로는 playus 저장소를 고칠 수 없습니다. 저장소 선택과 Contents 권한(Read and write)을 확인해 주세요.' : e.status === 409 || e.status === 422 ? '다른 곳에서 먼저 저장된 내용이 있습니다. 화면을 새로 고친 뒤 다시 고쳐 주세요.' : '연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.';

  async function connect(t, keep) {
    token = t; await pull();
    const r = await gh(''); if (r.permissions && !r.permissions.push) { const e = new Error(); e.status = 403; throw e; }
    try { (keep ? localStorage : sessionStorage).setItem(KEY, t); } catch (_) {}
    open();
  }
  function open() {
    $('#login').hidden = true; $('#editor').hidden = $('#bar').hidden = false;
    $('#who').textContent = token ? '연결됨' : '둘러보기'; $('#logout').hidden = false; $('#logout').textContent = token ? '연결 끊기' : '연결하기';
    $('#save').hidden = !token; draw(); mark();
  }
  $('#login-form').addEventListener('submit', async e => {
    e.preventDefault(); const t = $('#token').value.trim(), b = e.submitter; if (!t) { $('#login-err').textContent = '토큰을 붙여 넣어 주세요.'; return; }
    $('#login-err').textContent = ''; b.disabled = true;
    try { await connect(t, $('#keep').checked); $('#token').value = ''; } catch (x) { token = ''; $('#login-err').textContent = why(x); }
    b.disabled = false;
  });
  $('#tryout').addEventListener('click', open);
  $('#logout').addEventListener('click', () => { if (dirty() && !confirm('저장하지 않은 내용이 사라집니다. 계속할까요?')) return; try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); localStorage.removeItem('playus-draft'); } catch (_) {} quiet = true; location.reload(); });

  /* ── 상태 ── */
  let quiet = false;
  const dirty = () => JSON.stringify(base) !== JSON.stringify(data) || Object.keys(pics).length > 0;
  function mark(msg) {
    const d = dirty(); $('#save').disabled = $('#reset').disabled = !d || busy;
    $('#state').textContent = msg || (d ? (token ? '저장하지 않은 내용이 있습니다.' : '둘러보기에서는 저장되지 않습니다. 미리보기만 할 수 있습니다.') : '바뀐 내용이 없습니다.');
  }
  addEventListener('beforeunload', e => { if (!quiet && dirty()) e.preventDefault(); });

  /* ── 입력 칸 ── */
  function field(label, obj, key, o = {}) {
    const set = e => { const v = o.type === 'checkbox' ? e.target.checked : e.target.value; obj[key] = v; if (o.after) o.after(v); mark(); };
    if (o.type === 'checkbox') return el('label', { class: 'chk' + (o.wide ? ' wide' : '') }, el('input', { type: 'checkbox', checked: obj[key] !== false && !!(obj[key] ?? o.def), onchange: set }), label);
    let i;
    if (o.options) { i = el('select', { onchange: set }, ...Object.entries(o.options).map(([v, t]) => el('option', { value: v, text: t, selected: obj[key] === v }))); }
    else { i = el(o.area ? 'textarea' : 'input', { type: o.area ? null : o.type || 'text', placeholder: o.ph, oninput: set }); i.value = obj[key] || ''; }
    return el('label', { class: o.wide ? 'wide' : null, text: label }, i);
  }
  const sub = (o, k) => (o[k] = o[k] || {});
  function item(list, i, title, small, body, img) {
    const it = list[i], move = d => e => { e.preventDefault(); e.stopPropagation(); const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; opened = null; draw(); mark(); };
    const d = el('details', { class: 'item' + (it.show === false ? ' off' : ''), open: opened === it });
    d.append(el('summary', {}, img || null, el('span', { class: 't', text: title || '(제목 없음)' }), el('small', { text: (it.show === false ? '숨김, ' : '') + small }), el('span', { class: 'mv' }, el('button', { type: 'button', 'aria-label': '위로', text: '↑', onclick: move(-1) }), el('button', { type: 'button', 'aria-label': '아래로', text: '↓', onclick: move(1) }))),
      el('div', { class: 'body' }, ...body, el('div', { class: 'wide' }, el('button', { type: 'button', class: 'del', text: '삭제', onclick: () => { if (confirm('“' + (title || '이 항목') + '”을(를) 삭제할까요?')) { list.splice(i, 1); draw(); mark(); } } }))));
    d.addEventListener('toggle', () => { if (d.open) opened = it; });
    return d;
  }
  const head = (t, label, make, list) => el('div', { class: 'top' }, el('p', { class: 'note', text: t }), el('button', { type: 'button', text: label, onclick: () => { const n = make(); list.unshift(n); opened = n; draw(); mark(); } }));
  const AREA = { retail: '유통사업', content: '콘텐츠사업' }, AREA3 = { ...AREA, both: '두 곳 모두' }, GROUP = { '': '묶음 없음 (유통 파트너)', media: '방송', brand: '기업·브랜드', public: '공공·기관' }, LANE = { retail: '유통', content: '콘텐츠', edu: '교육' };

  const panels = {
    notices(p) {
      const L = data.notices;
      p.append(head('위에 있는 공고부터 보입니다. 종료일이 지나면 저절로 사라집니다.', '공고 추가', () => ({ show: true, home: false, area: 'retail', status: '모집 중', title: '', when: '', start: '', end: '', body: '', button: '문의하기', contact: 'etc', ja: {} }), L));
      L.forEach((n, i) => p.append(item(L, i, n.title, AREA[n.area] + ', ' + n.status, [
        field('홈페이지에 보이기', n, 'show', { type: 'checkbox', def: true }), field('첫 화면에도 보이기', n, 'home', { type: 'checkbox' }),
        field('제목', n, 'title', { wide: true }), field('사업', n, 'area', { options: AREA }), field('상태', n, 'status', { options: { '모집 중': '모집 중', '진행 중': '진행 중', '준비 중': '준비 중' } }),
        field('설명', n, 'body', { area: true, wide: true }), field('시기 (화면에 보이는 글)', n, 'when', { ph: '예: 2027년 3월 예정' }), field('버튼 글', n, 'button'),
        field('시작일 (선택)', n, 'start', { type: 'date' }), field('종료일 (선택)', n, 'end', { type: 'date' }), field('버튼을 누르면 선택될 문의 종류', n, 'contact', { options: data.contactTypes, wide: true }),
        el('h3', { text: '일본어 화면 (제목을 비우면 일본어 화면에는 나오지 않습니다)' }),
        field('제목', sub(n, 'ja'), 'title', { wide: true }), field('설명', n.ja, 'body', { area: true, wide: true }), field('시기', n.ja, 'when'), field('버튼 글', n.ja, 'button')])));
    },
    partners(p) {
      const L = data.partners;
      p.append(head('로고는 홈페이지에서 흑백으로 보입니다. 흰 바탕이 있는 로고도 바탕 없이 나옵니다.', '파트너 추가', () => ({ name: '', logo: '', area: 'content', group: 'brand', show: true }), L));
      L.forEach((n, i) => {
        const src = pics[n.logo] ? pics[n.logo].url : n.logo;
        p.append(item(L, i, n.name, AREA3[n.area], [
          field('홈페이지에 보이기', n, 'show', { type: 'checkbox', def: true, wide: true }), field('이름', n, 'name'), field('보일 곳', n, 'area', { options: AREA3 }), field('묶음', n, 'group', { options: GROUP }), field('일본어 표기 (비우면 그대로)', sub(n, 'ja'), 'name'),
          el('label', { class: 'wide', text: '로고 파일 (배경이 투명한 PNG가 가장 좋습니다. 없으면 이름이 글자로 나옵니다)' }, el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', onchange: e => logo(e.target.files[0], n) }))], src ? el('img', { src, alt: '' }) : null));
      });
    },
    records(p) {
      const L = data.records;
      p.append(head('최근 기록을 위에 둡니다.', '기록 추가', () => ({ date: '', place: '', what: '', ja: {} }), L));
      L.forEach((n, i) => p.append(item(L, i, n.place, n.date, [field('날짜', n, 'date', { ph: '예: 2027.3.1 – 14' }), field('장소 (도시 이름을 넣으면 지도에서 그곳으로 이동합니다)', n, 'place'), field('내용', n, 'what', { wide: true }), el('h3', { text: '일본어 화면' }), field('장소', sub(n, 'ja'), 'place'), field('내용', n.ja, 'what'), el('label', { class: 'wide', text: '사진 또는 포스터 (선택)' }, el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', onchange: e => logo(e.target.files[0], n, 'image') }))], n.image ? el('img', { src: pics[n.image] ? pics[n.image].url : n.image, alt: '' }) : null)));
    },
    roadmap(p) {
      const L = data.roadmap = data.roadmap || [];
      p.append(head('첫 화면을 내리면 나오는 2027 로드맵입니다. 공개해도 되는 일정만 적어 주세요.', '일정 추가', () => ({ show: true, area: 'retail', when: '', title: '', body: '', ja: {} }), L));
      L.forEach((n, i) => p.append(item(L, i, n.title, LANE[n.area] + ', ' + n.when, [field('홈페이지에 보이기', n, 'show', { type: 'checkbox', def: true }), field('구분', n, 'area', { options: LANE }), field('시기', n, 'when', { ph: '예: 3월, 연중, 개봉 목표' }), field('제목', n, 'title', { wide: true }), field('설명 (선택)', n, 'body', { wide: true }), el('h3', { text: '일본어 화면 (제목을 비우면 일본어 화면에는 나오지 않습니다)' }), field('시기', sub(n, 'ja'), 'when'), field('제목', n.ja, 'title'), field('설명', n.ja, 'body', { wide: true })])));
    },
    basic(p) {
      const b = el('div', { class: 'body' }, field('문의 받을 이메일', data, 'email', { type: 'email', wide: true }), field('문의 폼 주소 (Formspree 등에서 받은 주소. 비우면 메일 앱이 열립니다)', data, 'formEndpoint', { type: 'url', wide: true, ph: 'https://' }));
      data.offices.forEach(o => b.append(el('h3', { text: '사무소' }), field('도시', o, 'name'), field('주소', o, 'address'), field('도시 (일본어)', sub(o, 'ja'), 'name'), field('주소 (일본어)', o.ja, 'address')));
      p.append(el('div', { class: 'item' }, b));
    },
  };
  function draw() { document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); const p = $('#panel'); p.replaceChildren(); panels[tab](p); }
  $('#tabs').addEventListener('click', e => { if (e.target.dataset.tab) { tab = e.target.dataset.tab; opened = null; draw(); } });

  async function logo(file, n, key = 'logo') {
    const photo = key === 'image';
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 15e6) { mark('PNG, JPG, WebP 파일(15MB 이하)만 올릴 수 있습니다.'); return; }
    try {
      const im = await createImageBitmap(file), k = Math.min(1, (photo ? 1200 : 640) / Math.max(im.width, im.height)), c = el('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const url = photo ? c.toDataURL('image/jpeg', 0.86) : c.toDataURL('image/png'); if (pics[n[key]]) delete pics[n[key]];
      n[key] = (photo ? 'assets/img/record-' : 'assets/partners/logo-') + Date.now().toString(36) + (photo ? '.jpg' : '.png'); pics[n[key]] = { url, b64: url.split(',')[1] }; opened = n; draw(); mark();
    } catch (_) { mark('이 파일은 이미지로 읽을 수 없습니다.'); }
  }

  /* ── 저장 ── */
  function check() {
    const bad = data.notices.find(n => n.show !== false && (!n.title.trim() || !n.body.trim())); if (bad) return '공고의 제목과 설명을 적어 주세요.';
    if (data.notices.some(n => n.start && n.end && n.start > n.end)) return '공고의 종료일이 시작일보다 빠릅니다.';
    if (data.partners.some(n => !n.name.trim())) return '파트너 이름을 적어 주세요.';
    if (!/^\S+@\S+\.\S+$/.test(data.email)) return '문의 받을 이메일을 확인해 주세요.';
    if (data.formEndpoint && !/^https:\/\//.test(data.formEndpoint)) return '문의 폼 주소는 https:// 로 시작해야 합니다.';
  }
  $('#save').addEventListener('click', async () => {
    const c = check(); if (c) { mark(c); return; }
    busy = true; mark('저장하는 중입니다…');
    try {
      const cur = await gh('/contents/' + FILE + '?ref=main'); if (cur.sha !== sha) { const e = new Error(); e.status = 409; throw e; }
      for (const path of Object.keys(pics)) { if (data.partners.some(n => n.logo === path) || data.records.some(n => n.image === path)) await gh('/contents/' + path, { method: 'PUT', body: JSON.stringify({ message: '이미지 추가', content: pics[path].b64, branch: 'main' }) }); delete pics[path]; }
      const r = await gh('/contents/' + FILE, { method: 'PUT', body: JSON.stringify({ message: '관리자 화면에서 내용 수정', content: enc(build(data)), sha, branch: 'main' }) });
      sha = r.content.sha; base = copy(data); try { localStorage.removeItem('playus-draft'); } catch (_) {}
      busy = false; mark('저장했습니다. 1~2분 뒤 홈페이지에 반영됩니다.');
    } catch (e) { busy = false; mark(why(e)); }
  });
  $('#reset').addEventListener('click', () => { if (confirm('저장하지 않은 내용을 모두 되돌릴까요?')) { data = copy(base); Object.keys(pics).forEach(k => delete pics[k]); opened = null; draw(); mark(); } });
  $('#preview').addEventListener('click', () => {
    const d = copy(data); d.partners.forEach(n => { if (pics[n.logo]) n.logo = pics[n.logo].url; }); d.records.forEach(n => { if (pics[n.image]) n.image = pics[n.image].url; });
    try { localStorage.setItem('playus-draft', JSON.stringify(d)); window.open('index.html?preview#' + (tab === 'partners' ? 'content' : tab === 'roadmap' ? 'home/road' : 'retail'), '_blank'); } catch (_) { mark('이 브라우저에서는 미리보기를 열 수 없습니다.'); }
  });

  let saved = ''; try { saved = sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || ''; } catch (_) {}
  if (saved) { let k = false; try { k = !!localStorage.getItem(KEY); } catch (_) {} connect(saved, k).catch(x => { token = ''; $('#login-err').textContent = why(x); }); }
})();
