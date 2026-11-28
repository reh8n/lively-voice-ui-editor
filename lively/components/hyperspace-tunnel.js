// Hyperspace tunnel: the element's images line the walls of an endless 3D tunnel and you fly down
// it. It cruises on its own; scrolling throttles you forward or back, and at speed the field of view
// punches wide, light streaks stretch past and the core flares, like a jump to hyperspace. The cursor
// steers the camera a little. Original code on three.js (loaded on demand from lively/vendor/ or its
// CDN): rings of photo panels round an octagon, recycled from behind the camera to the far end, with
// fog so new ones emerge from the dark. The element's own children stay in place underneath.
(() => {
  const SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const VENDOR = SRC ? new URL('../vendor/three.module.js', SRC).href : '';
  const loadThree = () => (globalThis.__lvThree ||= (VENDOR ? import(VENDOR) : Promise.reject()).catch(() => import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js')));

  Lively.component({
    name: 'hyperspace-tunnel',
    label: 'Hyperspace tunnel',
    category: 'scroll',
    vibe: ['bold', 'techy'],
    example: 'turn these images into a hyperspace tunnel',
    match: /\b(hyper ?space(?: tunnel| jump)?|warp (?:speed|drive|tunnel)|(?:image|photo|media|picture) tunnel|tunnel of (?:images|photos|media|pictures)|fly (?:down|through|into) a tunnel|star ?wars jump)\b/,
    target: 'self',
    vars: {
      '--lv-tunnel-cruise': ['<number>', '1'],
      '--lv-tunnel-auto': ['<number>', '0'],
    },
    css: `
      [data-lv-fx~="hyperspace-tunnel"] > [data-lv-fx-layer="hyperspace-tunnel"] {
        position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2; border-radius: inherit;
        background: #050509; opacity: var(--lv-fx-in);
      }
    `,
    setup(el, ctx) {
      if (typeof WebGLRenderingContext === 'undefined') return () => {};
      const imgs = [...el.querySelectorAll('img')];
      const prevPos = el.style.position;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const cv = document.createElement('canvas');
      cv.setAttribute('data-lv-fx-layer', 'hyperspace-tunnel');
      cv.setAttribute('aria-hidden', 'true');
      el.append(cv);
      let dead = false, stop = () => {};
      const num = (p, d) => { const v = parseFloat(getComputedStyle(el).getPropertyValue(p)); return Number.isFinite(v) ? v : d; };

      loadThree().then((THREE) => {
        if (dead) return;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
        renderer.setClearColor(0x050509, 1);
        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x07051a, 0.045);
        const cam = new THREE.PerspectiveCamera(72, 1, 0.05, 120);

        // Panels: one texture per image (or tinted blanks when the element has none)
        const loader = new THREE.TextureLoader().setCrossOrigin('anonymous');
        const mats = (imgs.length ? imgs : Array.from({ length: 8 })).map((img, i) => {
          const m = new THREE.MeshBasicMaterial({ color: img ? 0xffffff : new THREE.Color().setHSL(0.7 + i * 0.04, 0.6, 0.35), side: THREE.DoubleSide, transparent: true });
          if (img) loader.load(img.currentSrc || img.src, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.map = t; m.needsUpdate = true; });
          return m;
        });
        const SIDES = 8, R = 2.2, wid = 2 * R * Math.tan(Math.PI / SIDES) * 0.92, len = wid * 0.72, GAP = 0.16, STEP = len + GAP, RINGS = 22;
        const geo = new THREE.PlaneGeometry(wid, len).rotateX(-Math.PI / 2); // photo's top points down the tunnel
        const tunnel = new THREE.Group(); scene.add(tunnel);
        let next = 0;
        const rings = Array.from({ length: RINGS }, (_, r) => {
          const ring = new THREE.Group();
          for (let s = 0; s < SIDES; s++) {
            const arm = new THREE.Group(); arm.rotation.z = (s / SIDES) * Math.PI * 2 + Math.PI / SIDES;
            const m = new THREE.Mesh(geo, mats[next++ % mats.length]); m.position.y = -R * Math.cos(Math.PI / SIDES);
            arm.add(m); ring.add(arm);
          }
          ring.position.z = -r * STEP; tunnel.add(ring);
          return ring;
        });
        const reskin = (ring) => { for (const arm of ring.children) arm.children[0].material = mats[next++ % mats.length]; };
        // Edge rails of light between panel rows
        const railGeo = new THREE.BufferGeometry(), railPts = [];
        for (let s = 0; s < SIDES; s++) { const a = (s / SIDES) * Math.PI * 2, x = Math.sin(a) * R * 0.99, y = -Math.cos(a) * R * 0.99; railPts.push(x, y, 2, x, y, -RINGS * STEP); }
        railGeo.setAttribute('position', new THREE.Float32BufferAttribute(railPts, 3));
        const railMat = new THREE.LineBasicMaterial({ color: 0x8b6cff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, fog: true });
        scene.add(new THREE.LineSegments(railGeo, railMat));
        // Light streaks inside the tunnel
        const SN = 900, sPos = new Float32Array(SN * 6), seeds = Array.from({ length: SN }, () => ({ a: Math.random() * Math.PI * 2, r: R * (0.25 + Math.random() * 0.7), z: -Math.random() * RINGS * STEP }));
        const streakGeo = new THREE.BufferGeometry(); streakGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3).setUsage(THREE.DynamicDrawUsage));
        const streakMat = new THREE.LineBasicMaterial({ color: 0xcfd8ff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
        const streaks = new THREE.LineSegments(streakGeo, streakMat); streaks.frustumCulled = false; scene.add(streaks);
        // Core flare at the far end
        const fc = document.createElement('canvas'); fc.width = fc.height = 128;
        const fg = fc.getContext('2d'), grad = fg.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(0.2, 'rgba(200,185,255,.8)'); grad.addColorStop(0.5, 'rgba(139,108,255,.25)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
        fg.fillStyle = grad; fg.fillRect(0, 0, 128, 128);
        const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(fc), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
        flare.position.z = -30; cam.add(flare); scene.add(cam);

        let box = el.parentElement;
        while (box && box !== document.body && box !== document.documentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) break;
          box = box.parentElement;
        }
        const win = !box || box === document.body || box === document.documentElement;
        const pos = () => (win ? scrollY : box.scrollTop);
        let raf = 0, last = 0, visible = true, lastY = pos(), vel = 0, speed = 0, travel = 0, t = 0, n = 0, aimX = 0, aimY = 0, lx = 0, ly = 0;
        let cfg = { cruise: 1, auto: 0, str: 1, color: '#8b6cff' };
        const readCfg = () => { cfg = { cruise: num('--lv-tunnel-cruise', 1), auto: num('--lv-tunnel-auto', 0), str: Math.min(2, num('--lv-fx-strength', 1)), color: getComputedStyle(el).getPropertyValue('--lv-fx-color').trim() || '#8b6cff' }; railMat.color.set(cfg.color); };
        const fit = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); };
        const tick = (now) => {
          raf = 0;
          if (!visible || document.hidden) return;
          const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; t += dt;
          if (n++ % 30 === 0) readCfg();
          const y = pos(); vel += ((y - lastY) / Math.max(dt, 0.001) - vel) * Math.min(1, dt * 6); lastY = y;
          // Demo bursts: a jump to lightspeed every few seconds
          const burst = cfg.auto > 0 ? Math.max(0, Math.sin(((t % 6) / 6) * Math.PI * 2 - 1.2)) ** 3 * 55 : 0;
          const want = (ctx.reduced ? 0 : 3.2 * cfg.cruise) + (vel / 40) * cfg.str + burst * cfg.str;
          speed += (want - speed) * Math.min(1, dt * 3);
          const warp = Math.min(1, Math.max(0, (Math.abs(speed) - 6) / 40));
          travel += speed * dt;
          // Recycle rings that passed the camera (or fell too far behind when reversing)
          for (const ring of rings) {
            ring.position.z += speed * dt;
            ring.scale.z = 1 + warp * (STEP / len - 1); // panels stretch to close the gaps (more would overlap and z-fight)
            if (ring.position.z > STEP) { ring.position.z -= RINGS * STEP; reskin(ring); }
            else if (ring.position.z < -RINGS * STEP + STEP) { ring.position.z += RINGS * STEP; reskin(ring); }
          }
          const sl = 0.04 + Math.abs(speed) * 0.035 + warp * 2.5;
          for (let i = 0; i < SN; i++) {
            const s = seeds[i]; s.z += speed * dt * 1.6;
            if (s.z > 1) s.z -= RINGS * STEP; else if (s.z < -RINGS * STEP) s.z += RINGS * STEP;
            const x = Math.cos(s.a) * s.r, yy = Math.sin(s.a) * s.r, j = i * 6;
            sPos[j] = x; sPos[j + 1] = yy; sPos[j + 2] = s.z; sPos[j + 3] = x; sPos[j + 4] = yy; sPos[j + 5] = s.z - sl * Math.sign(speed || 1);
          }
          streakGeo.attributes.position.needsUpdate = true;
          streakMat.opacity = 0.2 + warp * 0.8; streakMat.color.set(cfg.color).lerp(new THREE.Color(1, 1, 1), 0.6 - warp * 0.3);
          lx += (aimX - lx) * Math.min(1, dt * 2.5); ly += (aimY - ly) * Math.min(1, dt * 2.5);
          cam.position.set(lx * R * 0.35, ly * R * 0.3, 0);
          cam.rotation.set(ly * 0.12, -lx * 0.16, Math.sin(t * 0.3) * 0.08 + travel * 0.004);
          cam.fov = 72 + warp * 38; cam.updateProjectionMatrix();
          scene.fog.density = 0.045 * (1 - warp * 0.5);
          flare.scale.setScalar(5 + warp * 26 + Math.sin(t * 2) * 0.4);
          renderer.render(scene, cam);
          raf = requestAnimationFrame(tick);
        };
        const wake = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = pos(); raf = requestAnimationFrame(tick); } };
        const onMove = (e) => { const r = el.getBoundingClientRect(); aimX = ((e.clientX - r.left) / r.width) * 2 - 1; aimY = -(((e.clientY - r.top) / r.height) * 2 - 1); };
        const onLeave = () => { aimX = aimY = 0; };
        fit();
        const ro = new ResizeObserver(fit); ro.observe(el);
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } });
        io.observe(el);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        document.addEventListener('visibilitychange', wake);
        readCfg(); wake();
        stop = () => {
          cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          document.removeEventListener('visibilitychange', wake);
          scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
          for (const m of mats) { m.map?.dispose(); m.dispose(); }
          renderer.dispose();
        };
      }).catch(() => {});
      return () => {
        dead = true; stop(); cv.remove();
        el.style.position = prevPos;
        if (!el.getAttribute('style')) el.removeAttribute('style');
      };
    },
    demo: `<div style="height:420px;overflow-y:auto;border-radius:14px;background:#050509">
      <div style="height:2400px">
        <div data-demo-target style="--lv-tunnel-auto:1;position:sticky;top:0;height:420px;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:6px;box-sizing:border-box">
          ${['fjord', 'aurora', 'canyon', 'jellyfish', 'castle', 'waves', 'fox', 'storm', 'waterfall', 'coffee', 'valley', 'lion'].map((n) => `<img src="/lively/components/media/${n}.jpg" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:6px">`).join('')}
        </div>
      </div>
    </div>`,
    source: 'reel: "Hyperspace tunnel" (described in chat, no capture)',
    credits: [{ name: 'three.js', url: 'https://github.com/mrdoob/three.js', license: 'MIT', use: 'WebGL renderer (loaded as a library, not copied)' }],
  });
})();
