/* 미니어처 맵: 모든 방을 한 바닥에 놓고, 고른 방으로 카메라가 이동합니다. 고르지 않은 방은 팝업북처럼 접힙니다. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s), box = $('#tour'), cv = $('#tour-cv'), L = [...document.querySelectorAll('#rooms>li')], N = L.length, REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  MINI.base = document.documentElement.dataset.base || '';
  const list = () => { box.classList.add('list'); document.body.classList.add('list'); };
  if (REDUCED) { list(); return; }
  const side = L.map(l => l.dataset.side), nR = side.filter(s => s === 'retail').length; let tall = null, on = -1, m, drag = null, yaw = 0, pit = 0, zoom = 1, hop = 0, queue = [], shown = new Set();
  const pos = i => { const r = side[i] === 'retail', k = r ? i : i - nR; return tall ? [(k % 3 - 1) * 6.3, r ? 13 - Math.floor(k / 3) * 7.8 : -4.3 - Math.floor(k / 3) * 7.8] : r ? [-9.7 + (k % 2) * 6.4, 6.4 - Math.floor(k / 2) * 6.4] : [3.3 + (k % 3) * 6.4, 6.4 - Math.floor(k / 3) * 6.4]; };
  const floor = () => { const F = tall ? [{ x0: -150, y0: 0, x1: 150, y1: 190, c: 1 }, { x0: -150, y0: -150, x1: 150, y1: 0, c: 0 }] : [{ x0: -150, y0: -150, x1: 0, y1: 190, c: 1 }, { x0: 0, y0: -150, x1: 150, y1: 190, c: 0 }], t = .035; L.forEach((_, i) => { const [x, y] = pos(i), c = side[i] === 'retail' ? .8 : .24, a = 2.86, b = 2.3; [[x - a, y - b, x + a, y - b + t], [x - a, y + b - t, x + a, y + b], [x - a, y - b, x - a + t, y + b], [x + a - t, y - b, x + a, y + b]].forEach(q => F.push({ x0: q[0], y0: q[1], x1: q[2], y1: q[3], c, z: -.203 })); }); return F; };
  const isTall = () => innerWidth / innerHeight < .9;
  tall = isTall();
  const fit = (c, w, h, ww, wh) => { const t = Math.tan(c.fov * Math.PI / 360); return Math.max(ww / 2 / (t * w / h), wh / 2 / t); };
  function aim() {
    if (!m) return; const w = m.w, h = m.h, g = m.goal; let d;
    if (on < 0) { d = fit(m.cam, w, h, tall ? 21 : 35, tall ? 33.6 * h / Math.max(200, h - (h < 720 ? 185 : 225)) : 25); Object.assign(g, { tx: tall ? 0 : 3.25, ty: tall ? -3.9 : -.9, tz: 0, pitch: .98 + pit, yaw: (tall ? 0 : -.22) + yaw, dist: d * zoom, ox: 0, oy: tall ? .02 : -.02 }); }
    else { const [x, y] = pos(on), r = side[on] === 'retail'; d = fit(m.cam, w, h, tall ? 6.2 : 10.6, tall ? 10.4 : 6); Object.assign(g, { tx: x, ty: y, tz: .75, pitch: .42 + pit, yaw: (r ? .3 : -.3) + yaw, dist: d * zoom + hop, ox: tall ? 0 : r ? .32 : -.32, oy: tall ? .3 : .02 }); }
    m.kick();
  }
  function pick(i, quiet) {
    const was = on, w = queue.indexOf(i); if (w > 0) { queue.splice(w, 1); queue.unshift(i); } on = i; yaw = pit = 0; zoom = 1; box.classList.toggle('in', i >= 0); L.forEach((l, k) => l.classList.toggle('on', k === i)); $('#all').setAttribute('aria-pressed', i < 0); if (i >= 0) box.dataset.side = side[i];
    m.items.forEach(s => { s.want.fill(i < 0 || s.i === i ? 1 : 0); }); if (was >= 0 && i >= 0) { hop = 7; clearTimeout(pick.t); pick.t = setTimeout(() => { hop = 0; aim(); }, 420); } else hop = 0; aim();
    if (!quiet) try { history.replaceState(null, '', i < 0 ? location.pathname : '#' + L[i].dataset.set); } catch (_) {}
  }
  const step = d => pick(on < 0 ? (d > 0 ? 0 : N - 1) : (on + d + N) % N);
  /* 이름표 */
  const tags = L.map((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l.querySelector('h2').textContent; b.className = side[i]; b.addEventListener('click', () => pick(i)); $('#tags').append(b); return b; });
  /* 좁은 화면에서는 이름표가 옆 방을 넘지 않게 칸 너비에 맞춤 */
  const wide = () => { if (!tall || on >= 0) return ''; const a = m.project(-6.3, 5.2, 0), b = m.project(0, 5.2, 0); return a && b ? Math.max(60, Math.hypot(b[0] - a[0], b[1] - a[1]) - 6).toFixed(0) + 'px' : ''; };
  function after() { const mw = wide(); $('#tags').classList.toggle('sm', !!mw && parseInt(mw) < 100); tags.forEach((b, i) => { const [x, y] = pos(i), q = m.project(x, y - 2.34, -.2); if (!q || on >= 0) { b.style.visibility = 'hidden'; return; } if (b.style.maxWidth !== mw) b.style.maxWidth = mw; b.style.visibility = shown.has(i) ? 'visible' : 'hidden'; b.style.transform = `translate(-50%,2px) translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; });
    m.items.forEach(s => { const q = m.project(s.x, s.y, .6); s.hide = (on >= 0 && s.i !== on && (!s.at.length || s.amp[1] < .06)) || !q || (on >= 0 && (q[0] < -m.w * .9 || q[0] > m.w * 1.9 || q[1] < -m.h || q[1] > m.h * 2.2)); }); }
  try { m = new Mini(cv, { sets: [], floor: floor(), far: 260, maxTex: innerWidth < 761 ? 768 : 0, par: .5, after, cam: { pitch: .8, yaw: -.6, dist: tall ? 80 : 62, tx: tall ? 0 : 3.25, ty: 0, tz: 0, fov: 26, ox: 0, oy: 0 }, layout: () => { if (!m) return; const t = isTall(); if (t !== tall) { tall = t; m.items.forEach(s => { [s.x, s.y] = pos(s.i); }); if (m.floor) m.ground(floor()); } aim(); } }); } catch (_) { list(); return; }
  cv.addEventListener('minidead', list); window.TOUR = { m, pick };
  m.open().then(async () => {
    m.run(true); aim(); $('#tour-nav').hidden = false; const load = $('#tour-load'), h = L.findIndex(l => '#' + l.dataset.set === location.hash), order = []; for (let k = 0; k < N; k++) { if (k < nR) order.push(k); if (nR + k < N) order.push(nR + k); } if (h >= 0) { order.splice(order.indexOf(h), 1); order.unshift(h); }
    const ready = new Set(); let first = h >= 0;
    const one = async i => { const [x, y] = pos(i); const s = await m.add({ name: L[i].dataset.set, x, y }); s.i = i; [s.x, s.y] = pos(i); s.want.fill(on < 0 || on === i ? 1 : 0); s.run = performance.now(); ready.add(i); shown.add(i); load.textContent = ready.size < N ? `${ready.size} / ${N}` : ''; if (first && i === h) { first = false; pick(h, true); } m.kick(); };
    const q = queue = order; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const i = q.shift(); try { await one(i); } catch (_) { ready.add(i); shown.add(i); } } })); m.kick();
  }).catch(list);
  $('#prev').addEventListener('click', () => step(-1)); $('#next').addEventListener('click', () => step(1)); $('#all').addEventListener('click', () => pick(-1));
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') pick(-1); });
  addEventListener('hashchange', () => { const h = L.findIndex(l => '#' + l.dataset.set === location.hash); if (h !== on) pick(h, true); });
  /* 끌어서 돌려 보기, 휠로 다가가기, 방 눌러 들어가기 */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, pit, far: 0 }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) { cv.style.cursor = hit(e) >= 0 ? 'pointer' : 'grab'; if (matchMedia('(hover:hover)').matches) m.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); return; } const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy)); yaw = clamp(drag.yaw + dx / innerWidth * 2.2, -1.1, 1.1); pit = clamp(drag.pit + dy / innerHeight * 1.2, on < 0 ? -.45 : -.25, on < 0 ? .4 : .8); aim(); });
  const up = e => { if (!drag) return; const f = drag.far; drag = null; if (f < 6 && e.type === 'pointerup') { const i = hit(e); if (i >= 0 && i !== on) pick(i); else if (i < 0 && on >= 0) pick(-1); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom = clamp(zoom * Math.exp(e.deltaY * .0012), .45, 1.25); aim(); }, { passive: false });
  /* 화면에서 누른 곳이 어느 방 바닥 안인지 */
  function hit(e) { const X = e.clientX, Y = e.clientY; let best = -1, z = 1e9; for (let i = 0; i < N; i++) { const [x, y] = pos(i), a = 2.6, b = 1.95, up = on < 0 || on === i ? 2 : .1, P = [[-a, -b, -.2], [a, -b, -.2], [a, b, -.2], [-a, b, -.2], [-a, -b, up * .3], [a, -b, up * .3], [a, b, up], [-a, b, up]].map(p => m.project(x + p[0], y + p[1], p[2])); if (P.some(p => !p)) continue; if (inside(hull(P), X, Y) && P[0][2] < z) { z = P[0][2]; best = i; } } return best; }
  function hull(P) { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = S => { const h = []; S.forEach(p => { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); }); h.pop(); return h; }; return H(P).concat(H(P.slice().reverse())); }
  function inside(H, x, y) { let r = false; for (let i = 0, j = H.length - 1; i < H.length; j = i++) if ((H[i][1] > y) !== (H[j][1] > y) && x < (H[j][0] - H[i][0]) * (y - H[i][1]) / (H[j][1] - H[i][1]) + H[i][0]) r = !r; return r; }
})();
