/* 첫 화면의 3D 블록 벽. 외부 라이브러리 없이 WebGL2로 그립니다.
   두 벽(유통·콘텐츠)이 모서리에서 만나고, 포인터가 지나간 블록이 튀어나오며 색이 드러납니다. */
(function () {
  'use strict';
  const FOV = 28 * Math.PI / 180, TAN = Math.tan(FOV / 2), ANG = 0.6, H = 3;
  const VS = `#version 300 es
  in vec3 aP; in vec3 aN; in vec2 iC; in float iH;
  uniform mat4 uM; uniform vec3 uU, uV, uN; uniform vec2 uD; uniform float uS;
  out vec2 vT; out vec3 vN; out float vH, vZ;
  void main(){
    float z = mix(-0.3, iH, aP.z); vec2 q = iC + aP.xy * uS * 0.985;
    gl_Position = uM * vec4(uU*q.x + uV*q.y + uN*z, 1.0);
    vT = vec2(q.x / uD.x, q.y / uD.y + 0.5); vN = aN; vH = iH; vZ = z;
  }`;
  const FS = `#version 300 es
  precision highp float; in vec2 vT; in vec3 vN; in float vH, vZ; out vec4 o;
  uniform sampler2D uA, uB; uniform vec4 uCA, uCB; uniform vec3 uX, uY; uniform float uTone; uniform vec3 uL;
  void main(){
    vec2 st = vec2(dot(uX, vec3(vT, 1.0)), dot(uY, vec3(vT, 1.0))) - 0.5;
    if (vN.z > 0.5) {
      vec3 a = texture(uA, uCA.xy + st * uCA.zw).rgb, b = texture(uB, uCB.xy + st * uCB.zw).rgb;
      o = vec4(mix(a, b, smoothstep(0.03, 0.26, vH)), 1.0);
    } else {
      float d = clamp((vZ + 0.3) / (max(vH, 0.0) + 0.3), 0.0, 1.0), l = 0.5 + 0.5 * dot(vN, uL);
      float c = uTone > 0.5 ? mix(0.42, 0.98, d) * mix(0.72, 1.0, l) : mix(0.0, 0.26, d * d) * mix(0.35, 1.0, l);
      o = vec4(vec3(c), 1.0);
    }
  }`;
  const CUBE = (() => {
    const v = [], f = (n, q) => [0, 1, 2, 0, 2, 3].forEach(i => v.push(...q[i], ...n)), a = -0.5, b = 0.5;
    f([0, 0, 1], [[a, a, 1], [b, a, 1], [b, b, 1], [a, b, 1]]);
    f([1, 0, 0], [[b, a, 1], [b, a, 0], [b, b, 0], [b, b, 1]]); f([-1, 0, 0], [[a, a, 0], [a, a, 1], [a, b, 1], [a, b, 0]]);
    f([0, 1, 0], [[a, b, 1], [b, b, 1], [b, b, 0], [a, b, 0]]); f([0, -1, 0], [[a, a, 0], [b, a, 0], [b, a, 1], [a, a, 1]]);
    return new Float32Array(v);
  })();
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  class Field {
    constructor(cv, walls, still) {
      this.cv = cv; this.still = still; this.px = this.py = this.tx = this.ty = 0; this.on = false; this.hot = 0; this.t0 = 0; this.nextWave = 1.9; this.wave = -1;
      const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!gl) throw new Error('no webgl2');
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(p); this.u = {}; ['uM', 'uU', 'uV', 'uN', 'uD', 'uS', 'uA', 'uB', 'uCA', 'uCB', 'uX', 'uY', 'uTone', 'uL'].forEach(n => { this.u[n] = gl.getUniformLocation(p, n); });
      gl.uniform1i(this.u.uA, 0); gl.uniform1i(this.u.uB, 1); gl.enable(gl.DEPTH_TEST);
      this.cube = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.cube); gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW);
      this.walls = walls.map(w => ({ ...w, vao: gl.createVertexArray(), bc: gl.createBuffer(), bh: gl.createBuffer(), a: this.tex(w.top), b: this.tex(w.under) }));
      this.ready = Promise.all(this.walls.flatMap(w => [w.a.done, w.b.done])).then(() => { this.loaded = true; this.t0 = 0; this.kick(); });
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; cv.dispatchEvent(new Event('fielddead')); });
      new ResizeObserver(() => this.resize()).observe(cv); this.resize();
      document.addEventListener('visibilitychange', () => this.kick());
    }
    tex(src) {
      const gl = this.gl, t = { id: gl.createTexture(), r: 1 };
      gl.bindTexture(gl.TEXTURE_2D, t.id); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
      t.done = new Promise((ok, no) => { const i = new Image(); i.onload = () => { try { gl.bindTexture(gl.TEXTURE_2D, t.id); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); t.r = i.naturalWidth / i.naturalHeight; ok(); } catch (e) { no(e); } }; i.onerror = no; i.src = src; });
      return t;
    }
    /* 화면 크기에 맞춰 벽의 폭과 블록 수를 정함 */
    resize() {
      const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
      const gl = this.gl, dpr = Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.75); this.w = w; this.h = h; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
      const tall = this.tall = w < 761, F = h / 2 / TAN, ca = Math.cos(ANG), sa = Math.sin(ANG);
      const top = 58 + w * 0.225 + 78, bot = h - 174; /* 휴대폰: 글자 사이 빈 곳에 맞춤 */
      this.cy = tall ? (top + bot) / 2 / h : 0.555; this.cv.parentElement.style.setProperty('--edge', this.cy * 100 + '%');
      const across = tall ? w * 0.84 : h * 0.515, reach = tall ? Math.max(60, (bot - top) / 2) : w * 0.445, n = tall ? 10 : 13;
      this.D = H * F / across; const s = this.s = H / n, W0 = reach * this.D / (F * ca - reach * sa), m = Math.max(6, Math.min(34, Math.round(W0 / s))), W = m * s;
      this.W = W;
      this.walls.forEach((k, i) => {
        const g = i ? 1 : -1;
        if (tall) { k.U = [0, -g * ca, -sa]; k.V = [1, 0, 0]; k.N = [0, -g * sa, ca]; k.X = [0, 1, 0]; k.Y = i ? [1, 0, 0] : [-1, 0, 1]; }
        else { k.U = [g * ca, 0, -sa]; k.V = [0, 1, 0]; k.N = [g * sa, 0, ca]; k.X = i ? [1, 0, 0] : [-1, 0, 1]; k.Y = [0, -1, 1]; }
        const c = new Float32Array(m * n * 2), old = k.h; k.n = m * n; k.c = c;
        for (let a = 0, q = 0; a < m; a++) for (let b = 0; b < n; b++) { c[q++] = (a + 0.5) * s; c[q++] = (b + 0.5) * s - H / 2; }
        if (!old || old.length !== k.n) { k.h = new Float32Array(k.n); k.v = new Float32Array(k.n); k.g = new Float32Array(k.n); if (!this.done && !this.still) for (let j = 0; j < k.n; j++) k.h[j] = 0.5 + Math.random() * 2.4; }
        gl.bindVertexArray(k.vao); const at = (nme, sz, st, of, dv) => { const l = gl.getAttribLocation(this.p, nme); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, st, of); gl.vertexAttribDivisor(l, dv); };
        gl.bindBuffer(gl.ARRAY_BUFFER, this.cube); at('aP', 3, 24, 0, 0); at('aN', 3, 24, 12, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, k.bc); gl.bufferData(gl.ARRAY_BUFFER, c, gl.STATIC_DRAW); at('iC', 2, 0, 0, 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, k.bh); gl.bufferData(gl.ARRAY_BUFFER, k.h, gl.DYNAMIC_DRAW); at('iH', 1, 0, 0, 1);
      });
      this.kick(); if (this.still) this.frame(0);
    }
    crop(t, f) { const r = this.tall ? H / this.W : this.W / H, kx = Math.min(1, r / t.r), ky = Math.min(1, t.r / r), c = (v, k) => Math.min(1 - k / 2, Math.max(k / 2, v)); return [c(f[0], kx), c(f[1], ky), kx, ky]; }
    /* 카메라: 시점 이동 대신 물체를 살짝 돌림 */
    basis() { const y = this.px * 0.2, x = this.py * 0.11, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x); return [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]]; }
    rot(R, v) { return [dot(R[0], v), dot(R[1], v), dot(R[2], v)]; }
    /* 화면 좌표 -> 벽 위의 위치 */
    hit(x, y) {
      const R = this.R || this.basis(), F = this.h / 2 / TAN, d = [(x - this.w / 2) / F, -(y - this.h * this.cy) / F, -1]; let best = null;
      this.walls.forEach((k, i) => { const N = this.rot(R, k.N), U = this.rot(R, k.U), V = this.rot(R, k.V), o = [0, 0, this.D], t = -dot(N, o) / dot(N, d); if (t <= 0) return; const p = add(o, mul(d, t)), u = dot(p, U), v = dot(p, V); if (u > -0.05 && u < this.W + 0.3 && Math.abs(v) < H / 2 + 0.3 && (!best || t < best.t)) best = { i, u, v, t }; });
      return best;
    }
    point(x, y) {
      this.tx = x / this.w * 2 - 1; this.ty = y / this.h * 2 - 1; const a = this.last, b = this.hit(x, y); this.hot = performance.now(); this.used = true;
      if (b) { const from = a && a.i === b.i ? a : b, du = b.u - from.u, dv = b.v - from.v, L = du * du + dv * dv, k = this.walls[b.i], r = 0.2; for (let j = 0; j < k.n; j++) { const cu = k.c[j * 2], cv = k.c[j * 2 + 1], q = L ? Math.max(0, Math.min(1, ((cu - from.u) * du + (cv - from.v) * dv) / L)) : 0, e = (cu - from.u - du * q) ** 2 + (cv - from.v - dv * q) ** 2, g = 0.82 * Math.exp(-e / r); if (g > k.g[j]) k.g[j] = g; } }
      this.last = b; this.kick();
    }
    leave() { this.last = null; this.tx = this.ty = 0; this.kick(); }
    burst(i) { const k = this.walls[i]; if (k && !this.still) { for (let j = 0; j < k.n; j++) k.g[j] = 0.5 + Math.random() * 1.1; this.kick(); } }
    run(v) { this.on = v; this.prev = 0; this.kick(); }
    kick() { if (!this.raf && this.on && this.loaded && !this.dead && !document.hidden) this.raf = requestAnimationFrame(t => { this.raf = 0; this.frame(t); }); }
    frame(now) {
      if (!this.w || !this.loaded) return;
      const dt = Math.min(0.033, this.prev ? (now - this.prev) / 1000 : 0.016); this.prev = now; this.t0 += dt; let live = false;
      if (!this.still) {
        this.px += (this.tx - this.px) * 0.07; this.py += (this.ty - this.py) * 0.07;
        /* 아무도 만지지 않을 때만 한 줄기 물결이 지나감 */
        if (this.wave < 0 && this.t0 > this.nextWave && now - this.hot > 4000) this.wave = 0;
        const reach = 2 * this.W + 1.5; if (this.wave >= 0) { this.wave += dt * reach / 2.6; if (this.wave > reach) { this.wave = -1; this.nextWave = this.t0 + (this.used ? 12 : 6); } }
        const st = Math.exp(-dt * 2.6);
        this.walls.forEach((k, i) => {
          for (let j = 0; j < k.n; j++) {
            const u = k.c[j * 2]; let g = k.g[j]; k.g[j] = g < 0.004 ? 0 : g * st;
            if (this.wave >= 0) { const x = (i ? this.W + u : this.W - u) + k.c[j * 2 + 1] * 0.45 + 0.6, e = x - this.wave, a = 0.42 * Math.exp(-e * e / 0.09); if (a > g) g = a; }
            if (!this.done && this.t0 < 0.15 + u * 0.16) { live = true; continue; }
            k.v[j] = (k.v[j] + (g - k.h[j]) * 95 * dt) * Math.exp(-dt * 11.5); k.h[j] += k.v[j] * dt;
            if (Math.abs(k.v[j]) > 0.002 || Math.abs(g - k.h[j]) > 0.002) live = true;
          }
        });
        if (this.t0 > 2.2) this.done = true;
      }
      this.draw();
      if (!this.still && (live || this.wave >= 0 || Math.abs(this.tx - this.px) + Math.abs(this.ty - this.py) > 0.002)) this.kick();
      else if (!this.still && this.on) { clearTimeout(this.wake); this.wake = setTimeout(() => { this.prev = 0; this.t0 = Math.max(this.t0, this.nextWave); this.kick(); }, Math.max(500, (this.nextWave - this.t0) * 1000)); }
    }
    draw() {
      const gl = this.gl, u = this.u, R = this.R = this.basis(), f = 1 / TAN, asp = this.w / this.h, n = 0.5, z = 60, A = (z + n) / (n - z), B = 2 * z * n / (n - z), off = 1 - 2 * this.cy, D = this.D;
      /* 투영 x (물체 회전 + 뒤로 D만큼 이동) */
      const r = R, M = new Float32Array(16); for (let c = 0; c < 3; c++) { M[c * 4] = f / asp * r[0][c]; M[c * 4 + 1] = f * r[1][c] - off * r[2][c]; M[c * 4 + 2] = A * r[2][c]; M[c * 4 + 3] = -r[2][c]; } M[13] = off * D; M[14] = -A * D + B; M[15] = D;
      gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(u.uM, false, M); gl.uniform2f(u.uD, this.W, H); gl.uniform1f(u.uS, this.s);
      this.walls.forEach((k, i) => {
        gl.bindVertexArray(k.vao); gl.bindBuffer(gl.ARRAY_BUFFER, k.bh); gl.bufferSubData(gl.ARRAY_BUFFER, 0, k.h);
        gl.uniform3fv(u.uU, k.U); gl.uniform3fv(u.uV, k.V); gl.uniform3fv(u.uN, k.N); gl.uniform3fv(u.uX, k.X); gl.uniform3fv(u.uY, k.Y); gl.uniform1f(u.uTone, i ? 0 : 1);
        const L = [-0.35, 0.8, 0.5]; gl.uniform3f(u.uL, dot(L, k.U), dot(L, k.V), dot(L, k.N));
        gl.uniform4fv(u.uCA, this.crop(k.a, k.fa)); gl.uniform4fv(u.uCB, this.crop(k.b, k.fb));
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, k.a.id); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, k.b.id);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, CUBE.length / 6, k.n);
      });
    }
  }
  window.Field = Field;
})();
