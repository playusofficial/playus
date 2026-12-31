/* 미니어처 세트 뷰어. 외부 라이브러리 없이 WebGL2로 그립니다.
   세트마다 부품이 팝업북처럼 일어서고, 세트 안 화면에는 포트폴리오 영상이 재생됩니다. */
(function () {
  'use strict';
  const MINI = window.MINI = { sets: {}, atlas: null, base: '' };
  const VS = `#version 300 es
  precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec2 aT; layout(location=2) in float aG;
  uniform mat4 uV, uM; uniform float uK[34]; uniform vec4 uP[34]; out vec2 vT; flat out float vG;
  void main(){
    int g = int(aG + .5); vec3 p = aP * 4.0; vT = aT; vG = aG;
    if (g > 0) { float k = uK[g]; vec4 q = uP[g]; vec3 d = p - q.xyz;
      if (q.w > 1.5) p = q.xyz + d + vec3(0., 0., (1. - k) * 1.7);
      else if (q.w > .5) { float a = (1. - k) * 1.5708, c = cos(a), s = sin(a); p = q.xyz + vec3(d.x, d.y * c - d.z * s, d.z * c + d.y * s); }
      else p = q.xyz + d * vec3(mix(.55, 1., k), mix(.55, 1., k), k);
      if (k < .004) p = vec3(0., 0., -9.); }
    gl_Position = uV * uM * vec4(p, 1.);
  }`;
  const FS = `#version 300 es
  precision mediump float; in vec2 vT; flat in float vG; out vec4 o; uniform sampler2D uT; uniform float uA, uL;
  void main(){ vec3 c = texture(uT, vT).rgb; o = vec4(c * uL, 1.) * uA; }`;
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  const dec = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
  const loads = {};
  const script = src => loads[src] || (loads[src] = new Promise((ok, no) => { const c = document.createElement('script'); c.src = src; c.onload = ok; c.onerror = no; document.head.append(c); }));
  MINI.load = n => script(MINI.base + 'assets/mini/' + n + '.js?v=12');
  const COLS = 3, ROWS = 4;

  /* 모든 화면이 함께 쓰는 포트폴리오 영상 한 개 */
  let vid = null, users = 0;
  function reel(on) {
    if (!vid) { vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.preload = 'auto'; vid.src = MINI.base + 'assets/video/reel.mp4?v=9'; }
    users += on ? 1 : -1; if (users > 0) vid.play().catch(() => {}); else vid.pause();
  }

  class Mini {
    /* o: {sets:[{name,x,y,z}], cam:{pitch,yaw,dist,tx,ty,tz,fov}, arc, still, bg} */
    constructor(cv, o) {
      this.cv = cv; this.o = o; this.still = o.still; this.items = []; this.mx = this.my = this.tx = this.ty = 0; this.cam = { ...o.cam }; this.goal = { ...o.cam }; this.on = false; this.t = 0; this.spin = 0; this.focus = -1;
      const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
      this.u = {}; ['uV', 'uM', 'uK', 'uP', 'uA', 'uL', 'uT'].forEach(n => { this.u[n] = gl.getUniformLocation(p, n); }); gl.enable(gl.DEPTH_TEST); gl.uniform1i(this.u.uT, 0);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; cv.dispatchEvent(new Event('minidead')); });
      new ResizeObserver(() => { this.size(); this.kick(); }).observe(cv); this.size(); document.addEventListener('visibilitychange', () => this.kick());
    }
    tex(img) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }
    img(src) { return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }
    shrink(i) { const m = this.o.maxTex; if (!m || i.width <= m) return i; const c = document.createElement('canvas'); c.width = c.height = m; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, m, m); return c; }
    quads(list) { /* list: [{q:[4점], tile, g}] */
      const gl = this.gl, P = [], T = [], G = []; list.forEach(s => { const c = s.tile % COLS, r = Math.floor(s.tile / COLS), e = .003, x0 = c / COLS + e, x1 = (c + 1) / COLS - e, y0 = r / ROWS + e, y1 = (r + 1) / ROWS - e, len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), cut = Math.max(0, (1 - len(s.q[0], s.q[1]) / len(s.q[1], s.q[2]) / (16 / 9)) / 2) * (x1 - x0), uv = [[x0 + cut, y1], [x1 - cut, y1], [x1 - cut, y0], [x0 + cut, y0]]; [0, 1, 2, 0, 2, 3].forEach(i => { P.push(...s.q[i].map(v => v / 4)); T.push(...uv[i]); G.push(s.g || 0); }); });
      const v = gl.createVertexArray(); gl.bindVertexArray(v); [[P, 3], [T, 2], [G, 1]].forEach(([a, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); return { v, n: P.length / 3 };
    }
    async add(it) {
      await MINI.load(it.name); const d = MINI.sets[it.name], gl = this.gl, im = await this.shrink(await this.img(d.tex)), s = { ...it, x: it.x || 0, y: it.y || 0, z: it.z || 0, piv: d.piv, n: d.n, big: d.big, lift: 0, k: new Float32Array(34), at: d.piv.map(p => (p[3] === 'd' ? .75 : 0) + (1.7 - p[1]) * .16 + Math.abs(p[0]) * .1 + (p[3] === 'h' ? 0 : .28)), run: null, a: it.a == null ? 1 : it.a, amp: new Float32Array(34).fill(1), want: new Float32Array(34).fill(1) };
      s.P = new Float32Array(34 * 4); d.piv.forEach((p, i) => s.P.set([p[0], p[1], p[2], { s: 0, h: 1, d: 2 }[p[3]]], (i + 1) * 4)); s.k[0] = 1; if (this.still) s.k.fill(1);
      s.tex = this.tex(im); s.vao = gl.createVertexArray(); gl.bindVertexArray(s.vao); const buf = (a, i, n, t, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, 0, 0); };
      buf(dec(d.p, Int16Array), 0, 3, gl.SHORT, true); buf(dec(d.u, Uint16Array), 1, 2, gl.UNSIGNED_SHORT, true); buf(dec(d.g, Uint8Array), 2, 1, gl.UNSIGNED_BYTE, false);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, dec(d.i, d.big ? Uint32Array : Uint16Array), gl.STATIC_DRAW); gl.bindVertexArray(null);
      s.scr = this.quads(d.scr); this.items.push(s); return s;
    }
    async open() {
      await script(MINI.base + 'assets/mini/atlas.js?v=9'); const im = await this.img(MINI.atlas), gl = this.gl;
      this.atlas = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.atlas); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]));
      if (this.o.arc) { const a = this.o.arc, L = []; for (let i = 0; i < a.n; i++) { const t0 = (i + a.gap) / a.n * Math.PI * 2, t1 = (i + 1 - a.gap) / a.n * Math.PI * 2, m = 5; for (let j = 0; j < m; j++) L.push({ i, j, m, t0: t0 + (t1 - t0) * j / m, t1: t0 + (t1 - t0) * (j + 1) / m }); } this.arc = this.bent(L, a); }
      if (this.o.floor) this.ground(this.o.floor); await Promise.all(this.o.sets.map(s => this.add(s))); this.items.sort((a, b) => this.o.sets.findIndex(s => s.name === a.name) - this.o.sets.findIndex(s => s.name === b.name)); this.ok = true; if (this.still) this.draw(); this.kick();
    }
    /* 맵 바닥: 흰 면(유통)과 검은 면(콘텐츠), 방마다 바닥선. list: [{x0,y0,x1,y1,c(0~1)}] */
    ground(list) {
      const gl = this.gl, mk = (a, z) => [[a.x0, a.y0, z], [a.x1, a.y0, z], [a.x1, a.y1, z], [a.x0, a.y1, z]]; const t = this.white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); this.floor = list.map((a, i) => ({ ...this.quads([{ q: mk(a, a.z || -.205), tile: 0 }]), c: a.c, i }));
    }
    project(x, y, z) { const m = this.VP; if (!m) return null; const W = m[3] * x + m[7] * y + m[11] * z + m[15]; if (W <= 0) return null; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / W + 1) / 2 * this.w, (1 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / W) / 2 * this.h, W]; }
    /* 둥글게 감싼 화면들 */
    bent(L, a) {
      const gl = this.gl, P = [], T = [], G = [], O = a.order; L.forEach(s => { const tl = O[s.i % O.length], c = tl % COLS, r = Math.floor(tl / COLS), e = .003, X = u => (c + e * COLS + u * (1 - 2 * e * COLS)) / COLS, y0 = r / ROWS + e, y1 = (r + 1) / ROWS - e, pt = (t, z) => [Math.sin(t) * a.r / 4, Math.cos(t) * a.r / 4, z / 4], q = [pt(s.t0, 0), pt(s.t1, 0), pt(s.t1, a.h), pt(s.t0, a.h)], uv = [[X(s.j / s.m), y1], [X((s.j + 1) / s.m), y1], [X((s.j + 1) / s.m), y0], [X(s.j / s.m), y0]]; [0, 1, 2, 0, 2, 3].forEach(i => { P.push(...q[i]); T.push(...uv[i]); G.push(0); }); });
      const v = gl.createVertexArray(); gl.bindVertexArray(v); [[P, 3], [T, 2], [G, 1]].forEach(([d, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); return { v, n: P.length / 3 };
    }
    pop(i, v) { const s = this.items[i]; if (!s) return; if (v === false) { s.run = null; s.k.fill(0); s.k[0] = 1; } else if (!s.run) s.run = performance.now(); this.kick(); }
    size() { const d = Math.min(devicePixelRatio || 1, 1.75), w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.w = w; this.h = h; const W = Math.round(w * d), H = Math.round(h * d); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; } if (this.o.layout) this.o.layout(this, w, h); if (this.still && this.ok) this.draw(); }
    point(x, y) { this.tx = x; this.ty = y; this.kick(); }
    run(v) { if (v === this.on) return; this.on = v; reel(v); this.prev = 0; this.kick(); }
    kick() { if (!this.raf && this.on && this.ok && !this.dead && !document.hidden) this.raf = requestAnimationFrame(t => { this.raf = 0; this.step(t); }); }
    step(now) {
      const dt = Math.min(.05, this.prev ? (now - this.prev) / 1000 : .016); this.prev = now; this.t += dt; const e = 1 - Math.exp(-dt * 4.5);
      if (!this.still) {
        this.mx += (this.tx - this.mx) * e; this.my += (this.ty - this.my) * e; for (const k in this.goal) this.cam[k] += (this.goal[k] - this.cam[k]) * e;
        this.items.forEach((s, j) => { if (s.run) { const t = (now - s.run) / 1000; for (let i = 0; i < s.at.length; i++) { const u = Math.min(1, Math.max(0, (t - s.at[i]) / .72)), b = 1.35, q = u - 1; s.amp[i + 1] += (s.want[i + 1] - s.amp[i + 1]) * e; s.k[i + 1] = u <= 0 ? 0 : (1 + (b + 1) * q * q * q + b * q * q) * s.amp[i + 1]; } } s.a += ((s.ta == null ? s.a : s.ta) - s.a) * e; const g = this.focus === j ? .16 : 0; s.lift += (g - s.lift) * e; });
        if (this.arc) this.spin += dt * (this.o.arc.speed || .02);
      }
      this.draw(); if (this.o.after) this.o.after(this, dt); if (!this.still) this.kick();
    }
    draw() {
      const gl = this.gl, c = this.cam, f = 1 / Math.tan(c.fov * Math.PI / 360), a = this.w / this.h, n = .5, F = this.o.far || 80, q = this.o.par || 1, yaw = c.yaw + this.mx * .16 * q, pit = c.pitch - this.my * .07 * q, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      /* 세계: x 오른쪽, y 뒤, z 위. 보는 점(tx,ty,tz) 주위를 돎 */
      const X = [cy, sy, 0], Y = [-sy * sp, cy * sp, cp], Z = [sy * cp, -cy * cp, sp], T = [c.tx, c.ty, c.tz], d = v => v[0] * T[0] + v[1] * T[1] + v[2] * T[2];
      const V = new Float32Array([X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, -d(X), -d(Y), -d(Z) - c.dist, 1]), Pj = new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, -(c.ox || 0), -(c.oy || 0), (F + n) / (n - F), -1, 0, 0, 2 * F * n / (n - F), 0]), VP = this.VP = mul(Pj, V), M = (x, y, z, r) => new Float32Array([Math.cos(r), Math.sin(r), 0, 0, -Math.sin(r), Math.cos(r), 0, 0, 0, 0, 1, 0, x, y, z, 1]);
      gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(this.u.uV, false, VP); gl.uniform1f(this.u.uA, 1); gl.uniform1f(this.u.uL, 1); gl.activeTexture(gl.TEXTURE0);
      if (vid && vid.readyState >= 2 && vid.currentTime !== this.vt && !this.noVid) { gl.bindTexture(gl.TEXTURE_2D, this.atlas); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid); this.vt = vid.currentTime; } catch (_) { this.noVid = true; } }
      if (this.floor) { gl.uniform1fv(this.u.uK, ONE); gl.uniformMatrix4fv(this.u.uM, false, M(0, 0, 0, 0)); gl.bindTexture(gl.TEXTURE_2D, this.white); this.floor.forEach(f => { gl.uniform1f(this.u.uL, f.c); gl.bindVertexArray(f.v); gl.drawArrays(gl.TRIANGLES, 0, 6); }); gl.uniform1f(this.u.uL, 1); }
      if (this.arc) { const o = this.o.arc; gl.bindTexture(gl.TEXTURE_2D, this.atlas); gl.uniform1fv(this.u.uK, ONE); const m = M(o.x || 0, o.y, o.z, this.spin), k = o.s || 1; for (let i = 0; i < 11; i++) if (i % 4 < 3) m[i] *= k; gl.uniformMatrix4fv(this.u.uM, false, m); gl.bindVertexArray(this.arc.v); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, 0, this.arc.n); gl.disable(gl.CULL_FACE); }
      this.items.forEach(s => { if (s.hide || s.a < .02) return; gl.uniform1f(this.u.uA, s.a); gl.uniform1fv(this.u.uK, s.k); gl.uniform4fv(this.u.uP, s.P); gl.uniformMatrix4fv(this.u.uM, false, M(s.x, s.y, s.z + s.lift, s.r || 0)); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.bindVertexArray(s.vao); gl.drawElements(gl.TRIANGLES, s.n, s.big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); gl.bindTexture(gl.TEXTURE_2D, this.atlas); gl.bindVertexArray(s.scr.v); gl.drawArrays(gl.TRIANGLES, 0, s.scr.n); }); gl.uniform1f(this.u.uA, 1);
    }
  }
  const ONE = new Float32Array(34).fill(1);
  window.Mini = Mini;
})();
