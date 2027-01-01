/* 첫 화면 아래 회사 소개 모션그래픽. 스크롤한 만큼만 움직입니다.
   첫 화면의 흰 면과 검은 면 → 로고 정육면체 → 부산·도쿄 지도 → 영상 벽 → 강의실 → 강의 화면과 수강생이 모여 다시 로고 */
(function () {
  'use strict';
  const LAND = [[231,170,236,154,233,130,226,125,220,105,210,102,205,92,208,71,207,58,206,54,199,44,194,26,196,20,203,8,195,5,191,0,188,-11,179,-17,175,-22,171,-20,172,-7,180,1,177,6,172,6,170,0,167,-3,170,-9,168,-13,162,-7,155,-8,152,-10,150,-24,145,-31,143,-32,141,-29,142,-19,145,-17,139,-14,135,-15,124,-33,105,-30,90,-33,97,-29,97,-26,90,-26,87,-24,86,-28,84,-19,86,-17,83,-16,79,-19,75,-30,85,-38,84,-42,69,-48,57,-70,50,-72,43,-70,33,-54,32,-44,39,-39,42,-32,40,-30,31,-31,22,-26,7,-28,-1,-35,-16,-38,-25,-43,-29,-42,-40,-45,-47,-41,-50,-42,-55,-60,-67,-52,-82,-56,-86,-53,-91,-55,-92,-45,-88,-40,-78,-39,-51,-17,-38,-3,-32,0,-22,2,-18,-1,-1,0,35,9,37,8,36,3,39,1,50,0,56,4,62,10,59,18,61,22,80,45,80,61,84,68,98,73,98,70,86,58,88,55,89,48,92,46,99,46,104,52,127,62,137,71,144,84,155,90,159,95,163,108,171,122,178,141,179,153,177,157,169,159,174,163,177,170],[15,-46,19,-46,20,-59,22,-60,11,-68,5,-81,-1,-74,-11,-72,-21,-77,-25,-87,-33,-99,-40,-99,-38,-93,-44,-93,-46,-88,-44,-79,-47,-78,-47,-74,-58,-78,-40,-65,-36,-54,-31,-51,-26,-57,-12,-53,-11,-49,-12,-45,-9,-45,-2,-41,2,-41],[-79,-69,-71,-66,-68,-68,-68,-72,-73,-80,-62,-81,-63,-86,-61,-88,-62,-91,-59,-94,-69,-109,-75,-130,-75,-138,-79,-147,-86,-146,-87,-148,-86,-153,-98,-161,-95,-152,-97,-141,-95,-140,-95,-137,-99,-136,-102,-142,-102,-147,-99,-152,-101,-156,-112,-151,-114,-147,-109,-146,-109,-140,-113,-134,-112,-123,-106,-118,-99,-104,-103,-102,-101,-100,-102,-96,-107,-87,-111,-84,-114,-86,-113,-95,-108,-95,-108,-101,-111,-102,-117,-98,-125,-105,-123,-100,-127,-94,-128,-88,-123,-94,-118,-95,-121,-89,-130,-81,-130,-78,-123,-78,-123,-74,-107,-67,-104,-60,-97,-57,-90,-59,-87,-66],[-159,170,-168,163,-178,162,-181,158,-190,154,-191,140,-194,139,-195,133,-183,129,-178,122,-167,114,-159,96,-138,64,-134,45,-136,20,-134,18,-131,20,-135,0,-141,-11,-145,-14,-162,-14,-165,-17,-164,-23,-174,-20,-176,-17,-186,-20,-188,-22,-185,-26,-185,-28,-188,-29,-191,-24,-195,-24,-195,-27,-192,-31,-197,-37,-202,-34,-199,-30,-199,-27,-210,-38,-214,-36,-220,-43,-222,-36,-228,-30,-227,-28,-221,-29,-222,-27,-219,-24,-224,-24,-228,-12,-222,0,-218,3,-222,4,-222,5,-215,10,-214,13,-217,15,-216,19,-220,24,-222,43,-225,41,-231,43,-231,46,-230,49,-222,54,-213,52,-210,48,-207,52,-210,53,-214,61,-213,65,-217,70,-219,80,-217,82,-225,86,-233,81,-235,85,-240,87,-240,170],[10,-37,7,-39,5,-35,11,-35],[-156,-99,-152,-99,-151,-103,-157,-104,-158,-102,-157,-98],[-118,-119,-119,-117,-118,-115,-118,-107,-113,-106,-112,-114],[-109,-111,-111,-109,-105,-107,-107,-111],[-20,24,-24,26,-21,30,-18,27],[128,84,125,84,128,89,125,90,125,93,133,101,131,93,135,92,133,87],[24,-47,22,-46,20,-43,25,-37,30,-34,27,-40,27,-44],[-146,-96,-148,-92,-144,-85,-142,-90],[-135,-84,-137,-84,-134,-78,-131,-77],[-126,-65,-128,-63,-126,-59,-124,-63],[-141,-51,-141,-42,-138,-44],[-137,-43,-140,-41,-138,-32,-134,-29,-134,-35],[-50,-57,-46,-57,-48,-59,-53,-59,-53,-56],[-158,-27,-163,-23,-156,-17,-155,-25],[-175,-28,-178,-29,-179,-26,-181,-28,-182,-22,-180,-21,-176,-22],[-228,-83,-231,-79,-226,-73,-216,-70,-210,-71,-209,-74,-210,-78],[-231,-41,-233,-38,-229,-34,-226,-34,-226,-39],[-221,76,-224,77,-224,84,-221,81],[-231,-29,-236,-23,-234,-21,-231,-24]];
  const cl = (t, a = 0, b = 1) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, lin = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
  const mixP = (A, B, t) => A.map((p, i) => [mix(p[0], B[i][0], t), mix(p[1], B[i][1], t)]), grey = v => { v = Math.round(v); return `rgb(${v},${v},${v})`; };
  /* 로고 정육면체의 세 면 (가운데 0,0 / 높이 1) */
  const S = 113, C = (x, y) => [(x - 49.3) / S, (y - 60.5) / S], TOP = [C(49, 4), C(98.6, 34), C(49, 61.5), C(0, 34)], LEFT = [C(0, 34), C(49, 61.5), C(49, 117), C(0, 90)], RIGHT = [C(49, 61.5), C(98.6, 34), C(98.6, 90), C(49, 117)];
  class Intro {
    constructor(el, view, still, base) {
      this.el = el; this.view = view; this.cv = el.querySelector('canvas'); this.g = this.cv.getContext('2d'); this.beats = [...el.querySelectorAll('.beats>li')]; this.p = 0; this.t = 0; this.base = base;
      if (still || !this.g) { el.classList.add('flat'); return; }
      new ResizeObserver(() => { this.size(); this.kick(); }).observe(this.cv); view.addEventListener('scroll', () => this.kick(), { passive: true });
      new IntersectionObserver(e => { this.vis = e[0].isIntersecting; if (this.vis) { this.video(); this.kick(); } else if (this.vid) this.vid.pause(); }, { root: view }).observe(this.cv);
    }
    video() { if (!this.vid) { const v = this.vid = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = this.base + 'assets/video/reel.mp4?v=9'; } this.vid.play().catch(() => {}); }
    size() { const d = Math.min(devicePixelRatio || 1, 2), w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); this.d = d; }
    kick() { if (!this.raf && this.vis && this.g) this.raf = requestAnimationFrame(t => { this.raf = 0; this.step(t); }); }
    step(now) {
      const dt = Math.min(.05, this.prev ? (now - this.prev) / 1000 : .016); this.prev = now; this.t += dt; if (!this.w) this.size(); if (!this.w) return;
      const top = this.view.scrollTop - this.el.offsetTop, len = this.el.offsetHeight - this.view.clientHeight, want = Math.min(1, Math.max(0, top / len)) * 5; this.p += (want - this.p) * (1 - Math.exp(-dt * 9)); if (Math.abs(want - this.p) < .0006) this.p = want;
      this.draw(this.p); this.beats.forEach((b, i) => { const a = i === 0 ? (this.w > this.h ? 1 : cl(this.p, .4, .62)) : cl(this.p, i + .12, i + .34), z = i === 4 ? 0 : cl(this.p, i + .82, i + .98), o = a * (1 - z); b.style.opacity = o.toFixed(3); b.style.visibility = o < .01 ? 'hidden' : 'visible'; b.style.transform = `translateY(${((1 - a) * 46 - z * 46).toFixed(1)}px)`; });
      this.kick();
    }
    poly(P, c) { const g = this.g; g.fillStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
    face(F, x, y, s) { return F.map(p => [x + p[0] * s, y + p[1] * s]); }
    cube(x, y, s) { if (s < 1) return; [[TOP, 90], [LEFT, 217], [RIGHT, 40]].forEach(([F, c]) => { this.poly(this.face(F, x, y, s), grey(c)); }); }
    tile(n, x, y, w, h) { const v = this.vid; if (!v || v.readyState < 2) { this.g.fillStyle = '#2a2a2a'; this.g.fillRect(x, y, w, h); return; } const tw = v.videoWidth / 3, th = v.videoHeight / 4; this.g.drawImage(v, n % 3 * tw + 2, Math.floor(n / 3) * th + 2, tw - 4, th - 4, x, y, w, h); }
    draw(p) {
      const g = this.g, w = this.w, h = this.h, wide = w / h > 1; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.globalAlpha = 1;
      const dark = p > 2.27; g.fillStyle = dark ? '#000' : '#fff'; g.fillRect(0, 0, w, h);
      const cx = wide ? w * .69 : w * .5, cy = wide ? h * .5 : h * .36, big = Math.min(h * .58, w * .62);
      /* 1. 두 면이 접혀 로고가 됨 */
      if (p < 1.02) {
        const t = cl(p, .04, .62), q = cl(p, .3, .72), H = wide ? [[[0, 0], [w / 2, 0], [w / 2, h], [0, h]], [[w / 2, 0], [w, 0], [w, h], [w / 2, h]]] : [[[0, 0], [w, 0], [w, h / 2], [0, h / 2]], [[0, h / 2], [w, h / 2], [w, h], [0, h]]], y = cy + Math.sin(this.t * .8) * 6 * t, s = big;
        const T = this.face(TOP, cx, y, s), a = mixP([[w / 2, -2], [w / 2, -2], [w / 2, 0], [w / 2, 0]], T, q); if (q > 0) this.poly(a, grey(90));
        this.poly(mixP(H[1], this.face(RIGHT, cx, y, s), t), grey(mix(0, 40, t))); this.poly(mixP(H[0], this.face(LEFT, cx, y, s), t), grey(mix(255, 217, t)));
      }
      /* 2. 지도 위의 두 도시 */
      const ms = wide ? Math.min(w * .124, h * .235) : w * .19, mx = wide ? w * .72 : w * .5, my = wide ? h * .52 : h * .36, X = (x, y) => [mx + x * ms, my - y * ms], B = X(-1.5, -.06), K = X(1.66, .1), F = X(-1.06, -.66), cs = Math.min(w, h) * (wide ? .115 : .15);
      if (p >= .98 && p < 2.55) {
         g.lineWidth = 1.5; g.lineJoin = 'round';
        if (p < 2.35) LAND.forEach((L, i) => { const e = cl(p, 1.02 + (i % 7) * .02, 1.42 + (i % 7) * .02); if (e <= 0) return; g.beginPath(); for (let j = 0; j < L.length; j += 2) { const q = X(L[j] / 100, L[j + 1] / 100); j ? g.lineTo(q[0], q[1] + (1 - e) * 40) : g.moveTo(q[0], q[1] + (1 - e) * 40); } g.closePath(); g.globalAlpha = e; g.fillStyle = '#ececec'; g.fill(); g.strokeStyle = '#9a9a9a'; g.stroke(); }); g.globalAlpha = 1;
        const arc = (P, Q, up, k, n, sp) => { if (k <= 0) return; const M = [(P[0] + Q[0]) / 2, Math.min(P[1], Q[1]) - up], at = u => [(1 - u) * (1 - u) * P[0] + 2 * u * (1 - u) * M[0] + u * u * Q[0], (1 - u) * (1 - u) * P[1] + 2 * u * (1 - u) * M[1] + u * u * Q[1]]; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 40 * k; i++) { const q = at(i / 40); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); } g.stroke(); if (k > .98) for (let i = 0; i < n; i++) { const u = (this.t * sp + i / n) % 1, q = at(u), z = cs * .2 * Math.min(1, u * 9, (1 - u) * 9); this.cube(q[0], q[1], z); } };
        const r = cl(p, 1.36, 1.7), E = [wide ? w * .46 : -30, my - ms * 2.1]; arc(B, K, ms * 1.25, r, 4, .12); arc(F, K, ms * .5, cl(p, 1.44, 1.76), 3, .15); arc(E, K, ms * .5, cl(p, 1.5, 1.8), 3, .1);
        /* 큰 로고가 부산으로, 도쿄에서는 새 정육면체가 솟음 */
        const m = cl(p, 1, 1.34); this.cube(mix(cx, B[0], m), mix(cy, B[1] - cs * .5, m), mix(big, cs, m)); const k = cl(p, 1.3, 1.52); this.cube(K[0], K[1] - cs * .5 * k, cs * k);
        const l = cl(p, 1.4, 1.6) * (1 - cl(p, 1.9, 2)); if (l > 0) { g.globalAlpha = l; g.fillStyle = '#000'; g.font = `900 ${Math.round(cs * .3)}px Paperlogy,"PLAYUS JP",sans-serif`; g.textAlign = 'center'; const ja = document.documentElement.lang === 'ja'; g.fillText(ja ? '釜山' : '부산', B[0], B[1] + cs * .4); g.fillText(ja ? '東京' : '도쿄', K[0], K[1] + cs * .4); g.globalAlpha = 1; }
      }
      /* 3. 도쿄의 검은 면이 펼쳐져 영상 벽이 됨 */
      if (p > 1.86 && p < 4.62) {
        const t = cl(p, 1.88, 2.26), R = this.face(RIGHT, K[0], K[1] - cs * .5, cs), full = [[0, 0], [w, 0], [w, h], [0, h]]; this.poly(mixP(R, full, t), grey(mix(40, 0, t)));
        const v = cl(p, 2.12, 2.4), z = cl(p, 2.55, 2.96), back = cl(p, 3.0, 3.34);
        if (v > 0) {
          /* 영상 열두 개 → 하나로 다가감 → 강의실 화면으로 물러남 */
          const cw = wide ? w * .27 : w * .46, ch = cw * 9 / 16, gp = cw * .045, foc = 11, sc = mix(1, Math.max(w / cw, h / ch) * 1.01, z), fx = cx, fy = cy, SX = Math.min(wide ? w * .5 : w * .86, h * .74), SY = SX * 9 / 16, sx = wide ? w * .69 : w * .5, sy = wide ? h * .36 : h * .24;
          if (back < .001) { for (let r = -2; r <= 1; r++) for (let c = -2; c <= 2; c++) { const n = r === 0 && c === 0 ? foc : [0, 5, 3, 2, 8, 1, 9, 7, 4, 6, 5, 8, 0, 9, 2, 7, 1, 3, 8, 5][(r + 2) * 5 + c + 2]; const dx = c * (cw + gp) + (r % 2 ? (cw + gp) * .5 : 0) + (r ? Math.sin(this.t * .25 + r) * cw * .06 : 0), x = mix(fx, w / 2, z) + dx * sc, y = mix(fy, h / 2, z) + r * (ch + gp) * sc, d = Math.abs(r) + Math.abs(c); const a = cl(v, d * .1, d * .1 + .5); if (a <= 0 || x + cw * sc / 2 < 0 || x - cw * sc / 2 > w || y + ch * sc / 2 < 0 || y - ch * sc / 2 > h) continue; g.globalAlpha = a * (n === foc && !r && !c ? 1 : 1 - z * .4); const k = sc * mix(.82, 1, a); this.tile(n, x - cw * k / 2, y - ch * k / 2, cw * k, ch * k); } g.globalAlpha = 1; }
          else {
            const o = cl(p, 3.86, 4.4), ly = cy + Math.sin(this.t * .8) * 6 * o, FR = this.face(RIGHT, cx, ly, big), FL = this.face(LEFT, cx, ly, big), W0 = Math.max(w, h * 16 / 9) * 1.01, W1 = SX, ww = mix(W0, W1, back), hh = ww * 9 / 16, x = mix(w / 2, sx, back), y = mix(h / 2, sy, back); 
            /* 강의 화면은 로고의 오른쪽 면으로 접힘 */
            if (o <= 0) this.tile(back < .5 ? foc : 1, x - ww / 2, y - hh / 2, ww, hh);
            else { g.save(); g.transform(mix(1, (FR[1][0] - FR[0][0]) / ww, o), mix(0, (FR[1][1] - FR[0][1]) / ww, o), mix(0, (FR[3][0] - FR[0][0]) / hh, o), mix(1, (FR[3][1] - FR[0][1]) / hh, o), mix(x - ww / 2, FR[0][0], o), mix(y - hh / 2, FR[0][1], o)); this.tile(1, 0, 0, ww, hh); const f = cl(p, 4.24, 4.56); if (f > 0) { g.globalAlpha = f; g.fillStyle = grey(116); g.fillRect(0, 0, ww, hh); g.globalAlpha = 1; } g.restore(); }
            /* 줄지어 앉은 수강생은 로고의 왼쪽 면으로 모임 */
            const rows = 5, cols = 11; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const e = cl(p, 3.22 + r * .05 + Math.abs(c - 5) * .012, 3.46 + r * .05 + Math.abs(c - 5) * .012); if (e <= 0) continue; const q = 1 + r * .16, m = cl(p, 3.86 + (4 - r) * .02 + c * .008, 4.3 + (4 - r) * .02 + c * .008), sq = cl(m, .4, 1), ax = (FL[1][0] - FL[0][0]) / cols, ay = (FL[1][1] - FL[0][1]) / cols, by = (FL[3][1] - FL[0][1]) / rows, x1 = mix(sx + (c - 5) * SX * .1 * q, FL[0][0] + ax * (c + .5), m), y1 = mix(sy + SY / 2 + SX * (.075 + r * .072 * q) + (1 - e) * 60, FL[0][1] + ay * (c + .5) + by * (r + .5), m), rr = SX * .019 * q * e * (1 - sq), tone = mix([235, 150, 200, 110, 175][(c * 3 + r * 2) % 5], 217, m);
              if (sq > 0) { const A = ax * sq / 2, D = ay * sq / 2, Y = by * sq / 2; this.poly([[x1 - A, y1 - D - Y], [x1 + A, y1 + D - Y], [x1 + A, y1 + D + Y], [x1 - A, y1 - D + Y]], grey(tone)); } if (rr < .3) continue; g.fillStyle = grey(tone); g.beginPath(); g.arc(x1, y1, rr, 0, 7); g.fill(); g.beginPath(); g.ellipse(x1, y1 + rr * 2.5, rr * 1.75, rr * 1.5, 0, Math.PI, 0); g.fill(); }
          }
        }
      }
      if (p > 2.12 && p < 3.3) { const G = g.createLinearGradient(0, 0, 0, 130), a = cl(p, 2.12, 2.4) * (1 - cl(p, 3.05, 3.3)); G.addColorStop(0, `rgba(0,0,0,${(.82 * a).toFixed(3)})`); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(0, 0, w, 130); }
      /* 4. 윗면이 내려와 덮이면 로고 완성 */
      if (p > 4) { const t = cl(p, 4.06, 4.5), y = cy + Math.sin(this.t * .8) * 6 * cl(p, 3.86, 4.4), f = cl(p, 4.42, 4.56); if (f > 0) { g.globalAlpha = f; this.poly(this.face(LEFT, cx, y, big), grey(217)); if (p >= 4.56) this.poly(this.face(RIGHT, cx, y, big), grey(116)); g.globalAlpha = 1; } this.poly(this.face(TOP, cx, y - h * .9 * (1 - t), big), grey(90)); }
    }
  }
  window.Intro = Intro;
})();
