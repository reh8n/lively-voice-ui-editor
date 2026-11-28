// Particle disintegration: a 3D model (a scanned head) made of 40,000 glowing particles turns slowly
// in the element; the cursor blows a tunnel through it along the line of sight and the particles
// spring back and re-form; a click detonates the whole thing. Put it on (or around) an image and the
// photo itself becomes the particles instead. Original code. Rendering: three.js points with a small
// custom shader (soft sprites, rim light from each particle's surface normal, a heat glow on the ones
// in flight). Simulation: a damped spring per particle on the CPU, pushed away from the cursor ray.
// three.js loads on demand from lively/vendor/ (or its CDN when the file is used elsewhere).
(() => {
  const SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const VENDOR = SRC ? new URL('../vendor/three.module.js', SRC).href : '';
  const loadThree = () => (globalThis.__lvThree ||= (VENDOR ? import(VENDOR) : Promise.reject()).catch(() => import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js')));
  let headData = null;
  const loadHead = () => (headData ||= (SRC ? fetch(new URL('media/head.points', SRC)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())) : Promise.reject()).then((b) => {
    const n = Math.min(40000, new DataView(b).getUint32(0, true)), all = new DataView(b).getUint32(0, true);
    const p = new Int16Array(b, 4, all * 3), q = new Int8Array(b, 4 + all * 6, all * 3);
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) { pos[i] = p[i] / 32767; nor[i] = q[i] / 127; }
    return { pos, nor, n };
  }).catch(() => { // no model file reachable: a torus knot of particles instead
    const n = 30000, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2 * 3, a = Math.random() * Math.PI * 2, k = (u) => [Math.cos(2 * u) * (0.55 + 0.22 * Math.cos(3 * u)), Math.sin(2 * u) * (0.55 + 0.22 * Math.cos(3 * u)), 0.22 * Math.sin(3 * u)];
      const c = k(t), d = k(t + 0.001), T = d.map((v, j) => v - c[j]), L = Math.hypot(...T), U = [-T[1] / L, T[0] / L, 0], V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]].map((v) => v / L);
      for (let j = 0; j < 3; j++) { nor[i * 3 + j] = U[j] * Math.cos(a) + V[j] * Math.sin(a); pos[i * 3 + j] = c[j] + nor[i * 3 + j] * 0.12; }
    }
    return { pos, nor, n };
  }));

  const VERT = `
    attribute vec3 aNormal; attribute vec3 aColor; attribute float aHeat;
    uniform float uSize, uScale, uImage; varying vec3 vColor; varying float vHeat, vRim, vLit;
    void main() {
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mv;
      vec3 n = normalize(normalMatrix * aNormal);
      vRim = uImage > 0.5 ? 0.0 : pow(1.0 - abs(dot(n, normalize(-mv.xyz))), 1.6);
      vLit = max(dot(n, normalize(vec3(-0.55, 0.6, 0.65))), 0.0); // key light from the upper left
      vColor = aColor; vHeat = aHeat;
      gl_PointSize = uSize * uScale * (1.0 + aHeat * (uImage > 0.5 ? 0.35 : 0.8)) / -mv.z;
    }`;
  const FRAG = `
    uniform vec3 uColor; uniform float uImage, uAlpha; varying vec3 vColor; varying float vHeat, vRim, vLit;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      if (uImage > 0.5) {
        if (vHeat < 0.04) { gl_FragColor = vec4(vColor, uAlpha); return; } // at rest: a solid pixel of the photo
        float a = smoothstep(0.5, 0.15, d);
        gl_FragColor = vec4(vColor * (1.0 + vHeat * 0.7), a * uAlpha);
        return;
      }
      float a = smoothstep(0.5, 0.0, d);
      vec3 base = uColor * (0.18 + 0.95 * vLit) + vec3(0.6, 0.9, 1.0) * vRim * 0.8 + vec3(1.0, 0.95, 0.9) * pow(vLit, 8.0) * 0.5;
      vec3 c = mix(base, vec3(1.0, 0.55, 0.85) * 1.8, clamp(vHeat * 1.4, 0.0, 1.0));
      gl_FragColor = vec4(c * a * uAlpha, a * uAlpha);
    }`;

  Lively.component({
    name: 'particle-disintegrate',
    label: 'Particle disintegration',
    category: 'cursor',
    vibe: ['techy', 'bold', 'premium'],
    example: 'make the image break into particles when I hover',
    match: /\b(particle (?:disintegrat\w*|scatter\w*|dissolve\w*|image|photo|head|model|sculpture)|disintegrat\w*|(?:break|burst|explode|shatter|dissolve|crumble)s? (?:it |the \w+ |this |into )?(?:in)?to particles|(?:image|photo|picture|head|model) (?:made (?:of|out of)|from) particles|particles? (?:scatter|fly) (?:apart|away)|thanos (?:snap|effect))\b/,
    target: 'self',
    vars: {
      '--lv-pd-radius': ['<number>', '1'],
      '--lv-pd-spin': ['<number>', '1'],
      '--lv-pd-auto': ['<number>', '0'],
    },
    css: `
      [data-lv-fx~="particle-disintegrate"] > [data-lv-fx-layer="particle-disintegrate"] { position: absolute; pointer-events: none; z-index: 1; opacity: var(--lv-fx-in); }
      [data-lv-fx~="particle-disintegrate"] > [data-lv-fx-layer="particle-disintegrate"][data-idle] { opacity: 0; }
    `,
    setup(el, ctx) {
      if (ctx.reduced || typeof WebGLRenderingContext === 'undefined') return () => {};
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      const host = el.tagName === 'IMG' ? el.parentElement : el;
      if (!host) return () => {};
      const mode = img ? 'image' : 'model';
      const prevPos = host.style.position, prevImg = img ? img.getAttribute('style') : null;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      const cv = document.createElement('canvas');
      cv.setAttribute('data-lv-fx-layer', 'particle-disintegrate');
      cv.setAttribute('aria-hidden', 'true');
      if (mode === 'image') cv.setAttribute('data-idle', '');
      host.append(cv);
      let dead = false, stop = () => {};
      const num = (p, d) => { const v = parseFloat(getComputedStyle(el).getPropertyValue(p)); return Number.isFinite(v) ? v : d; };

      loadThree().then(async (THREE) => {
        const data = mode === 'model' ? await loadHead() : null;
        if (dead) return;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, premultipliedAlpha: true });
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
        const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 5000);
        const geo = new THREE.BufferGeometry(), uni = { uSize: { value: 1 }, uScale: { value: 1 }, uImage: { value: mode === 'image' ? 1 : 0 }, uAlpha: { value: 1 }, uColor: { value: new THREE.Color('#8b6cff') } };
        const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: uni, transparent: true, depthWrite: false, blending: mode === 'model' ? THREE.AdditiveBlending : THREE.NormalBlending });
        const pts = new THREE.Points(geo, mat);
        pts.frustumCulled = false;
        scene.add(pts);
        let N = 0, home, pos, vel, nor, heat, jit, W = 1, H = 1, pad = 0, unit = 1;
        const attrs = (h, nm, col) => {
          N = h.length / 3; home = h; pos = new Float32Array(h); vel = new Float32Array(h.length); nor = nm; heat = new Float32Array(N);
          jit = new Float32Array(h.length); for (let i = 0; i < jit.length; i += 3) { const a = Math.random() * 6.283, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z); jit[i] = r * Math.cos(a); jit[i + 1] = r * Math.sin(a); jit[i + 2] = z; }
          geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
          geo.setAttribute('aNormal', new THREE.BufferAttribute(nm, 3));
          geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
          geo.setAttribute('aHeat', new THREE.BufferAttribute(heat, 1).setUsage(THREE.DynamicDrawUsage));
        };
        const fit = () => {
          const hr = host.getBoundingClientRect();
          if (mode === 'image') {
            const ir = img.getBoundingClientRect();
            W = Math.round(ir.width); H = Math.round(ir.height); pad = Math.round(Math.min(120, Math.max(W, H) * 0.25));
            Object.assign(cv.style, { left: `${ir.left - hr.left - host.clientLeft - pad}px`, top: `${ir.top - hr.top - host.clientTop - pad}px`, width: `${W + pad * 2}px`, height: `${H + pad * 2}px` });
            renderer.setSize(W + pad * 2, H + pad * 2, false);
            cam.aspect = (W + pad * 2) / (H + pad * 2);
            cam.position.set(0, 0, (H / 2 + pad) / Math.tan((16 * Math.PI) / 180)); // 1 world unit = 1 CSS px at z = 0
          } else {
            W = host.clientWidth; H = host.clientHeight;
            Object.assign(cv.style, { left: '0px', top: '0px', width: `${W}px`, height: `${H}px` });
            renderer.setSize(W, H, false);
            cam.aspect = W / H;
            cam.position.set(0, 0, 3.9 / Math.min(1, cam.aspect * 1.1));
          }
          cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
          uni.uScale.value = renderer.getPixelRatio() * (mode === 'image' ? cam.position.z : H / 260);
        };
        const buildImage = () => {
          if (!img.complete || !img.naturalWidth) return false;
          fit();
          const cell = Math.max(1.5, Math.sqrt((W * H) / 40000)), cols = Math.floor(W / cell), rows = Math.floor(H / cell);
          const off = document.createElement('canvas'); off.width = cols; off.height = rows;
          const o = off.getContext('2d', { willReadFrequently: true });
          if (getComputedStyle(img).objectFit === 'cover') { const s = Math.max(cols / img.naturalWidth, rows / img.naturalHeight); o.drawImage(img, (cols - img.naturalWidth * s) / 2, (rows - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s); } else o.drawImage(img, 0, 0, cols, rows);
          let px; try { px = o.getImageData(0, 0, cols, rows).data; } catch { return false; } // cross-origin photo without CORS
          const h = [], c = [];
          for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const i = (y * cols + x) * 4; if (px[i + 3] < 20) continue;
            h.push((x + 0.5) * (W / cols) - W / 2, H / 2 - (y + 0.5) * (H / rows), 0); c.push(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
          }
          attrs(new Float32Array(h), new Float32Array(h.length), new Float32Array(c));
          uni.uSize.value = (W / cols) * 1.08; unit = Math.max(W, H);
          return true;
        };
        if (mode === 'model') {
          fit(); attrs(data.pos, data.nor, new Float32Array(data.n * 3));
          uni.uSize.value = 5.2; unit = 2;
          pts.rotation.set(0.12, -0.5, 0);
        } else if (!buildImage()) { img.addEventListener('load', () => { buildImage(); wake(); }, { once: true }); }

        // Cursor ray in the model's own space
        const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), inv = new THREE.Matrix4(), rays = [], prevAim = { x: NaN, y: NaN };
        const ptr = { in: false, x: 0, y: 0, vx: 0, vy: 0, t: 0 };
        let blast = 0, auto = 0, raf = 0, last = 0, visible = true, calm = 0, spin = 0, tiltX = 0, tiltY = 0, n = 0, cfg = { r: 1, spin: 1, auto: 0, str: 1 };
        const readCfg = () => { cfg = { r: num('--lv-pd-radius', 1), spin: num('--lv-pd-spin', 1), auto: num('--lv-pd-auto', 0), str: Math.min(2, num('--lv-fx-strength', 1)) }; uni.uColor.value.set(getComputedStyle(el).getPropertyValue('--lv-fx-color').trim() || '#8b6cff'); };
        const step = (dt) => {
          let aim = false;
          if (ptr.in || cfg.auto > 0) {
            let x = ptr.x, y = ptr.y;
            if (!ptr.in) { auto += dt; const ph = (auto + 4) % 7; aim = ph < 1.4; const t = ph / 1.4; x = -1.1 + t * 2.2; y = 0.55 - t * 0.9; }
            else aim = true;
            // Sweep the whole path since last frame (up to 5 rays) so fast moves cut a clean trail
            if (aim) {
              inv.copy(pts.matrixWorld).invert();
              const px0 = Number.isNaN(prevAim.x) ? x : prevAim.x, py0 = Number.isNaN(prevAim.y) ? y : prevAim.y;
              const steps = Math.min(5, 1 + Math.floor(Math.hypot(x - px0, y - py0) / 0.04));
              for (let s = 1; s <= steps; s++) {
                ndc.set(px0 + ((x - px0) * s) / steps, py0 + ((y - py0) * s) / steps); ray.setFromCamera(ndc, cam);
                const o = ray.ray.origin.clone().applyMatrix4(inv), d = ray.ray.direction.clone().transformDirection(inv);
                if (mode === 'image') d.negate(); // photo particles fly out at the viewer, not into the screen
                rays.push(o, d);
              }
              prevAim.x = x; prevAim.y = y;
            }
          }
          if (!aim) prevAim.x = prevAim.y = NaN;
          const AL = mode === 'image' ? 0.2 : 0.6, JT = mode === 'image' ? 1.1 : 0.5;
          const R = (mode === 'image' ? unit * 0.11 : 0.2) * cfg.r * cfg.str, R2 = R * R, F = (mode === 'image' ? unit * 9 : 16) * cfg.str;
          const k = mode === 'image' ? 26 : 34, damp = Math.exp(-dt * (mode === 'image' ? 5 : 4)), sd = unit * 0.01;
          let energy = 0;
          for (let i = 0, j = 0; i < N; i++, j += 3) {
            let px = pos[j], py = pos[j + 1], pz = pos[j + 2];
            for (let r = 0; r < rays.length; r += 2) {
              const o = rays[r], d = rays[r + 1];
              const vx = px - o.x, vy = py - o.y, vz = pz - o.z, t = vx * d.x + vy * d.y + vz * d.z;
              const qx = vx - d.x * t, qy = vy - d.y * t, qz = vz - d.z * t, q2 = qx * qx + qy * qy + qz * qz;
              if (q2 < R2) {
                const q = Math.sqrt(q2) || 1e-4, f = (1 - q / R) ** 2 * F * dt * (0.4 + (((i * 2246822519) >>> 0) % 1000) / 830);
                // Outward from the ray, a bit along it (blown through), and a little swirl
                vel[j] += (qx / q + jit[j] * JT) * f + d.x * f * AL + (d.y * qz - d.z * qy) / q * f * 0.4;
                vel[j + 1] += (qy / q + jit[j + 1] * JT) * f + d.y * f * AL + (d.z * qx - d.x * qz) / q * f * 0.4;
                vel[j + 2] += (qz / q + jit[j + 2] * JT * 0.3) * f + d.z * f * AL + (d.x * qy - d.y * qx) / q * f * 0.4;
              }
            }
            if (blast > 0) {
              const s = blast * (0.5 + ((i * 7919) % 100) / 100);
              if (mode === 'image') { const h1 = ((i * 2654435761) >>> 0) / 4294967296 - 0.5; vel[j] += (px / unit + h1 * 0.3) * s * unit * 1.3; vel[j + 1] += (py / unit - h1 * 0.2) * s * unit * 1.3; vel[j + 2] += s * unit * (0.1 + ((i * 31) % 7) / 25); }
              else {
                const L = Math.hypot(px, py, pz) || 1, h1 = ((i * 2654435761) >>> 0) / 4294967296 - 0.5, h2 = ((i * 40503 + 7) % 1000) / 1000 - 0.5;
                vel[j] += (nor[j] * 0.6 + px / L + h1) * s * 3.2; vel[j + 1] += (nor[j + 1] * 0.6 + py / L + h2) * s * 3.2; vel[j + 2] += (nor[j + 2] * 0.6 + pz / L + h1 * h2 * 4) * s * 3.2;
              }
            }
            const hx = home[j] - px, hy = home[j + 1] - py, hz = home[j + 2] - pz;
            vel[j] = (vel[j] + hx * k * dt) * damp; vel[j + 1] = (vel[j + 1] + hy * k * dt) * damp; vel[j + 2] = (vel[j + 2] + hz * k * dt) * damp;
            pos[j] = px + vel[j] * dt; pos[j + 1] = py + vel[j + 1] * dt; pos[j + 2] = pz + vel[j + 2] * dt;
            const off = Math.abs(hx) + Math.abs(hy) + Math.abs(hz);
            heat[i] = Math.min(1, off / (sd * 12)); energy += off;
          }
          blast = 0; rays.length = 0;
          geo.attributes.position.needsUpdate = true; geo.attributes.aHeat.needsUpdate = true;
          return { busy: energy / Math.max(1, N) > sd * 0.05, aim };
        };
        const tick = (now) => {
          raf = 0;
          if (!visible || document.hidden || !N) return;
          const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016); last = now;
          if (n++ % 30 === 0) readCfg();
          if (mode === 'model') {
            spin += dt * 0.25 * cfg.spin;
            tiltY += ((ptr.in ? ptr.x * 0.35 : 0) - tiltY) * Math.min(1, dt * 3); tiltX += ((ptr.in ? -ptr.y * 0.2 : 0) - tiltX) * Math.min(1, dt * 3);
            pts.rotation.set(0.1 + tiltX, -0.6 + Math.sin(spin) * 0.9 + tiltY, 0);
            pts.updateMatrixWorld();
          }
          const { busy, aim } = step(dt);
          let show = false;
          if (mode === 'image') {
            calm = busy || aim ? 0 : calm + dt;
            show = calm < 0.3;
            cv.toggleAttribute('data-idle', !show);
            img.style.opacity = show ? '0' : '';
            if (!show) { pos.set(home); vel.fill(0); heat.fill(0); geo.attributes.position.needsUpdate = true; }
          }
          renderer.render(scene, cam);
          // The image version sleeps once the photo has re-formed and nothing is pushing it
          if (mode === 'model' || show || ptr.in || cfg.auto > 0) raf = requestAnimationFrame(tick);
        };
        const wake = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
        const onMove = (e) => {
          const r = cv.getBoundingClientRect(), now = performance.now();
          const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -(((e.clientY - r.top) / r.height) * 2 - 1);
          Object.assign(ptr, { in: true, x, y, t: now }); wake();
        };
        const onLeave = () => { ptr.in = false; };
        const onDown = () => { blast = 1; calm = 0; wake(); };
        const ro = new ResizeObserver(() => { if (mode === 'image') { if (buildImage()) wake(); } else fit(); });
        ro.observe(host);
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } });
        io.observe(host);
        host.addEventListener('pointermove', onMove);
        host.addEventListener('pointerleave', onLeave);
        host.addEventListener('pointerdown', onDown);
        document.addEventListener('visibilitychange', wake);
        readCfg(); wake();
        stop = () => {
          cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
          host.removeEventListener('pointermove', onMove);
          host.removeEventListener('pointerleave', onLeave);
          host.removeEventListener('pointerdown', onDown);
          document.removeEventListener('visibilitychange', wake);
          geo.dispose(); mat.dispose(); renderer.dispose();
        };
      }).catch(() => {});
      return () => {
        dead = true; stop(); cv.remove();
        if (img) { if (prevImg == null) img.removeAttribute('style'); else img.setAttribute('style', prevImg); }
        host.style.position = prevPos;
        if (!host.getAttribute('style')) host.removeAttribute('style');
      };
    },
    demo: `<div data-demo-target style="--lv-pd-auto:1;position:relative;height:420px;border-radius:16px;background:radial-gradient(70% 70% at 50% 45%,#1b1433,#060609 75%);overflow:hidden">
      <span style="position:absolute;left:18px;bottom:14px;font:12px/1.4 ui-monospace,monospace;color:#6f6a8f;letter-spacing:.04em">MOVE THROUGH IT · CLICK TO DETONATE</span>
    </div>`,
    source: 'reel: "Particle disintegration" (described in chat, no capture)',
    credits: [
      { name: 'three.js', url: 'https://github.com/mrdoob/three.js', license: 'MIT', use: 'WebGL renderer (loaded as a library, not copied)' },
      { name: 'Lee Perry-Smith head scan (Infinite Realities)', url: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf/LeePerrySmith', license: 'CC BY 3.0', use: 'the 3D model, resampled into a point cloud (media/head.points)' },
    ],
  });
})();
