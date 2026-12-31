(function () {
  'use strict';
  const JA = document.documentElement.lang === 'ja', BASE = document.documentElement.dataset.base || '';
  let S = window.SITE;
  /* 관리자 화면의 미리보기: 저장 전 내용을 이 브라우저에서만 보여 줌 */
  if (/[?&]preview\b/.test(location.search)) try { const d = JSON.parse(localStorage.getItem('playus-draft')); if (d && Array.isArray(d.notices)) { S = d; const b = document.createElement('p'); b.className = 'preview'; b.textContent = '미리보기 화면입니다. 아직 저장되지 않았습니다.'; document.body.append(b); } } catch (_) {}
  const tr = o => JA ? { ...o, ...(o.ja || {}) } : o;
  const ST = JA ? { '진행 중': '開催中', '모집 중': '募集中', '준비 중': '準備中', '예정': '予定' } : {};
  const T = JA ? {
    none: '現在、募集はありません。お問い合わせいただければ、次回の募集時にご連絡します。', retail: '流通事業', content: 'コンテンツ事業', flip: 'へ切り替える', corp: 'PLAYUS Co., Ltd.', admin: '',
    tHome: 'PLAYUS | 日本での流通とAI映像制作', tRetail: '流通事業 | PLAYUS', tContent: 'コンテンツ事業 | PLAYUS', cliff: '断崖', tower: 'ビル', flat: '一覧で見る', deep: '空間で見る', cover: '元の映像に戻す', peel: '完成版だけを見る',
    privacy: 'ご記入いただいた情報は、お問い合わせへの回答にのみ使用します。', mail: 'ボタンを押すとメールアプリが開き、内容が入力されます。開かない場合は内容をコピーして ', to: ' までお送りください。', send: '送信する',
    kind: 'お問い合わせの種類', name: 'お名前', email: 'メールアドレス', body: '内容', check: '次の項目をご確認ください: ', subj: '[ホームページ] ', co: '会社・ブランド', tel: '電話番号',
    sent1: 'メールアプリで送信すると受付完了です。アプリが開かない場合は内容をコピーして ', ok: 'お問い合わせを送信しました。ご記入のメールアドレスにご連絡します。', fail: '送信できませんでした。内容をコピーして ', copied: 'コピーしました。', nocopy: 'コピーできませんでした。内容を選択してコピーしてください。',
  } : {
    none: '지금은 열려 있는 공고가 없습니다. 문의를 남기면 다음 모집 때 먼저 연락드립니다.', retail: '유통사업', content: '콘텐츠사업', flip: ' 보기', corp: '주식회사 플레이어스', admin: '관리자',
    tHome: '플레이어스 PLAYUS | 일본 유통과 AI 영상 제작', tRetail: '유통사업 | 플레이어스 PLAYUS', tContent: '콘텐츠사업 | 플레이어스 PLAYUS', cliff: '절벽', tower: '빌딩', flat: '목록으로 보기', deep: '공간으로 보기', cover: '원본 다시 덮기', peel: '완성본만 보기',
    privacy: '적어 주신 정보는 문의에 답변하는 데만 사용합니다.', mail: '버튼을 누르면 메일 앱이 열리고, 적은 내용이 채워집니다. 열리지 않으면 내용을 복사해 ', to: ' 로 보내 주세요.', send: '문의 보내기',
    kind: '문의 종류', name: '이름', email: '이메일', body: '내용', check: '다음 항목을 확인해 주세요: ', subj: '[홈페이지 문의] ', co: '회사/브랜드', tel: '연락처',
    sent1: '메일 앱에서 보내기를 눌러야 접수됩니다. 앱이 열리지 않았다면 내용을 복사해 ', ok: '문의를 보냈습니다. 적어 주신 이메일로 답변드리겠습니다.', fail: '전송되지 않았습니다. 내용을 복사해 ', copied: '복사했습니다. ', nocopy: '복사하지 못했습니다. 내용을 직접 선택해 복사해 주세요.',
  };
  const TYPES = JA ? S.contactTypesJa : S.contactTypes;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ── 공고·기록 채우기 ── */
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const live = S.notices.filter(n => n.show !== false && !(n.end && today > n.end) && !(JA && !(n.ja && n.ja.title))).map(n => ({ ...tr(n), status: n.start && today < n.start ? '예정' : n.status }));
  $$('[data-notices]').forEach(box => {
    const list = live.filter(n => n.area === box.dataset.notices);
    if (!list.length) { box.append(el('p', '', T.none)); return; }
    list.forEach(n => {
      const a = el('article', 'notice'), st = el('p', 'st', (JA && n.area === 'content' && n.status === '진행 중' ? '進行中' : ST[n.status]) || n.status); if (n.status === '모집 중') st.classList.add('now');
      const b = el('button', 'btn', n.button); b.type = 'button'; b.dataset.contact = n.contact; b.dataset.about = n.title;
      const m = el('div'); m.append(el('h3', '', n.title), el('p', '', n.body));
      a.append(st, m, el('p', 'when', n.when), b); box.append(a);
    });
  });
  ['retail', 'content'].forEach(k => { const box = el('div', 'now-' + k); $('#home-now').append(box); live.filter(n => n.home && n.area === k).slice(0, 2).forEach(n => { const a = el('a'); a.href = '#' + n.area; a.dataset.to = 'open'; a.append(el('b', '', (JA && n.area === 'content' && n.status === '진행 중' ? '進行中' : ST[n.status]) || n.status), el('span', '', n.title)); box.append(a); }); });
  S.records.map(tr).forEach(r => {
    const li = el('li'), f = el('div', 'face');
    if (r.image) { const i = el('img'); i.src = /^data:/.test(r.image) ? r.image : BASE + r.image; i.onerror = () => i.remove(); i.onload = () => { f.style.aspectRatio = Math.max(0.6, Math.min(1.5, i.naturalWidth / i.naturalHeight)); }; i.alt = ''; i.loading = 'lazy'; f.append(i); } else { const b = el('b'), d = String(r.date).split(' ')[0].split('.'); b.append(d[0], el('br'), d[1] || ''); f.append(b); }
    const t = el('div', 'hall-text'); t.append(el('h3', '', r.place), el('p', '', r.what), el('p', 'fact', r.date)); li.append(f, t); $('#records').append(li);
  });
  $$('.foot').forEach(f => {
    const o = el('div', 'foot-o'); S.offices.map(tr).forEach(x => { const p = el('p'); p.append(el('b', '', x.name), document.createTextNode(x.address)); o.append(p); });
    const c = el('div', 'foot-c'), m = el('a', '', S.email); m.href = 'mailto:' + S.email; c.append(m);
    if (T.admin) { const g = el('a', 'adm', T.admin); g.href = 'admin.html'; g.rel = 'nofollow'; c.append(g); }
    f.append(el('p', 'foot-n', T.corp), o, c);
  });

  $$('[data-partners]').forEach(box => {
    const list = (S.partners || []).filter(p => p.show !== false && (p.area === 'both' || p.area === box.dataset.partners));
    if (!list.length) { box.closest('section').hidden = true; return; }
    const c = list.length; box.style.setProperty('--n', c <= 5 ? c : c % 5 === 0 ? 5 : c % 4 === 0 || c % 3 ? 4 : 3);
    list.forEach(p => { const li = el('li'); if (p.logo) { const i = el('img'); i.src = BASE + p.logo; i.alt = p.name; i.loading = 'lazy'; i.onerror = () => i.replaceWith(el('b', '', p.name)); i.onload = () => { const k = i.naturalWidth / i.naturalHeight; i.style.width = Math.round(Math.min(Math.sqrt((k > 1.6 ? 13500 : 9000) * k), 210)) + 'px'; }; li.append(i); } else li.append(el('b', '', p.name)); box.append(li); });
  });

  /* ── 첫 화면: 3D 블록 벽 ── */
  let space = { run() {} };
  const home = $('#view-home');
  async function build() {
    const local = location.protocol === 'file:';
    if (local) await new Promise((ok, no) => { const c = el('script'); c.src = BASE + 'js/field-local.js'; c.onload = ok; c.onerror = no; document.head.append(c); });
    const u = f => local ? window.FIELD_TEX[f] : BASE + f;
    const f = new Field($('#space'), [
      { top: u('assets/img/gen-popup.webp'), under: u('assets/img/city-shibuya.webp'), fa: [0.5, 0.6], fb: [0.5, 0.36] },
      { top: u('assets/video/take-original.jpg'), under: u('assets/video/take-tower.jpg'), fa: [0.5, 0.5], fb: [0.5, 0.5] },
    ], REDUCED);
    $('#space').addEventListener('fielddead', () => home.classList.add('still'));
    await f.ready; space = f; home.classList.add('ready'); f.run(cur === 'home');
    if (!REDUCED) {
      home.addEventListener('pointermove', e => { if (!busy) f.point(e.clientX, e.clientY); }); home.addEventListener('pointerdown', e => f.point(e.clientX, e.clientY));
      home.addEventListener('pointerleave', () => f.leave());
      $$('.door').forEach((d, i) => d.addEventListener('focus', () => { if (d.matches(':focus-visible')) f.burst(i); }));
    }
  }
  const halls = [];

  /* ── 화면 뒤집기 ── */
  const order = ['retail', 'home', 'content'], views = Object.fromEntries(order.map(k => [k, $('#view-' + k)]));
  const titles = { home: T.tHome, retail: T.tRetail, content: T.tContent };
  let cur = 'home', busy = false, pending = null, scrollTo = null;
  const corner = $('#corner');
  const parse = () => { const h = location.hash.slice(1); return views[h] ? h : 'home'; };

  function settle(k) {
    cur = k; document.body.classList.remove('solid'); document.body.dataset.view = k; document.title = titles[k];
    $('meta[name=theme-color]').content = k === 'content' ? '#000000' : '#ffffff';
    $$('[data-nav]').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const o = k === 'retail' ? 'content' : 'retail';
    corner.href = '#' + o; $('span', corner).textContent = T[o].replace('コンテンツ事業', 'コンテンツ'); corner.setAttribute('aria-label', T[o] + T.flip);
    space.run(k === 'home'); halls.forEach(h => h.kick());
    $$('[data-lang]').forEach(a => { a.href = a.dataset.lang + (k === 'home' ? '' : '#' + k); });
  }
  function jump() { if (scrollTo) { const t = $('.' + scrollTo, views[cur]); scrollTo = null; if (t) views[cur].scrollTop = t.offsetTop - 40; } }

  /* 뒤집힌 뒤 빈 그림이 보이지 않도록 첫 그림을 미리 준비 */
  const warmed = {};
  function warm(k) {
    if (k === 'home') return Promise.resolve();
    return warmed[k] || (warmed[k] = Promise.all(({ retail: $$('.fold img', views.retail).slice(0, 6).map(i => i.getAttribute('src')), content: [BASE + 'assets/video/take-original.jpg', BASE + 'assets/video/take-tower.jpg'] })[k].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })));
  }
  document.addEventListener('pointerover', e => { const a = e.target.closest && e.target.closest('a[href="#retail"],a[href="#content"]'); if (a) warm(a.getAttribute('href').slice(1)); }, { passive: true });

  async function go(k) {
    if (busy) { pending = k; return; }
    if (k === cur) { jump(); return; }
    const A = views[cur], B = views[k], s = order.indexOf(k) > order.indexOf(cur) ? -1 : 1;
    busy = true; closeContact();
    if (REDUCED || !A.animate) { A.hidden = true; B.hidden = false; B.scrollTop = 0; settle(k); jump(); }
    else {
      document.body.classList.add('flipping');
      const mid = d => `translateZ(-${Math.round(innerWidth * 0.42)}px) rotateY(${d}deg)`;
      const ready = Promise.race([warm(k), new Promise(z => setTimeout(z, 1200))]);
      await A.animate([{ transform: 'translateZ(0) rotateY(0deg)', filter: 'brightness(1)' }, { transform: mid(90 * s), filter: 'brightness(.55)' }], { duration: 520, easing: 'cubic-bezier(.55,.05,.85,.5)', fill: 'forwards' }).finished;
      await ready;
      A.hidden = true; B.hidden = false; B.scrollTop = 0; settle(k); jump(); initCuts();
      A.getAnimations().forEach(a => a.cancel());
      await B.animate([{ transform: mid(-90 * s), filter: 'brightness(.55)' }, { transform: 'translateZ(0) rotateY(0deg)', filter: 'brightness(1)' }], { duration: 760, easing: 'cubic-bezier(.12,.6,.2,1)' }).finished;
      document.body.classList.remove('flipping');
    }
    busy = false;
    const h = $('h1', B); if (h) h.focus({ preventScroll: true });
    if (pending && pending !== cur) { const p = pending; pending = null; go(p); } else pending = null;
  }
  addEventListener('hashchange', () => go(parse()));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const k = a.getAttribute('href').slice(1);
    if (a.classList.contains('skip')) { e.preventDefault(); $('h1', views[cur]).focus(); return; }
    if (!views[k]) return;
    scrollTo = a.dataset.to || null;
    if (k === cur) { e.preventDefault(); if (scrollTo) jump(); else views[cur].scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' }); }
  });
  { const k = parse(); if (k !== 'home') { views.home.hidden = true; views[k].hidden = false; } settle(k); }

  /* 스크롤하면 메뉴 뒤에 바탕을 깔아 글자가 겹치지 않게 함 */
  const bar = () => document.body.classList.toggle('solid', cur !== 'home' && views[cur].scrollTop > 30);
  order.forEach(k => views[k].addEventListener('scroll', bar, { passive: true })); bar();

  build().catch(() => home.classList.add('still'));
  halls.push(new Hall($('#hall-r'), views.retail, T), new Hall($('#hall-c'), views.content, T));

  /* ── 병풍 ── */
  const folds = $$('.fold');
  folds.forEach(f => { const on = () => folds.forEach(g => g.classList.toggle('on', g === f)); f.addEventListener('pointerenter', on); f.addEventListener('click', on); });

  initCuts();
  const takeCut = () => { initCuts(); return Cuts.get($('#take')); }, peel = $('#peel');
  $$('[data-take]').forEach(b => b.addEventListener('click', () => {
    const take = takeCut(); if (!take) return;
    $$('[data-take]').forEach(c => c.setAttribute('aria-pressed', c === b)); take.touched = true;
    $('#take-where').textContent = b.dataset.take === 'cliff' ? T.cliff : T.tower;
    take.setUnder(BASE + 'assets/video/take-' + b.dataset.take + '.mp4');
    if (!take.peelT) take.cut(0, take.h * 0.35, take.w, take.h * 0.6);
  }));
  peel.addEventListener('click', () => { const on = peel.getAttribute('aria-pressed') !== 'true'; peel.setAttribute('aria-pressed', on); peel.textContent = on ? T.cover : T.peel; const take = takeCut(); if (take) take.setPeel(on); });

  /* ── 문의 ── */
  const dlg = $('#contact'), form = $('#contact-form'), types = $('#types'), err = $('#contact-err'), note = $('#contact-note'), send = $('#send');
  Object.entries(TYPES).forEach(([k, v]) => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'type'; i.value = k; l.append(i, el('span', '', v)); types.append(l); });
  const NOTE = S.formEndpoint ? T.privacy : T.mail + S.email + T.to;
  note.textContent = NOTE; if (S.formEndpoint) send.textContent = T.send;
  function closeContact() { if (dlg.open) dlg.close(); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-contact]'); if (!b) return;
    const k = b.dataset.contact, r = $(`input[value="${k || 'etc'}"]`, types); $$('input', types).forEach(i => { i.checked = false; }); if (k && r) r.checked = true;
    if (b.dataset.about && !form.message.value.trim()) form.message.value = '[' + b.dataset.about + ']\n';
    err.textContent = ''; note.textContent = NOTE; dlg.showModal(); (k ? form.elements.name : $('input', types)).focus();
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  function collect() {
    const f = form.elements, t = $('input:checked', types), miss = [];
    if (!t) miss.push(T.kind); if (!f.name.value.trim()) miss.push(T.name);
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) miss.push(T.email); if (!f.message.value.trim()) miss.push(T.body);
    if (miss.length) { err.textContent = T.check + miss.join(', '); return null; }
    err.textContent = ''; const kind = TYPES[t.value];
    return { subject: `${T.subj}${kind} - ${f.company.value.trim() || f.name.value.trim()}`, kind,
      body: `${T.kind}: ${kind}\n${T.name}: ${f.name.value.trim()}\n${T.co}: ${f.company.value.trim() || '-'}\n${T.email}: ${f.email.value.trim()}\n${T.tel}: ${f.phone.value.trim() || '-'}\n\n${f.message.value.trim()}` };
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = collect(); if (!d) return;
    if (!S.formEndpoint) { location.href = `mailto:${S.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`; note.textContent = T.sent1 + S.email + T.to; return; }
    send.disabled = true;
    try {
      const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject: d.subject, email: form.elements.email.value.trim(), message: d.body }) });
      if (!r.ok) throw 0; form.reset(); note.textContent = T.ok;
    } catch (_) { err.textContent = T.fail + S.email + T.to; }
    send.disabled = false;
  });
  $('#copy').addEventListener('click', async () => {
    const d = collect(); if (!d) return;
    try { await navigator.clipboard.writeText(d.subject + '\n\n' + d.body); note.textContent = T.copied + S.email + T.to; }
    catch (_) { note.textContent = T.nocopy; }
  });
})();
