/* 촬영 원본 → 와이어프레임 → 최종 화면. 세 화면을 쌓은 영상 하나를 써서 늘 같은 순간을 비교합니다. */
(function () {
  'use strict';
  class Wipe {
    constructor(box, cv, input, still) {
      this.box = box; this.cv = cv; this.g = cv.getContext('2d'); this.still = still; this.p = this.to = still ? .22 : 0; this.auto = !still; this.t = 0; this.fade = 1; this.input = input;
      const at = e => { const r = cv.getBoundingClientRect(); this.to = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); this.hold(); input.value = Math.round(this.to * 100); this.kick(); };
      /* 누르고 끌 때만 비교선이 움직임. 커서가 지나가는 것만으로는 완성본이 가려지지 않음 */
      let drag = false; cv.addEventListener('pointerdown', e => { drag = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} at(e); }); cv.addEventListener('pointermove', e => { if (drag) at(e); }); ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { drag = false; }));
      input.addEventListener('input', () => { this.to = input.value / 100; this.hold(); this.kick(); });
      new ResizeObserver(() => { this.size(); this.kick(true); }).observe(cv);
      this.io = new IntersectionObserver(e => { this.vis = e[0].isIntersecting; this.play(); }); this.io.observe(cv);
    }
    /* 손을 떼면 잠시 뒤 완성본으로 돌아감 */
    hold() { this.auto = false; clearTimeout(this.idle); if (!this.still) this.idle = setTimeout(() => { this.auto = true; this.t = 0; }, 3500); }
    size() { const d = Math.min(devicePixelRatio || 1, 1.5), w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w) return; this.w = w; this.h = h; this.d = d; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d); }
    set(src, from) {
      const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; if (from) v.addEventListener('loadedmetadata', () => { v.currentTime = from; }, { once: true }); const im = new Image(); im.onload = () => this.kick(true); im.src = src.replace('.mp4', '.jpg'); v.src = src;
      if (this.v) this.v.pause(); this.v = v; this.im = im; this.fade = this.still ? 1 : 0; if (!this.still) { this.auto = true; this.t = 0; clearTimeout(this.idle); } v.addEventListener('loadeddata', () => this.kick(true)); this.play();
    }
    play() { if (this.v) { if (this.vis && !this.still) this.v.play().catch(() => {}); else this.v.pause(); } this.kick(true); }
    kick() { if (!this.raf && this.w) this.raf = requestAnimationFrame(t => { this.raf = 0; this.draw(t); }); }
    draw(now) {
      const dt = Math.min(.05, this.last ? (now - this.last) / 1000 : .016); this.last = now; const g = this.g, w = this.w, h = this.h, s = this.v && this.v.readyState >= 2 ? this.v : this.im && this.im.complete && this.im.naturalWidth ? this.im : null;
      if (this.auto) { this.t += dt; /* 완성본을 먼저 보여 준 뒤 원본을 잠깐 열어 비교 */ const c = this.t % 13, q = c < 5.5 ? 0 : c < 8.2 ? (c - 5.5) / 2.7 : c < 9 ? 1 : c < 11.7 ? (11.7 - c) / 2.7 : 0; this.to = .52 * q * q * (3 - 2 * q); this.input.value = Math.round(this.to * 100); }
      this.p += (this.to - this.p) * Math.min(1, dt * 8); this.fade = Math.min(1, this.fade + dt * 2.2);
      if (s) {
        const sw = s.videoWidth || s.naturalWidth, sh = (s.videoHeight || s.naturalHeight) / 3, k = Math.max(w / sw, h / sh), cw = w / k, ch = h / k, sx = (sw - cw) / 2, sy = (sh - ch) * .5, band = Math.min(w * .24, 340), x = this.p * (w + band) - band / 2, a = x - band / 2, b = x + band / 2;
        g.setTransform(this.d, 0, 0, this.d, 0, 0); g.globalAlpha = 1;
        const put = (i, x0, x1) => { x0 = Math.max(0, x0); x1 = Math.min(w, x1); if (x1 - x0 < .5) return; g.drawImage(s, sx + x0 / k, sh * i + sy + .5, (x1 - x0) / k, ch - 1, x0, 0, x1 - x0, h); };
        put(0, 0, a); put(1, a, b); put(2, b, w);
        g.fillStyle = '#fff'; if (a > 0 && a < w) g.fillRect(a - 1, 0, 2, h); if (b > 0 && b < w) g.fillRect(b - .5, 0, 1, h);
        if (this.fade < 1) { g.fillStyle = 'rgba(0,0,0,' + (1 - this.fade) + ')'; g.fillRect(0, 0, w, h); }
        this.box.style.setProperty('--a', Math.max(0, Math.min(1, a / 220)).toFixed(2)); this.box.style.setProperty('--b', Math.max(0, Math.min(1, (w - b) / 220)).toFixed(2));
      }
      if (this.vis && (!this.still || Math.abs(this.to - this.p) > .001)) this.kick();
    }
  }
  window.Wipe = Wipe;
})();
