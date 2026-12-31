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
    tHome: 'PLAYUS | 日本での流通とAI映像制作', tRetail: '流通事業 | PLAYUS', tContent: 'コンテンツ事業 | PLAYUS', cliff: '断崖', tower: 'ビル', cover: '元の映像に戻す', peel: '完成版だけを見る',
    privacy: 'ご記入いただいた情報は、お問い合わせへの回答にのみ使用します。', mail: 'ボタンを押すとメールアプリが開き、内容が入力されます。開かない場合は内容をコピーして ', to: ' までお送りください。', send: '送信する',
    kind: 'お問い合わせの種類', name: 'お名前', email: 'メールアドレス', body: '内容', check: '次の項目をご確認ください: ', subj: '[ホームページ] ', co: '会社・ブランド', tel: '電話番号',
    sent1: 'メールアプリで送信すると受付完了です。アプリが開かない場合は内容をコピーして ', ok: 'お問い合わせを送信しました。ご記入のメールアドレスにご連絡します。', fail: '送信できませんでした。内容をコピーして ', copied: 'コピーしました。', nocopy: 'コピーできませんでした。内容を選択してコピーしてください。',
  } : {
    none: '지금은 열려 있는 공고가 없습니다. 문의를 남기면 다음 모집 때 먼저 연락드립니다.', retail: '유통사업', content: '콘텐츠사업', flip: ' 보기', corp: '주식회사 플레이어스', admin: '관리자',
    tHome: '플레이어스 PLAYUS | 일본 유통과 AI 영상 제작', tRetail: '유통사업 | 플레이어스 PLAYUS', tContent: '콘텐츠사업 | 플레이어스 PLAYUS', cliff: '절벽', tower: '빌딩', cover: '원본 다시 덮기', peel: '완성본만 보기',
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
      const a = el('article', 'notice'), st = el('p', 'st', ST[n.status] || n.status); if (n.status === '모집 중') st.classList.add('now');
      const b = el('button', 'btn', n.button); b.type = 'button'; b.dataset.contact = n.contact; b.dataset.about = n.title;
      const m = el('div'); m.append(el('h3', '', n.title), el('p', '', n.body));
      a.append(st, m, el('p', 'when', n.when), b); box.append(a);
    });
  });
  live.filter(n => n.home).forEach(n => { const a = el('a'); a.href = '#' + n.area; a.dataset.to = 'open'; a.append(el('b', '', ST[n.status] || n.status), el('span', '', n.title)); $('#home-now').append(a); });
  S.records.map(tr).forEach(r => { const li = el('li'); li.append(el('span', 'd', r.date), el('b', '', r.place), el('span', '', r.what)); $('#records').append(li); });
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

  /* ── 화면 뒤집기 ── */
  const order = ['retail', 'home', 'content'], views = Object.fromEntries(order.map(k => [k, $('#view-' + k)]));
  const titles = { home: T.tHome, retail: T.tRetail, content: T.tContent };
  let cur = 'home', busy = false, pending = null, scrollTo = null;
  const corner = $('#corner');
  const parse = () => { const h = location.hash.slice(1); return views[h] ? h : 'home'; };

  function settle(k) {
    cur = k; document.body.classList.remove('solid'); document.body.dataset.view = k; document.title = titles[k];
    $('meta[name=theme-color]').content = k === 'content' ? '#000000' : k === 'retail' ? '#ffffff' : '#ededed';
    $$('[data-nav]').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const o = k === 'retail' ? 'content' : 'retail';
    corner.href = '#' + o; $('span', corner).textContent = T[o].replace('コンテンツ事業', 'コンテンツ'); corner.setAttribute('aria-label', T[o] + T.flip);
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

  /* ── 팝업북 ── */
  const book = $('#book'), L = $('.page-l'), R = $('.page-r'), letters = $$('.wordmark span'), small = matchMedia('(max-width:760px)');
  if (!REDUCED) {
    let tx = 0, ty = 0, x = 0, y = 0, open = 0, raf = 0;
    const draw = () => {
      raf = 0; x += (tx - x) * 0.09; y += (ty - y) * 0.09; open += (1 - open) * 0.055;
      const c = 1 - open;
      if (!small.matches) {
        book.style.transform = `rotateX(${7 - y * 7}deg) rotateY(${x * 5}deg)`;
        L.style.transform = `rotateY(${15 + x * 9 + c * 72}deg)`; R.style.transform = `rotateY(${-15 + x * 9 - c * 72}deg)`;
      } else {
        book.style.transform = ''; L.style.transform = c < 0.005 ? 'none' : `rotateX(${-c * 60}deg)`; R.style.transform = c < 0.005 ? 'none' : `rotateX(${c * 60}deg)`;
      }
      letters.forEach((s, i) => { const d = (i - 2.5) / 2.5, up = Math.min(1, Math.max(0, open * 1.5 - i * 0.08)); s.style.transform = `translate3d(${-x * (14 + 10 * Math.abs(d))}px,${-y * 8}px,0) rotateX(${(1 - up) * -88}deg) rotateY(${x * 10 + d * 5}deg)`; });
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.002 || open < 0.999) raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    if (FINE) views.home.addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; kick(); });
    small.addEventListener('change', kick); draw();
  }

  /* ── 병풍 ── */
  const folds = $$('.fold');
  folds.forEach(f => { const on = () => folds.forEach(g => g.classList.toggle('on', g === f)); f.addEventListener('pointerenter', on); f.addEventListener('click', on); });

  /* ── 포스터 세우기: 스크롤한 만큼 일어섬 ── */
  const stand = $('#stand'), figs = $$('figure', stand);
  if (!REDUCED) {
    const up = () => {
      const r = stand.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight * 0.75);
      figs.forEach((f, i) => { const k = Math.min(1, Math.max(0, p * 1.35 - 0.25 - i * 0.09)); f.style.transform = `rotateX(${(1 - k) * 84}deg)`; });
    };
    views.retail.addEventListener('scroll', up, { passive: true }); addEventListener('resize', up); up();
  }

  /* ── 작품 영상은 보일 때만 재생 ── */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !REDUCED) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause();
  }), { threshold: 0.25 });
  $$('video[data-src]').forEach(v => vio.observe(v));
  if (REDUCED) $$('video[data-src]').forEach(v => { v.src = v.dataset.src; v.controls = true; });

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
