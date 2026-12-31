/* 3D 복도: 스크롤한 만큼 안으로 걸어 들어갑니다. 스크롤 속도는 바꾸지 않습니다. */
(function () {
  'use strict';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  class Hall {
    constructor(el, view, txt) {
      this.el = el; this.view = view; this.items = [...el.querySelectorAll('.hall-track>li')]; this.floor = el.querySelector('.hall-floor'); this.btn = el.querySelector('.hall-flat'); this.cam = 0; this.mx = 0; this.tm = 0;
      const n = this.items.length; if (!n) { el.hidden = true; return; }
      el.style.setProperty('--n', n);
      this.lift = el.classList.contains('hall-w') ? 0 : 1;
      this.flat = REDUCED || innerHeight < 520; this.mode();
      this.btn.addEventListener('click', () => { const top = this.el.offsetTop; this.flat = !this.flat; this.mode(txt); this.view.scrollTop = top; this.kick(); });
      this.txt = txt; this.mode(txt);
      view.addEventListener('scroll', () => this.kick(), { passive: true }); addEventListener('resize', () => this.kick());
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) el.addEventListener('pointermove', e => { this.tm = e.clientX / innerWidth * 2 - 1; this.kick(); });
      this.kick();
    }
    mode(t) { this.el.classList.toggle('flat', this.flat); if (t) this.btn.textContent = this.flat ? t.deep : t.flat; if (this.flat) this.items.forEach(i => { i.style.cssText = ''; i.removeAttribute('data-near'); }); }
    kick() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; this.draw(); }); }
    play(on) { this.items.forEach((el, k) => { const v = el.querySelector('video'); if (!v) return; if (on(el, k)) { if (!v.src) v.src = v.dataset.src; if (REDUCED) v.controls = true; else if (v.paused) v.play().catch(() => {}); } else if (v.src && !v.paused) v.pause(); }); }
    /* 바닥 격자: 큰 면을 늘 다시 칠하지 않도록 선만 가볍게 그림 */
    ground(w, h, go) {
      const c = this.floor, g = c.getContext('2d'), k = Math.min(devicePixelRatio || 1, 1.5), P = 1100, hor = h * 0.44, drop = h * 0.42, cell = 240, near = 500, far = 5200;
      if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.lineWidth = 1; const dark = this.el.classList.contains('hall-w'), X = w / 2 - this.mx * 26;
      const y = z => hor + drop * P / z, G = g.createLinearGradient(0, y(far), 0, y(far) + h * 0.4); G.addColorStop(0, dark ? '#4c4c4c00' : '#a0a0a000'); G.addColorStop(1, dark ? '#4c4c4c' : '#a0a0a0'); g.strokeStyle = G; g.beginPath();
      for (let z = far - (go % cell); z > near; z -= cell) { const v = Math.round(y(z)) + 0.5; if (v < h) { g.moveTo(0, v); g.lineTo(w, v); } }
      for (let i = -26; i <= 26; i++) { const x = (i + 0.5) * cell; g.moveTo(X + x * P / far, y(far)); g.lineTo(X + x * P / near, y(near)); }
      g.stroke();
    }
    draw() {
      if (!this.el.offsetHeight) { this.play(() => false); return; }
      if (this.flat) { const h = this.view.clientHeight; this.play(el => { const r = el.getBoundingClientRect(); return r.top < h * 0.8 && r.bottom > h * 0.2; }); return; }
      const vh = this.view.clientHeight, vw = this.view.clientWidth, top = this.view.scrollTop - this.el.offsetTop, len = this.el.offsetHeight - vh, n = this.items.length;
      if (top < -vh || top > len + vh) { this.play(() => false); return; }
      /* 작품 앞에서는 잠시 머물고, 사이에서는 빠르게 이동 */
      const p = Math.min(1, Math.max(0, top / len)) * (n - 1), i = Math.floor(p), want = i + ease((p - i - 0.31) / 0.38);
      this.cam += (want - this.cam) * 0.22; this.mx += (this.tm - this.mx) * 0.08;
      const small = vw < 761, gap = small ? 900 : 1500, spread = small ? 0.3 : 0.46;
      this.items.forEach((el, k) => {
        const d = k - this.cam, s = k % 2 ? 1 : -1;
        if (d < -0.75 || d > 3.4) { el.style.visibility = 'hidden'; el.removeAttribute('data-near'); return; }
        const f = Math.max(0, d), o = d < 0 ? Math.max(0, 1 + d * 2.1) : Math.max(0, 1 - Math.max(0, d - 0.15) * 0.42);
        el.style.visibility = 'visible'; el.style.opacity = o.toFixed(3); el.style.zIndex = 100 - Math.round(d * 10);
        el.style.transform = `translate(-50%,-50%) translate3d(${(s * Math.min(f, 2.4) * vw * spread - this.mx * 26 + (d < 0 ? -s * d * vw * 0.5 : 0)).toFixed(1)}px,${(this.lift * -Math.min(f, 2) * 0.2 * vh).toFixed(1)}px,${(-d * gap * (d < 0 ? 0.62 : 1)).toFixed(1)}px) rotateY(${(-s * Math.min(f, 1) * 34 + this.mx * 4).toFixed(2)}deg)`;
        el.toggleAttribute('data-near', Math.abs(d) < 0.42);
      });
      this.play((el, k) => Math.abs(k - this.cam) < 0.5 && top > -vh * 0.6 && top < len + vh * 0.6);
      this.ground(vw, vh, this.cam * gap * 0.55);
      if (Math.abs(want - this.cam) > 0.0008 || Math.abs(this.tm - this.mx) > 0.004) this.kick();
    }
  }
  window.Hall = Hall;
})();
