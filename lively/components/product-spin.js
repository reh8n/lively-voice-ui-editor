// 3D product flip: the element's images become the labels of a real-looking 3D drinks can. It turns
// on its own, scrolling spins it, and you can grab it and fling it round. Every half turn the next
// label rolls into view: the swap is painted on the half of the can facing away from you, so you
// never see it happen. Original code on three.js (loaded on demand from lively/vendor/ or its CDN):
// a lathe-modelled can (rolled lip, necked top, domed base) in brushed aluminium with a glossy
// printed body, lit by a room environment map, plus a soft contact shadow. Labels are drawn on a
// canvas from each photo and its alt text.
(() => {
  const SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const VENDOR = SRC ? new URL('../vendor/', SRC).href : '';
  const CDN = 'https://cdn.jsdelivr.net/npm/three@0.187.0/';
  const loadThree = () => (globalThis.__lvThree ||= (VENDOR ? import(VENDOR + 'three.module.js') : Promise.reject()).catch(() => import(CDN + 'build/three.module.js')));
  const loadRoom = () => (VENDOR ? import(VENDOR + 'RoomEnvironment.js') : Promise.reject()).catch(() => import(CDN + 'examples/jsm/environments/RoomEnvironment.js'));

  Lively.component({
    name: 'product-spin',
    label: '3D product flip',
    category: 'scroll',
    vibe: ['premium', 'bold', 'playful'],
    example: 'turn this into a 3d can that spins as I scroll',
    match: /\b(3[- ]?d (?:product|can|bottle) (?:flip|spin|turn)\w*|(?:product|can|bottle) (?:flip|spin|turn)s? (?:as|when|while|on) (?:i |you )?scroll\w*|(?:spinning|rotating) (?:3[- ]?d )?(?:can|soda can|product)|(?:turn|make) (?:it|this|the \w+) (?:into )?a (?:3[- ]?d )?(?:soda )?can|swap(?:s|ping)? (?:the )?labels? (?:mid|half)[- ]?(?:turn|way|spin))\b/,
    target: 'self',
    vars: {
      '--lv-can-turn': ['<number>', '1'],
      '--lv-can-idle': ['<number>', '1'],
    },
    css: `
      [data-lv-fx~="product-spin"] > :not([data-lv-fx-layer]) { visibility: hidden; }
      [data-lv-fx~="product-spin"] > [data-lv-fx-layer="product-spin"] {
        position: absolute; inset: 0; width: 100%; height: 100%; opacity: var(--lv-fx-in); cursor: grab; touch-action: pan-y;
      }
      [data-lv-fx~="product-spin"] > [data-lv-fx-layer="product-spin"]:active { cursor: grabbing; }
    `,
    setup(el, ctx) {
      if (typeof WebGLRenderingContext === 'undefined') return () => {};
      const imgs = [...el.querySelectorAll('img')].slice(0, 6);
      const prevPos = el.style.position;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const cv = document.createElement('canvas');
      cv.setAttribute('data-lv-fx-layer', 'product-spin');
      cv.setAttribute('aria-hidden', 'true');
      el.append(cv);
      let dead = false, stop = () => {};
      const num = (p, d) => { const v = parseFloat(getComputedStyle(el).getPropertyValue(p)); return Number.isFinite(v) ? v : d; };

      Promise.all([loadThree(), loadRoom().catch(() => null)]).then(([THREE, room]) => {
        if (dead) return;
        const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
        renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
        const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
        const pmrem = new THREE.PMREMGenerator(renderer);
        if (room) scene.environment = pmrem.fromScene(new room.RoomEnvironment(), 0.04).texture;
        const key = new THREE.DirectionalLight(0xffffff, room ? 1.6 : 3); key.position.set(-3, 4, 5); scene.add(key);
        const rim = new THREE.DirectionalLight(0xb9a8ff, 1.4); rim.position.set(4, 1, -3); scene.add(rim);
        if (!room) scene.add(new THREE.HemisphereLight(0xffffff, 0x222233, 1.5));

        // Label canvas: two half-wraps (slots); each holds one label, so one can change while hidden
        const LW = 2048, LH = 1024, lab = document.createElement('canvas'); lab.width = LW; lab.height = LH;
        const lg = lab.getContext('2d'), tex = new THREE.CanvasTexture(lab);
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
        const names = imgs.map((im, i) => (im.alt || '').trim() || `No. ${i + 1}`);
        const hues = imgs.map((_, i) => (i * 67 + 260) % 360);
        const paint = (slot, li) => {
          const x0 = slot * (LW / 2), w = LW / 2, img = imgs[li];
          lg.save(); lg.beginPath(); lg.rect(x0, 0, w, LH); lg.clip();
          lg.fillStyle = `hsl(${hues[li] || 260} 55% 22%)`; lg.fillRect(x0, 0, w, LH);
          if (img && img.naturalWidth) { const s = Math.max(w / img.naturalWidth, LH / img.naturalHeight); try { lg.drawImage(img, x0 + (w - img.naturalWidth * s) / 2, (LH - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s); } catch { /* tainted */ } }
          const g = lg.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, 'rgba(0,0,0,.15)'); g.addColorStop(0.55, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
          lg.fillStyle = g; lg.fillRect(x0, 0, w, LH);
          // Darken toward the slot edges so the join between two labels reads as a side panel
          const e = lg.createLinearGradient(x0, 0, x0 + w, 0); e.addColorStop(0, 'rgba(8,6,16,.92)'); e.addColorStop(0.16, 'rgba(8,6,16,0)'); e.addColorStop(0.84, 'rgba(8,6,16,0)'); e.addColorStop(1, 'rgba(8,6,16,.92)');
          lg.fillStyle = e; lg.fillRect(x0, 0, w, LH);
          // Colour bands and the name, centred on the slot (that's the face you see)
          lg.fillStyle = `hsl(${hues[li] || 260} 85% 60%)`; lg.fillRect(x0, 70, w, 18); lg.fillRect(x0, LH - 88, w, 18);
          lg.fillStyle = '#fff'; lg.textAlign = 'center'; lg.textBaseline = 'middle';
          lg.shadowColor = 'rgba(0,0,0,.45)'; lg.shadowBlur = 24;
          lg.font = '900 128px ui-sans-serif, system-ui, -apple-system, "Helvetica Neue", sans-serif';
          lg.fillText(names[li].toUpperCase(), x0 + w / 2, LH * 0.5, w * 0.56);
          lg.shadowBlur = 0; lg.font = '700 34px ui-sans-serif, system-ui, sans-serif'; lg.globalAlpha = 0.85;
          lg.fillText('S P A R K L I N G   ·   3 3 0 m l', x0 + w / 2, LH * 0.64, w * 0.5);
          lg.restore();
          tex.needsUpdate = true;
        };

        // The can: printed body + aluminium top and base, modelled as lathes (radius 1, height ~3.6)
        const V = (x, y) => new THREE.Vector2(x, y);
        const alu = new THREE.MeshPhysicalMaterial({ color: 0xd9dde4, metalness: 1, roughness: 0.28 });
        const bodyMat = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.45, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06 });
        const can = new THREE.Group();
        const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 2.9, 128, 1, true), bodyMat);
        const top = new THREE.Mesh(new THREE.LatheGeometry([V(1, 1.449), V(0.99, 1.52), V(0.93, 1.64), V(0.86, 1.73), V(0.865, 1.77), V(0.88, 1.8), V(0.86, 1.83), V(0.82, 1.82), V(0.8, 1.76), V(0.78, 1.74), V(0.5, 1.735), V(0, 1.73)], 128), alu);
        const base = new THREE.Mesh(new THREE.LatheGeometry([V(0, -1.6), V(0.45, -1.63), V(0.66, -1.74), V(0.74, -1.77), V(0.8, -1.74), V(0.92, -1.64), V(0.99, -1.53), V(1, -1.449)], 128), alu);
        // Pull tab
        const tab = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 12, 40), alu);
        tab.scale.set(1, 1.5, 0.4); tab.rotation.x = -Math.PI / 2; tab.position.set(0, 1.75, 0.2);
        const rivet = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), alu); rivet.position.set(0, 1.75, 0);
        can.add(body, top, base, tab, rivet);
        scene.add(can);
        // Contact shadow
        const sc = document.createElement('canvas'); sc.width = sc.height = 128;
        const sg = sc.getContext('2d'), gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(0,0,0,.6)'); gr.addColorStop(0.5, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
        const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
        shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.79; scene.add(shadow);

        const L = Math.max(1, imgs.length), slot = [0, L > 1 ? 1 : 0];
        const ready = Promise.all(imgs.map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))));
        paint(0, 0); paint(1, slot[1]);
        ready.then(() => { if (!dead) { paint(0, slot[0]); paint(1, slot[1]); } });

        let box = el.parentElement;
        while (box && box !== document.body && box !== document.documentElement) {
          if (/(auto|scroll)/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) break;
          box = box.parentElement;
        }
        const win = !box || box === document.body || box === document.documentElement;
        const pos = () => (win ? scrollY : box.scrollTop);
        let raf = 0, last = 0, visible = true, lastY = pos(), rot = -Math.PI / 2 + 0.25, spin = 0, n = 0, drag = null, tilt = 0, tiltT = 0, t = 0;
        let cfg = { turn: 1, idle: 1, str: 1 };
        const readCfg = () => { cfg = { turn: num('--lv-can-turn', 1), idle: num('--lv-can-idle', 1), str: Math.min(2, num('--lv-fx-strength', 1)) }; };
        const fit = () => {
          const w = el.clientWidth, h = el.clientHeight;
          renderer.setSize(w, h, false); cam.aspect = w / Math.max(1, h);
          const need = Math.max(4.6 / (2 * Math.tan((13 * Math.PI) / 180)), 2.6 / (2 * Math.tan((13 * Math.PI) / 180) * cam.aspect));
          cam.position.set(0, 0.9, need); cam.lookAt(0, -0.05, 0); cam.updateProjectionMatrix();
        };
        const tick = (now) => {
          raf = 0;
          if (!visible || document.hidden) return;
          const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; t += dt;
          if (n++ % 30 === 0) readCfg();
          const y = pos(), dy = y - lastY; lastY = y;
          if (!drag) {
            spin += dy * 0.0045 * cfg.turn * cfg.str;
            spin *= Math.exp(-dt * 2.2);
            rot += spin * 60 * dt * 0.06 + (ctx.reduced ? 0 : 0.35 * cfg.idle * dt) + dy * 0.004 * cfg.turn * cfg.str;
          }
          tilt += (tiltT - tilt) * Math.min(1, dt * 4);
          can.rotation.set(0.1 + tilt * 0.2, rot, Math.sin(t * 0.8) * 0.03);
          can.position.y = Math.sin(t * 1.3) * 0.05;
          // Which slot faces the camera? Repaint the other one with the next label while it's hidden
          if (L > 1) {
            const face = (((-rot / (Math.PI * 2)) % 1) + 1) % 1;
            for (const s of [0, 1]) {
              const c = 0.25 + 0.5 * s, dist = Math.abs(((face - c + 1.5) % 1) - 0.5);
              const other = slot[1 - s], want = (other + 1) % L;
              if (dist > 0.42 && slot[s] !== want && slot[s] === (other + L - 1) % L) { slot[s] = want; paint(s, want); }
            }
          }
          renderer.render(scene, cam);
          raf = requestAnimationFrame(tick);
        };
        const wake = () => { if (!raf && visible && !document.hidden) { last = 0; lastY = pos(); raf = requestAnimationFrame(tick); } };
        const onDown = (e) => { drag = { x: e.clientX, t: performance.now(), v: 0 }; cv.setPointerCapture?.(e.pointerId); };
        const onMove = (e) => {
          const r = el.getBoundingClientRect(); tiltT = ((e.clientY - r.top) / r.height - 0.5) * 2;
          if (!drag) return;
          const now = performance.now(), d = (e.clientX - drag.x) * 0.012;
          rot += d; drag.v = d / Math.max(0.008, (now - drag.t) / 1000); drag.x = e.clientX; drag.t = now;
        };
        const onUp = () => { if (drag) { spin = Math.max(-2, Math.min(2, drag.v * 0.08)); drag = null; } };
        const onLeave = () => { tiltT = 0; };
        fit();
        const ro = new ResizeObserver(fit); ro.observe(el);
        const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } });
        io.observe(el);
        cv.addEventListener('pointerdown', onDown);
        cv.addEventListener('pointermove', onMove);
        cv.addEventListener('pointerup', onUp);
        cv.addEventListener('pointercancel', onUp);
        cv.addEventListener('pointerleave', onLeave);
        document.addEventListener('visibilitychange', wake);
        readCfg(); wake();
        stop = () => {
          cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
          document.removeEventListener('visibilitychange', wake);
          scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
          scene.environment?.dispose(); pmrem.dispose(); renderer.dispose();
        };
      }).catch(() => {});
      return () => {
        dead = true; stop(); cv.remove();
        el.style.position = prevPos;
        if (!el.getAttribute('style')) el.removeAttribute('style');
      };
    },
    demo: `<div style="height:440px;overflow-y:auto;border-radius:14px;background:radial-gradient(70% 60% at 50% 42%,#2b2150,#0a0910 75%)">
      <div style="height:2400px">
        <div data-demo-target style="position:sticky;top:0;height:440px">
          <img src="/lively/components/media/strawberries.jpg" alt="Strawberry" style="width:120px">
          <img src="/lively/components/media/coffee.jpg" alt="Cold brew" style="width:120px">
          <img src="/lively/components/media/jellyfish.jpg" alt="Deep sea" style="width:120px">
          <img src="/lively/components/media/aurora.jpg" alt="Aurora" style="width:120px">
        </div>
      </div>
    </div>`,
    source: 'reel: "3D product flip" (described in chat, no capture)',
    credits: [{ name: 'three.js', url: 'https://github.com/mrdoob/three.js', license: 'MIT', use: 'WebGL renderer and RoomEnvironment (loaded as a library, not copied)' }],
  });
})();
