(function () {
  'use strict';
  const JA = document.documentElement.lang === 'ja', BASE = document.documentElement.dataset.base || '';
  let S = window.SITE;
  /* 관리자 화면의 미리보기: 저장 전 내용을 이 브라우저에서만 보여 줌 */
  if (/[?&]preview\b/.test(location.search)) try { const d = JSON.parse(localStorage.getItem('playus-draft')); if (d && Array.isArray(d.notices)) { S = d; const b = document.createElement('p'); b.className = 'preview'; b.textContent = '미리보기 화면입니다. 아직 저장되지 않았습니다.'; document.body.append(b); } } catch (_) {}
  const tr = o => JA ? { ...o, ...Object.fromEntries(Object.entries(o.ja || {}).filter(e => e[1])) } : o;
  const ST = JA ? { '진행 중': '開催中', '모집 중': '募集中', '준비 중': '準備中', '예정': '予定' } : {};
  const T = JA ? {
    none: '現在、募集はありません。お問い合わせいただければ、次回の募集時にご連絡します。', retail: '流通事業', content: 'コンテンツ事業', flip: 'へ切り替える', corp: 'PLAYUS Co., Ltd.', admin: '',
    lanes: { retail: '流通', content: 'コンテンツ', edu: '教育' }, tHome: 'PLAYUS | 日本での流通とAI映像制作', tRetail: '流通事業 | PLAYUS', tContent: 'コンテンツ事業 | PLAYUS', cliff: '断崖', tower: 'ビル', flat: '一覧で見る', deep: '空間で見る', cover: '元の映像に戻す', peel: '完成版だけを見る',
    privacy: 'ご記入いただいた情報は、お問い合わせへの回答にのみ使用します。', mail: 'ボタンを押すとメールアプリが開き、内容が入力されます。開かない場合は内容をコピーして ', to: ' までお送りください。', send: '送信する',
    groups: { media: '放送', brand: '企業・ブランド', public: '公共・機関' }, mediaNote: 'tvN、SBS、YTNは代表の放送ディレクターとしての制作参加歴です。',
    kind: 'お問い合わせの種類', name: 'お名前', email: 'メールアドレス', body: '内容', check: '次の項目をご確認ください: ', subj: '[ホームページ] ', co: '会社・ブランド', tel: '電話番号',
    sent1: 'メールアプリで送信すると受付完了です。アプリが開かない場合は内容をコピーして ', ok: 'お問い合わせを送信しました。ご記入のメールアドレスにご連絡します。', fail: '送信できませんでした。内容をコピーして ', copied: 'コピーしました。', nocopy: 'コピーできませんでした。内容を選択してコピーしてください。',
  } : {
    none: '지금은 열려 있는 공고가 없습니다. 문의를 남기면 다음 모집 때 먼저 연락드립니다.', retail: '유통사업', content: '콘텐츠사업', flip: ' 보기', corp: '주식회사 플레이어스', admin: '관리자',
    lanes: { retail: '유통', content: '콘텐츠', edu: '교육' }, tHome: '플레이어스 PLAYUS | 일본 유통과 AI 영상 제작', tRetail: '유통사업 | 플레이어스 PLAYUS', tContent: '콘텐츠사업 | 플레이어스 PLAYUS', cliff: '절벽', tower: '빌딩', flat: '목록으로 보기', deep: '공간으로 보기', cover: '원본 다시 덮기', peel: '완성본만 보기',
    privacy: '적어 주신 정보는 문의에 답변하는 데만 사용합니다.', mail: '버튼을 누르면 메일 앱이 열리고, 적은 내용이 채워집니다. 열리지 않으면 내용을 복사해 ', to: ' 로 보내 주세요.', send: '문의 보내기',
    groups: { media: '방송', brand: '기업·브랜드', public: '공공·기관' }, mediaNote: 'tvN, SBS, YTN은 대표의 방송 PD 제작 참여 이력입니다.',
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
  /* 지도 위 자리: 장소 이름에 든 낱말로 찾음 (g: 솟아오를 건물 번호) */
  const SPOT = [[/스크램블/, 1, 1.66, .12], [/히카리에/, 2, 1.93, .18], [/타마/, 3, 1.33, .08], [/나카메구로/, 4, 1.62, -.1], [/후쿠오카|텐진|하카타/, 5, -1.06, -.66], [/부산|피아크/, 6, -1.5, -.06], [/도쿄|시부야|신주쿠|긴자|하라주쿠|오모테산도|이케부쿠로/, 0, 1.62, .05], [/오사카|교토|고베|우메다/, 0, .45, -.28], [/나고야/, 0, .85, -.12], [/제주/, 0, -2.2, -.72], [/서울/, 0, -2.05, .74]];
  const recs = S.records.map(r => ({ ...tr(r), spot: SPOT.find(s => s[0].test(r.place)) }));
  recs.forEach((r, i) => {
    const li = el('li'), b = el('button'); b.type = 'button'; b.dataset.rec = i; b.setAttribute('aria-expanded', 'false'); b.append(el('span', 'd', r.date), el('b', '', r.place));
    const w = el('div', 'w'); w.append(el('p', '', r.what)); if (r.image) { const im = el('img'); im.src = /^data:/.test(r.image) ? r.image : BASE + r.image; im.alt = r.place; im.loading = 'lazy'; im.onerror = () => { im.remove(); r.image = ''; }; w.append(im); } li.append(b, w); $('#records').append(li);
  });
  if (!recs.length) $('#map-r').hidden = true;
  $$('.foot').forEach(f => {
    const o = el('div', 'foot-o'); S.offices.map(tr).forEach(x => { const p = el('p'); p.append(el('b', '', x.name), document.createTextNode(x.address)); o.append(p); });
    const c = el('div', 'foot-c'), m = el('a', '', S.email); m.href = 'mailto:' + S.email; c.append(m);
    if (T.admin) { const g = el('a', 'adm', T.admin); g.href = 'admin.html'; g.rel = 'nofollow'; c.append(g); }
    f.append(el('p', 'foot-n', T.corp), o, c);
  });

  $$('[data-partners]').forEach(box => {
    const k0 = box.dataset.partners, list = (S.partners || []).filter(p => p.show !== false && (p.area === 'both' || p.area === k0)).map(tr);
    if (!list.length) { box.closest('section').hidden = true; return; }
    Object.keys(T.groups).concat('').forEach(g => {
      const L = list.filter(p => (T.groups[p.group] ? p.group : '') === g); if (!L.length) return;
      const row = el('div', g ? 'pg' : 'pg all'), hd = el('div', 'pg-h'), ul = el('ul'); if (g) hd.append(el('h3', '', T.groups[g])); if (g === 'media') hd.append(el('p', '', T.mediaNote)); if (g) row.append(hd); row.append(ul); box.append(row);
      L.forEach(p => { const li = el('li'); if (p.logo) { const i = el('img'); i.src = /^data:/.test(p.logo) ? p.logo : BASE + p.logo; i.alt = p.name; i.loading = 'lazy'; i.onerror = () => i.replaceWith(el('b', '', p.name)); i.onload = () => { const k = i.naturalWidth / i.naturalHeight; i.style.width = Math.round(Math.min(Math.sqrt((k > 1.6 ? 9000 : 6400) * k), 176)) + 'px'; }; li.append(i); } else li.append(el('b', '', p.name)); ul.append(li); });
    });
  });

  /* ── 로드맵 ── */
  Object.keys(T.lanes).forEach(k => {
    const L = (S.roadmap || []).filter(r => r.show !== false && r.area === k && !(JA && !(r.ja && r.ja.title))).map(tr); if (!L.length) return;
    const d = el('div', 'lane lane-' + k), o = el('ol'), h = el('h3'), a = el('a', '', T.lanes[k]); a.href = k === 'retail' ? '#retail' : '#content'; if (k === 'edu') a.dataset.to = 'edu'; h.append(a);
    L.forEach(r => { const li = el('li'); li.append(el('span', '', r.when), el('b', '', r.title)); if (r.body) li.append(el('p', '', r.body)); o.append(li); }); d.append(h, o); $('#lanes').append(d);
  });
  if (!$('#lanes').children.length) $('#road').hidden = true;

  /* ── 미니어처 무대 ── */
  MINI.base = BASE;
  const minis = {}, LOW = innerWidth < 761;
  function mini(key, id, opt) {
    const cv = $('#' + id), box = cv.closest((opt.box ? opt.box + ',' : '') + 'section,main'); let m;
    try { m = new Mini(cv, { still: REDUCED, ...opt }); } catch (_) { box.classList.add('no3d'); return null; }
    cv.addEventListener('minidead', () => box.classList.add('no3d'));
    minis[key] = m; m.opened = m.open().then(() => { box.classList.add('ready3d'); return m; }).catch(() => box.classList.add('no3d'));
    if (FINE && !REDUCED) box.addEventListener('pointermove', e => m.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
    return m;
  }
  /* 화면 폭 ww, 높이 wh(세계 단위)가 모두 들어오도록 거리 계산 */
  const fit = (c, w, h, ww, wh) => { const t = Math.tan(c.fov * Math.PI / 360); return Math.max(ww / 2 / (t * w / h), wh / 2 / t); };
  const both = (m, o) => { Object.assign(m.goal, o); if (!m.ok || m.still) Object.assign(m.cam, o); };
  function openHome() {
    if (minis.home !== undefined) return; minis.home = null;
    const m = mini('home', 'mini-home', {
      par: .32, sets: [{ name: 'popup' }, { name: 'studio' }], cam: { pitch: .36, yaw: 0, dist: 20, tx: 0, ty: 0, tz: .9, fov: 26 }, arc: { n: 32, r: 12.5, gap: .028, h: 1.3, y: -6, z: 2, speed: .014, order: [0, 5, 1, 8, 3, 9, 11, 2] },
      layout(m, w, h) {
        const tall = w < 761 || w / h < .85; m.tall = tall; $('#home-top').classList.toggle('tall', tall);
        const P = tall ? [{ x: 0, y: 0, z: w > 600 ? 2.05 : 2.25 }, { x: 0, y: 0, z: -3.05 }] : [{ x: -2.72, y: 0, z: 0 }, { x: 2.72, y: 0, z: 0 }];
        m.o.sets.forEach((s, i) => Object.assign(s, P[i])); m.items.forEach((s, i) => Object.assign(s, P[i])); Object.assign(m.o.arc, tall ? { z: -.34, s: .8 } : { z: 1.98, s: 1 });
        const H = Math.max(h, 360), wh = tall ? 8.7 * H / Math.max(200, H - 318) : 7.75 * H / (H - 72), c = tall ? { pitch: .3, tz: .92 } : { pitch: .36, tz: 1.09 + Math.max(0, 72 / H - .084) * wh }; both(m, { ...c, dist: fit(m.cam, w, h, tall ? (w > 600 ? 9 : 6) : 13, wh) });
      },
    });
    if (m) m.opened.then(() => { homeRun(); m.pop(0); setTimeout(() => m.pop(1), 260); });
    $$('.door').forEach((d, i) => { const on = v => () => { if (!m || busy) return; m.focus = v ? i : -1; if (!m.tall) m.goal.tx = v ? (i ? .18 : -.18) : 0; m.kick(); }; d.addEventListener('pointerenter', on(true)); d.addEventListener('pointerleave', on(false)); d.addEventListener('focus', on(true)); d.addEventListener('blur', on(false)); });
  }
  function watch(m, el, once) { new IntersectionObserver(e => { const v = e[0].isIntersecting; m.run(v); if (v && once) m.opened.then(() => m.pop(0)); }, { threshold: .08 }).observe(el); }
  /* 여러 세트를 한 줄로 놓고, 고른 세트로 카메라를 옮기는 무대 */
  function stage(key, id, names, V) {
    const box = $('#' + id), L = $$('.next-l>li', box), GAP = 8.2; let m = null, cur = 0, auto = !REDUCED, seen = false, clock = 0;
    const pick = i => {
      cur = i; L.forEach((l, k) => { l.classList.toggle('on', k === i); $('button', l).setAttribute('aria-pressed', k === i); }); if (!m || !m.ok) return;
      m.goal.tx = i * GAP; m.goal.yaw = i % 2 ? .3 : -.3; if (m.still) { m.cam.tx = m.goal.tx; m.items.forEach((s, k) => { s.a = k === i ? 1 : 0; }); m.draw(); return; } if (seen) m.pop(i);
      const w = innerWidth; m.items.forEach((s, k) => { s.ta = k === i ? 1 : Math.abs(k - i) === 1 && w > 760 ? .2 : 0; if (seen && Math.abs(k - i) === 1) m.pop(k); }); m.kick();
    };
    L.forEach((l, i) => $('button', l).addEventListener('click', () => { auto = false; pick(i); }));
    const near = new IntersectionObserver(e => {
      if (!e[0].isIntersecting) return; near.disconnect();
      m = mini(key, 'mini-' + id, { sets: names.map((n, i) => ({ name: n, x: i * GAP })), cam: { pitch: .34, yaw: -.3, dist: 16, tx: 0, ty: 0, tz: .8, fov: 26 }, layout(m, w, h) { both(m, { dist: fit(m.cam, w, h, 6.6, 5.3), tz: .72 }); } });
      if (!m) return; m.opened.then(() => pick(cur)); if (REDUCED) return;
      new IntersectionObserver(e => { const v = e[0].isIntersecting; m.run(v); clearInterval(clock); if (v) { m.opened.then(() => { seen = true; pick(cur); }); if (auto) clock = setInterval(() => { if (!auto || busy || document.hidden || dlg.open) return; pick((cur + 1) % L.length); }, 6500); } }, { threshold: .25, root: V }).observe($('#mini-' + id));
    }, { root: V, rootMargin: '100% 0px' }); near.observe(box);
  }
  /* 실적 지도: 고른 장소로 다가가면 그 건물이 솟아오름 */
  function openMap() {
    const box = $('#map-r'), V = views.retail, B = $$('[data-rec]', box), card = $('#map-p'); let m = null, on = -1, D = 14, near = 8;
    const go = () => { if (!m || !m.ok) return; const r = recs[on], s = r && r.spot, g = s ? { tx: s[2] * .86, ty: s[3] * .8 + .1, dist: near, tz: .32 } : { tx: 0, ty: .05, dist: D, tz: .1 }; if (m.still) { Object.assign(m.cam, g); m.draw(); return; } Object.assign(m.goal, g); const w = m.items[0].want; w.fill(1); if (s && s[1]) { for (let i = 1; i < 7; i++) w[i] = .72; w[s[1]] = 1.35; } m.kick(); };
    const pick = i => { on = on === i ? -1 : i; B.forEach((b, k) => { b.setAttribute('aria-expanded', k === on); b.parentNode.classList.toggle('on', k === on); }); const r = recs[on]; card.hidden = !(r && r.image); if (!card.hidden) { $('img', card).src = /^data:/.test(r.image) ? r.image : BASE + r.image; $('img', card).alt = r.place; } go(); };
    B.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    const io = new IntersectionObserver(e => {
      if (!e[0].isIntersecting) return; io.disconnect();
      m = mini('map', 'mini-map', { sets: [{ name: 'map' }], cam: { pitch: .78, yaw: -.12, dist: 14, tx: 0, ty: .05, tz: .1, fov: 26 }, layout(m, w, h) { const wide = innerWidth > 1000; D = fit(m.cam, w, h, wide ? 8.6 : 5.7, 4.6); near = D * .58; m.cam.ox = m.goal.ox = wide ? .36 : 0; both(m, { dist: on < 0 ? D : near }); } });
      if (!m) return; m.opened.then(go); if (REDUCED) return;
      new IntersectionObserver(e => { const v = e[0].isIntersecting; m.run(v); if (v) m.opened.then(() => m.pop(0)); }, { threshold: .3, root: V }).observe($('#mini-map'));
    }, { root: V, rootMargin: '80% 0px' }); io.observe(box);
  }
  /* 쇼윈도: 고른 영상 창이 넓어짐 */
  function openWins() {
    const box = $('#wins'), V = views.retail, L = $$('ol>li', box); let auto = !REDUCED, clock = 0, cur = 0, vis = false;
    const play = () => L.forEach((l, i) => { const v = $('video', l), on = vis && !REDUCED && i === cur; if (on) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else if (v.src) v.pause(); });
    const pick = (i, by) => { cur = i; L.forEach((l, k) => { l.classList.toggle('on', k === i); $('button', l).setAttribute('aria-pressed', k === i); }); if (by && innerWidth <= 760) $('ol', box).scrollTo({ left: L[i].offsetLeft - 20, behavior: 'smooth' }); play(); };
    L.forEach((l, i) => { const b = $('button', l); b.addEventListener('click', () => { auto = false; pick(i, true); }); if (FINE) b.addEventListener('pointerenter', () => { auto = false; pick(i); }); });
    let st = 0; $('ol', box).addEventListener('scroll', () => { if (innerWidth > 760) return; clearTimeout(st); st = setTimeout(() => { const o = $('ol', box), m = o.scrollLeft + o.clientWidth / 2; let b = 0, d = 1e9; L.forEach((l, i) => { const q = Math.abs(l.offsetLeft + l.offsetWidth / 2 - m); if (q < d) { d = q; b = i; } }); if (b !== cur) pick(b); }, 90); }, { passive: true });
    new IntersectionObserver(e => { vis = e[0].isIntersecting; play(); clearInterval(clock); if (vis) clock = setInterval(() => { if (auto && innerWidth > 760 && !document.hidden && !dlg.open) pick((cur + 1) % L.length); }, 5000); }, { root: V, threshold: .15 }).observe($('ol', box));
  }
  function openRetail() {
    if (minis.retail !== undefined) return; minis.retail = null;
    const m = mini('retail', 'mini-retail', { sets: [{ name: 'popup' }], cam: { pitch: .42, yaw: -.42, dist: 14, tx: 0, ty: 0, tz: .85, fov: 26 }, layout(m, w, h) { const top = innerWidth < 761 ? 10 : 84, wh = 4.35 * h / Math.max(120, h - top); both(m, { dist: fit(m.cam, w, h, 6.2, wh), tz: .85 + top / h * wh * .42 }); } });
    if (m) watch(m, $('#mini-retail'), true);
    stage('nextR', 'next-r', ['europe', 'online'], views.retail); openMap(); openWins();
  }
  function openContent() {
    if (minis.line !== undefined) return; minis.line = null;
    const wipe = new Wipe($('#wipe'), $('#wipe-cv'), $('#wipe-in'), REDUCED); wipe.set(BASE + 'assets/video/vfx-crowd.mp4', 2.15);
    $$('[data-shot]').forEach(b => b.addEventListener('click', () => { $$('[data-shot]').forEach(c => c.setAttribute('aria-pressed', c === b)); wipe.set(BASE + 'assets/video/vfx-' + b.dataset.shot + '.mp4', b.dataset.shot === 'crowd' ? 2.15 : 0); }));
    const line = $('#line'), V = views.content, steps = $$('.line-steps li'); let L = null, E = null;
    const near = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; near.disconnect(); if (REDUCED) { line.classList.add('no3d'); $('#view-content .event').classList.add('no3d'); return; }
      L = mini('line', 'mini-line', { sets: ['writers', 'studio', 'world', 'post'].map((n, i) => ({ name: n, x: i * 9.6, y: (i % 2) * 1.2 })), cam: { pitch: .4, yaw: .3, dist: 15, tx: 0, ty: 0, tz: .7, fov: 26 }, layout(m, w, h) { both(m, { dist: fit(m.cam, w, h, w < 761 ? 6.1 : w < 1001 ? 6.6 : 9.2, w < 761 ? 6 : 5.9) }); m.cam.oy = m.goal.oy = w < 761 ? .04 : w < 1001 ? .02 : .1; m.cam.ox = m.goal.ox = w < 1001 ? 0 : .22; } });
      E = mini('event', 'mini-event', { sets: [{ name: 'event' }], cam: { pitch: .36, yaw: -.35, dist: 14, tx: 0, ty: 0, tz: .95, fov: 26 }, layout(m, w, h) { both(m, { dist: fit(m.cam, w, h, 6.5, 5) }); } });
      if (L) { watch(L, line); L.opened.then(walk); } if (E) watch(E, $('#mini-event'), true); }, { root: V, rootMargin: '120% 0px' }); near.observe(line);
    stage('nextC', 'next-c', ['cinema', 'creator', 'drama', 'writers'], V);
    /* 교육 */
    const eb = $('#edu'), ev = $('.book video'); const eo = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; eo.disconnect(); if (REDUCED) { $('.edu-top').classList.add('no3d'); return; } const m = mini('edu', 'mini-edu', { box: '.edu-top', sets: [{ name: 'klass' }], cam: { pitch: .38, yaw: .32, dist: 14, tx: 0, ty: 0, tz: .85, fov: 26 }, layout(m, w, h) { both(m, { dist: fit(m.cam, w, h, 6.4, 4.8) }); } }); if (m) watch(m, $('#mini-edu'), true); }, { root: V, rootMargin: '100% 0px' }); eo.observe(eb);
    if (!REDUCED) new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!ev.src) ev.src = ev.dataset.play.replace(/^/, BASE); ev.play().catch(() => {}); } else if (ev.src) ev.pause(); }, { root: V }).observe(ev);
    /* 공정 사이를 카메라가 이동 */
    function walk() {
      const len = line.offsetHeight - V.clientHeight, p = Math.min(1, Math.max(0, (V.scrollTop - line.offsetTop) / len)) * 3, i = Math.min(3, Math.round(p));
      steps.forEach((s, k) => s.classList.toggle('on', k === i)); if (!L || !L.ok) return; const f = Math.floor(p), u = Math.min(1, Math.max(0, (p - f - .3) / .4)), q = f + u * u * (3 - 2 * u);
      L.goal.tx = q * 9.6; L.goal.ty = 1.2 * (1 - Math.abs((q % 2) - 1)); L.goal.yaw = .3 - .1 * q; if (V.scrollTop > line.offsetTop - V.clientHeight * .55) { L.pop(i); if (u > .3) L.pop(Math.min(3, f + 1)); } L.items.forEach((s, k) => { s.hide = Math.abs(k - q) > .97; }); L.kick();
    }
    V.addEventListener('scroll', walk, { passive: true }); addEventListener('resize', walk); walk();
  }
  const halls = [];

  /* ── 화면 뒤집기 ── */
  const order = ['retail', 'home', 'content'], views = Object.fromEntries(order.map(k => [k, $('#view-' + k)]));
  const titles = { home: T.tHome, retail: T.tRetail, content: T.tContent };
  let cur = 'home', busy = false, pending = null, scrollTo = null;
  const corner = $('#corner');
  /* #content/edu 처럼 뒤에 붙은 이름은 그 자리로, #retail/c:popup 은 문의 창으로 */
  const parse = () => { const [h, to] = location.hash.slice(1).split('/'); if (views[h] && to) scrollTo = to; return views[h] ? h : 'home'; };
  const homeRun = () => { if (minis.home) minis.home.run(cur === 'home' && views.home.scrollTop < innerHeight * .96); };

  function settle(k) {
    cur = k; document.body.classList.remove('solid'); document.body.dataset.view = k; document.title = titles[k];
    $('meta[name=theme-color]').content = k === 'content' ? '#000000' : '#ffffff';
    $$('[data-nav]').forEach(a => a.dataset.nav === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    const o = k === 'retail' ? 'content' : 'retail';
    corner.href = '#' + o; $('span', corner).textContent = T[o].replace('コンテンツ事業', 'コンテンツ'); corner.setAttribute('aria-label', T[o] + T.flip);
    homeRun(); if (k === 'home') openHome(); else if (k === 'retail') openRetail(); else openContent(); halls.forEach(h => h.kick());
    $$('[data-lang]').forEach(a => { a.href = a.dataset.lang + (k === 'home' ? '' : '#' + k); });
  }
  function jump() { if (scrollTo) { const n = scrollTo; scrollTo = null; if (n.startsWith('c:')) { const b = el('button'); b.dataset.contact = n.slice(2); document.body.append(b); b.click(); b.remove(); return; } const t = $('.' + n, views[cur]); if (t) views[cur].scrollTop = t.offsetTop - 40; } }

  /* 뒤집힌 뒤 빈 그림이 보이지 않도록 첫 그림을 미리 준비 */
  const warmed = {};
  function warm(k) {
    if (k === 'home') return Promise.resolve();
    if (k === 'retail') MINI.load('popup').catch(() => {}); return warmed[k] || (warmed[k] = Promise.all([BASE + (k === 'retail' ? 'assets/mini/none' : 'assets/video/vfx-crowd.jpg')].filter(u => !/none$/.test(u)).map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })));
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
      A.hidden = true; B.hidden = false; B.scrollTop = 0; settle(k); jump();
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
  { const k = parse(); if (k !== 'home') { views.home.hidden = true; views[k].hidden = false; } settle(k); if (scrollTo) setTimeout(jump, 60); }

  /* 스크롤하면 메뉴 뒤에 바탕을 깔아 글자가 겹치지 않게 함 */
  const bar = () => document.body.classList.toggle('solid', cur === 'home' ? views.home.scrollTop > $('#road').offsetTop - 70 : views[cur].scrollTop > 30);
  order.forEach(k => views[k].addEventListener('scroll', bar, { passive: true })); bar();
  views.home.addEventListener('scroll', homeRun, { passive: true }); $('#more').addEventListener('click', () => views.home.scrollTo({ top: $('#intro').offsetTop + innerHeight * .9, behavior: REDUCED ? 'auto' : 'smooth' }));
  new Intro($('#intro'), views.home, REDUCED, BASE);

  halls.push(new Hall($('#hall-c'), views.content, T));

  /* ── 문의 ── */
  const dlg = $('#contact'), form = $('#contact-form'), types = $('#types'), err = $('#contact-err'), note = $('#contact-note'), send = $('#send');
  Object.entries(TYPES).forEach(([k, v]) => { const l = el('label'), i = el('input'); i.type = 'radio'; i.name = 'type'; i.value = k; l.append(i, el('span', '', v)); types.append(l); });
  const NOTE = S.formEndpoint ? T.privacy : T.mail + S.email + T.to;
  note.textContent = NOTE; if (S.formEndpoint) send.textContent = T.send;
  /* 내용 첫 줄의 [제목]은 고른 문의를 따라 바뀜. 방문자가 직접 쓴 글은 그대로 둠 */
  let about = '', aboutType = '';
  const bare = () => { const m = form.message.value, n = m.indexOf('\n'), one = (n < 0 ? m : m.slice(0, n)).trim(); return [...Object.values(TYPES), ...$$('[data-about]').map(b => b.dataset.about)].some(t => one === '[' + t + ']') ? (n < 0 ? '' : m.slice(n + 1)) : m; };
  const head = () => { const t = $('input:checked', types), h = !t ? '' : about && t.value === aboutType ? about : TYPES[t.value]; form.message.value = (h ? '[' + h + ']\n' : '') + bare(); };
  types.addEventListener('change', head);
  function closeContact() { if (dlg.open) dlg.close(); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-contact]'); if (!b) return;
    const k = b.dataset.contact, r = $(`input[value="${k || 'etc'}"]`, types); $$('input', types).forEach(i => { i.checked = false; }); if (k && r) r.checked = true;
    about = b.dataset.about || ''; aboutType = k; head();
    err.textContent = ''; note.textContent = NOTE; dlg.showModal(); (k ? form.elements.name : $('input', types)).focus();
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  function collect() {
    const f = form.elements, t = $('input:checked', types), miss = [];
    if (!t) miss.push(T.kind); if (!f.name.value.trim()) miss.push(T.name);
    if (!/^\S+@\S+\.\S+$/.test(f.email.value.trim())) miss.push(T.email); if (!bare().trim() && !(about && t && t.value === aboutType)) miss.push(T.body);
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
