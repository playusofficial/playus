(function () {
  'use strict';
  const S = window.SITE, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ── 공고·기록 채우기 ── */
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const live = S.notices.filter(n => !(n.end && today > n.end)).map(n => ({ ...n, status: n.start && today < n.start ? '예정' : n.status }));
  $$('[data-notices]').forEach(box => {
    const list = live.filter(n => n.area === box.dataset.notices);
    if (!list.length) { box.append(el('p', '', '지금은 열려 있는 공고가 없습니다. 문의를 남기면 다음 모집 때 먼저 연락드립니다.')); return; }
    list.forEach(n => {
      const a = el('article', 'notice'), st = el('p', 'st', n.status); if (n.status === '모집 중') st.classList.add('now');
      const b = el('button', 'btn', n.button); b.type = 'button'; b.dataset.contact = n.contact; b.dataset.about = n.title;
      const m = el('div'); m.append(el('h3', '', n.title), el('p', '', n.body));
      a.append(st, m, el('p', 'when', n.when), b); box.append(a);
    });
  });
  live.filter(n => n.home).forEach(n => { const a = el('a'); a.href = '#' + n.area; a.dataset.to = 'open'; a.append(el('b', '', n.status), el('span', '', n.title)); $('#home-now').append(a); });
  S.records.forEach(r => { const li = el('li'); li.append(el('span', 'd', r.date), el('b', '', r.place), el('span', '', r.what)); $('#records').append(li); });
  $$('.foot').forEach(f => {
    const o = el('div', 'foot-o'); S.offices.forEach(x => { const p = el('p'); p.append(el('b', '', x.name), document.createTextNode(x.address)); o.append(p); });
    const c = el('div', 'foot-c'), m = el('a', '', S.email); m.href = 'mailto:' + S.email; c.append(m);
    f.append(el('p', 'foot-n', '주식회사 플레이어스'), o, c);
  });

  /* ── 화면 뒤집기 ── */
  const order = ['retail', 'home', 'content'], views = Object.fromEntries(order.map(k => [k, $('#view-' + k)]));
  const titles = { home: '플레이어스 PLAYUS | 일본 유통과 AI 영상 제작', retail: '유통사업 | 플레이어스 PLAYUS', content: '콘텐츠사업 | 플레이어스 PLAYUS' };
  let cur = 'home', busy = false, pending = null, scrollTo = null;
  const corner = $('#corner');
  const parse = () => { const h = location.hash.slice(1); return views[h] ? h : 'home'; };

  function settle(k) {
    cur = k; document.body.classList.remove('solid'); document.body.dataset.view = k; document.title = titles[k];
    $('meta[name=theme-color]').content = k === 'content' ? '#000000' : k === 'retail' ? '#ffffff' : '#ededed';
    $$('[data-nav]').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const o = k === 'retail' ? 'content' : 'retail';
    corner.href = '#' + o; $('span', corner).textContent = o === 'content' ? '콘텐츠사업' : '유통사업'; corner.setAttribute('aria-label', '화면을 뒤집어 ' + $('span', corner).textContent + ' 보기');
  }
  function jump() { if (scrollTo) { const t = $('.' + scrollTo, views[cur]); scrollTo = null; if (t) views[cur].scrollTop = t.offsetTop - 40; } }

  async function go(k) {
    if (busy) { pending = k; return; }
    if (k === cur) { jump(); return; }
    const A = views[cur], B = views[k], s = order.indexOf(k) > order.indexOf(cur) ? -1 : 1;
    busy = true; closeContact();
    if (REDUCED || !A.animate) { A.hidden = true; B.hidden = false; B.scrollTop = 0; settle(k); jump(); }
    else {
      document.body.classList.add('flipping');
      const mid = d => `translateZ(-${Math.round(innerWidth * 0.42)}px) rotateY(${d}deg)`;
      await A.animate([{ transform: 'translateZ(0) rotateY(0deg)', filter: 'brightness(1)' }, { transform: mid(90 * s), filter: 'brightness(.55)' }], { duration: 520, easing: 'cubic-bezier(.55,.05,.85,.5)', fill: 'forwards' }).finished;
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
    $('#take-where').textContent = b.dataset.take === 'cliff' ? '절벽' : '빌딩';
    take.setUnder('assets/video/take-' + b.dataset.take + '.mp4');
    if (!take.peelT) take.cut(0, take.h * 0.35, take.w, take.h * 0.6);
  }));
  peel.addEventListener('click', () => { const on = peel.getAttribute('aria-pressed') !== 'true'; peel.setAttribute('aria-pressed', on); peel.textContent = on ? '원본 다시 덮기' : '완성본만 보기'; const take = takeCut(); if (take) take.setPeel(on); });

  /* ── 문의 ── */
  const dlg = $('#contact'), form = $('#contact-form'), types = $('#types'), err = $('#contact-err'), note = $('#contact-note'), send = $('#send');
  Object.entries(S.contactTypes).forEach(([k, v]) => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'type'; i.value = k; l.append(i, el('span', '', v)); types.append(l); });
  const NOTE = S.formEndpoint ? '적어 주신 정보는 문의에 답변하는 데만 사용합니다.' : '버튼을 누르면 메일 앱이 열리고, 적은 내용이 채워집니다. 열리지 않으면 내용을 복사해 ' + S.email + ' 로 보내 주세요.';
  note.textContent = NOTE; if (S.formEndpoint) send.textContent = '문의 보내기';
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
    if (!t) miss.push('문의 종류'); if (!f.name.value.trim()) miss.push('이름');
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) miss.push('이메일'); if (!f.message.value.trim()) miss.push('내용');
    if (miss.length) { err.textContent = '다음 항목을 확인해 주세요: ' + miss.join(', '); return null; }
    err.textContent = ''; const kind = S.contactTypes[t.value];
    return { subject: `[홈페이지 문의] ${kind} - ${f.company.value.trim() || f.name.value.trim()}`, kind,
      body: `문의 종류: ${kind}\n이름: ${f.name.value.trim()}\n회사/브랜드: ${f.company.value.trim() || '-'}\n이메일: ${f.email.value.trim()}\n연락처: ${f.phone.value.trim() || '-'}\n\n${f.message.value.trim()}` };
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = collect(); if (!d) return;
    if (!S.formEndpoint) { location.href = `mailto:${S.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`; note.textContent = '메일 앱에서 보내기를 눌러야 접수됩니다. 앱이 열리지 않았다면 내용을 복사해 ' + S.email + ' 로 보내 주세요.'; return; }
    send.disabled = true;
    try {
      const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject: d.subject, email: form.elements.email.value.trim(), message: d.body }) });
      if (!r.ok) throw 0; form.reset(); note.textContent = '문의를 보냈습니다. 적어 주신 이메일로 답변드리겠습니다.';
    } catch (_) { err.textContent = '전송되지 않았습니다. 내용을 복사해 ' + S.email + ' 로 보내 주세요.'; }
    send.disabled = false;
  });
  $('#copy').addEventListener('click', async () => {
    const d = collect(); if (!d) return;
    try { await navigator.clipboard.writeText(d.subject + '\n\n' + d.body); note.textContent = '복사했습니다. ' + S.email + ' 로 보내 주세요.'; }
    catch (_) { note.textContent = '복사하지 못했습니다. 내용을 직접 선택해 복사해 주세요.'; }
  });
})();
