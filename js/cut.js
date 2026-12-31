/* 자르기 효과: 위 그림을 포인터로 그으면 조각으로 갈라지고, 틈으로 아래 그림이 보입니다. */
(function () {
  'use strict';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = 14;

  function load(src, onready) {
    if (/\.mp4$/.test(src)) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('playsinline', '');
      const poster = new Image();
      poster.onload = onready; poster.src = src.replace(/\.mp4$/, '.jpg');
      v._poster = poster; v._src = src;
      v.addEventListener('loadeddata', onready);
      return v;
    }
    const i = new Image(); i.onload = onready; i.decoding = 'async'; i.src = src; return i;
  }

  const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a / 2); };

  function split(poly, ax, ay, nx, ny) {
    const A = [], B = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const dp = (p[0] - ax) * nx + (p[1] - ay) * ny, dq = (q[0] - ax) * nx + (q[1] - ay) * ny;
      (dp >= 0 ? A : B).push(p);
      if ((dp >= 0) !== (dq >= 0)) {
        const t = dp / (dp - dq), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        A.push(m); B.push(m);
      }
    }
    return [A, B];
  }

  class Cut {
    constructor(cv) {
      this.cv = cv; this.ctx = cv.getContext('2d');
      const d = cv.dataset, f = s => (s || '0.5 0.5').split(' ').map(Number);
      this.tf = f(d.topFocus); this.uf = f(d.underFocus);
      this.hold = +(d.hold || 2600);
      this.dirty = true; this.visible = false; this.peel = 0; this.peelT = 0;
      this.trail = null; this.last = 0; this.pieces = [];
      const r = () => { this.dirty = true; this.kick(); };
      this.top = load(d.top, r); this.under = load(d.under, r);
      this.demo = d.demo ? +d.demo : (d.demoView ? 600 : 0); this.demoed = false;
      new ResizeObserver(() => this.resize()).observe(cv);
      new IntersectionObserver(es => { this.visible = es[es.length - 1].isIntersecting; this.onVisible(); }, { threshold: 0.15 }).observe(cv);
      this.bind(); this.resize();
    }
    setUnder(src) { if (this.under.pause) this.under.pause(); this.under = load(src, () => { this.dirty = true; this.kick(); }); this.onVisible(); }
    get videos() { return [this.top, this.under].filter(m => m.play); }
    onVisible() {
      this.videos.forEach(v => {
        if (this.visible && !REDUCED) { if (!v.src) { v.src = v._src; } v.play().catch(() => {}); } else v.pause();
      });
      if (this.visible) {
        this.kick();
        if (this.demo && !this.demoed) {
          this.demoed = true;
          setTimeout(() => { if (this.visible && !this.touched) { const { w, h } = this; this.cut(w * 0.02, h * 0.74, w * 0.98, h * 0.3); } }, this.demo);
        }
      }
    }
    resize() {
      const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, w > 1000 ? 1.5 : 2);
      this.w = w; this.h = h; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr); this.dpr = dpr;
      this.reset(); this.dirty = true; this.kick();
    }
    reset() { const { w, h } = this; this.pieces = [{ p: [[0, 0], [w, 0], [w, h], [0, h]], x: 0, y: 0, r: 0, l: 0, tx: 0, ty: 0, tr: 0, tl: 0, vx: 0, vy: 0, vr: 0 }]; }
    bind() {
      const cv = this.cv; let s = null;
      const end = () => { s = null; this.trail = null; this.dirty = true; this.kick(); };
      cv.addEventListener('pointerleave', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') end(); });
      cv.addEventListener('pointermove', e => {
        const x = e.offsetX, y = e.offsetY, t = e.timeStamp;
        if (!s || t - s.t > 700) { s = { x, y, t, lx: x, ly: y, lt: t }; return; }
        if (t - s.lt > 120) { s = { x, y, t }; }
        s.lx = x; s.ly = y; s.lt = t;
        const d = Math.hypot(x - s.x, y - s.y), need = Math.min(this.w, this.h) * 0.3;
        this.trail = d > 12 ? [s.x, s.y, x, y] : null; this.dirty = true; this.kick();
        if (d > need && d / Math.max(1, t - s.t) > 0.35 && t - this.last > 260) {
          this.touched = true; this.cut(s.x, s.y, x, y); s = { x, y, t }; this.trail = null;
        }
      });
    }
    cut(x1, y1, x2, y2) {
      if (!this.w || this.peelT) return;
      const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
      const gap = Math.min(this.w, this.h) * 0.045 + 6, min = this.w * this.h * 0.012, out = [];
      for (const k of this.pieces) {
        const [A, B] = split(k.p, x1 - k.x, y1 - k.y, nx, ny);
        if (this.pieces.length + out.length < MAX * 2 && A.length > 2 && B.length > 2 && area(A) > min && area(B) > min) {
          [[A, 1], [B, -1]].forEach(([p, s]) => out.push({ ...k, p, tx: k.tx + nx * gap * s, ty: k.ty + ny * gap * s, tr: k.tr + s * (0.012 + Math.random() * 0.02), tl: 1 }));
        } else {
          let cx = 0, cy = 0; k.p.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= k.p.length; cy /= k.p.length;
          const s = (cx + k.x - x1) * nx + (cy + k.y - y1) * ny >= 0 ? 1 : -1;
          out.push({ ...k, tx: k.tx + nx * gap * s * 0.6, ty: k.ty + ny * gap * s * 0.6 });
        }
      }
      this.pieces = out; this.last = performance.now(); this.healing = false;
      if (REDUCED) out.forEach(k => { k.x = k.tx; k.y = k.ty; k.r = k.tr; k.l = 1; });
      this.kick();
    }
    setPeel(on) { this.peelT = on ? 1 : 0; if (REDUCED) this.peel = this.peelT; this.kick(); }
    kick() { if (!this.raf) this.raf = requestAnimationFrame(t => this.frame(t)); }
    step(now) {
      let moving = false;
      if (this.pieces.length > 1 && !this.healing && now - this.last > this.hold) { this.healing = true; this.pieces.forEach(k => { k.tx = k.ty = k.tr = k.tl = 0; }); }
      for (const k of this.pieces) {
        const st = this.healing ? 0.055 : 0.11, dm = this.healing ? 0.72 : 0.7;
        k.vx = (k.vx + (k.tx - k.x) * st) * dm; k.vy = (k.vy + (k.ty - k.y) * st) * dm; k.vr = (k.vr + (k.tr - k.r) * st) * dm;
        k.x += k.vx; k.y += k.vy; k.r += k.vr; k.l += (k.tl - k.l) * 0.12;
        if (Math.abs(k.tx - k.x) + Math.abs(k.ty - k.y) > 0.25 || Math.abs(k.vx) + Math.abs(k.vy) > 0.05 || Math.abs(k.tl - k.l) > 0.01) moving = true;
      }
      if (this.healing && !moving) { this.reset(); this.healing = false; }
      const dp = this.peelT - this.peel; this.peel += dp * 0.09; if (Math.abs(dp) > 0.002) moving = true; else this.peel = this.peelT;
      return moving || this.pieces.length > 1;
    }
    media(m) { if (m.play) { if (m.readyState >= 2 && m.videoWidth) return [m, m.videoWidth, m.videoHeight]; m = m._poster; } return m.complete && m.naturalWidth ? [m, m.naturalWidth, m.naturalHeight] : null; }
    cover(m, f, z) {
      const s = this.media(m); if (!s) return;
      const { w, h, ctx } = this, k = Math.max(w / s[1], h / s[2]) * (z || 1), W = s[1] * k, H = s[2] * k;
      ctx.drawImage(s[0], Math.min(0, Math.max(w - W, w / 2 - W * f[0])), Math.min(0, Math.max(h - H, h / 2 - H * f[1])), W, H);
    }
    frame(now) {
      this.raf = 0; if (!this.w) return;
      const vids = this.visible && !REDUCED && this.videos.length, moving = this.step(now);
      if (vids && this.top.play && this.under.play && this.top.readyState > 2 && this.under.readyState > 2 && !this.under.seeking && Math.abs(this.top.currentTime - this.under.currentTime) > 0.12) this.under.currentTime = this.top.currentTime;
      const { ctx, w, h, dpr } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      this.cover(this.under, this.uf);
      if (this.peel < 0.995) for (const k of this.pieces) {
        const l = k.l; let cx = 0, cy = 0; k.p.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= k.p.length; cy /= k.p.length;
        ctx.save();
        ctx.translate(cx + k.x - this.peel * w * 1.08, cy + k.y); ctx.rotate(k.r); ctx.scale(1 + l * 0.018, 1 + l * 0.018); ctx.translate(-cx, -cy);
        ctx.beginPath(); k.p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath();
        if (l > 0.02 || this.peel > 0.01) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = (10 + 22 * l) * dpr; ctx.shadowOffsetY = 10 * l * dpr; ctx.fillStyle = '#777'; ctx.fill(); ctx.restore(); }
        ctx.save(); ctx.clip(); this.cover(this.top, this.tf); ctx.restore();
        if (l > 0.02) { ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * l) + ')'; ctx.stroke(); }
        ctx.restore();
      }
      if (this.trail) { const t = this.trail; ctx.beginPath(); ctx.moveTo(t[0], t[1]); ctx.lineTo(t[2], t[3]); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      if (this.visible && (moving || vids || this.trail)) this.kick();
    }
  }
  window.Cuts = new Map();
  window.initCuts = () => document.querySelectorAll('canvas[data-cut]').forEach(c => { if (!Cuts.has(c) && c.offsetParent !== null) Cuts.set(c, new Cut(c)); });
})();
