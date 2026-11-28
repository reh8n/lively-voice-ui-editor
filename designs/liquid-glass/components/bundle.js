/* @ds-bundle: {"format":4,"namespace":"LiquidGlass","components":[{"name":"GlassCard"},{"name":"GlassBox"},{"name":"LiquidToolbar"},{"name":"GlassButton"},{"name":"GlassSlider"}]} */
(function () {
  "use strict";
  var SVGNS = "http://www.w3.org/2000/svg";
  var defs = null;
  var uid = 0;

  /* ================================================================
     Shared plumbing
     ================================================================ */

  // SVG filters inside backdrop-filter only render in Chromium; elsewhere the
  // material falls back to blur + rim + specular, which still reads as glass.
  function canRefract() {
    var brands = navigator.userAgentData && navigator.userAgentData.brands;
    if (brands) return brands.some(function (b) { return /Chromium/.test(b.brand); });
    return /Chrome\//.test(navigator.userAgent) && !/Firefox\//.test(navigator.userAgent);
  }

  function token(el, name, fallback) {
    var v = getComputedStyle(el).getPropertyValue("--" + name).trim();
    var n = parseFloat(v);
    return isNaN(n) ? fallback : n;
  }

  function reducedMotion() {
    return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function ensureDefs() {
    if (defs && defs.isConnected) return defs;
    var svg = svgEl("svg", { "aria-hidden": "true", width: "0", height: "0" });
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    defs = svgEl("defs", {}, svg);
    document.body.appendChild(svg);
    return defs;
  }

  // One damped spring. x moves toward t; v is its velocity.
  function Spring(x, k, c) { this.x = x; this.v = 0; this.t = x; this.k = k; this.c = c; }
  Spring.prototype.step = function (dt) {
    var a = this.k * (this.t - this.x) - this.c * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
    return this.x;
  };
  Spring.prototype.resting = function () {
    return Math.abs(this.t - this.x) < 0.0005 && Math.abs(this.v) < 0.005;
  };
  Spring.prototype.settle = function () { this.x = this.t; this.v = 0; };

  // A single rAF loop shared by every animated piece; it sleeps when nothing moves.
  var tickers = new Set(), raf = 0, lastT = 0;
  function wake(fn) {
    tickers.add(fn);
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function frame(t) {
    var dt = Math.min(1 / 30, Math.max(1 / 240, (t - lastT) / 1000));
    lastT = t;
    tickers.forEach(function (fn) { if (!fn(dt)) tickers.delete(fn); });
    raf = tickers.size ? requestAnimationFrame(frame) : 0;
  }

  /* ================================================================
     The lens filter: displacement (per colour channel) → frost → lift
     ================================================================ */

  function channel(id, scale, matrix) {
    return (
      '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + scale.toFixed(2) +
      '" xChannelSelector="R" yChannelSelector="B" result="d' + id + '"/>' +
      '<feColorMatrix in="d' + id + '" type="matrix" values="' + matrix + '" result="c' + id + '"/>'
    );
  }

  function lensMarkup(href, w, h, o) {
    return '<feImage href="' + href + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="map"/>' + lensChain(o);
  }

  // everything after the displacement map: per-channel bend → frost → saturate → lift
  function lensChain(o) {
    var s = o.refraction, d = o.dispersion;
    return (
      channel("r", s, "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0") +
      channel("g", s * (1 - d), "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0") +
      channel("b", s * (1 - d * 2), "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0") +
      '<feBlend in="cr" in2="cg" mode="screen" result="rg"/>' +
      '<feBlend in="rg" in2="cb" mode="screen" result="lens"/>' +
      '<feGaussianBlur in="lens" stdDeviation="' + o.blur.toFixed(2) + '" edgeMode="duplicate" result="frost"/>' +
      '<feColorMatrix in="frost" type="saturate" values="1.8" result="sat"/>' +
      '<feComponentTransfer in="sat"><feFuncR type="linear" slope="1.04"/><feFuncG type="linear" slope="1.04"/><feFuncB type="linear" slope="1.04"/></feComponentTransfer>'
    );
  }

  function setLens(filterEl, href, w, h, o) {
    filterEl.setAttribute("x", "0");
    filterEl.setAttribute("y", "0");
    filterEl.setAttribute("width", w);
    filterEl.setAttribute("height", h);
    filterEl.setAttribute("filterUnits", "userSpaceOnUse");
    filterEl.setAttribute("color-interpolation-filters", "sRGB");
    filterEl.innerHTML = lensMarkup(href, w, h, o);
  }

  // Displacement map for a rounded rectangle. Red encodes x, blue encodes y;
  // neutral grey in the flat centre means "no bend", so light only bends
  // along the curved bezel, the way a thick glass lens does.
  // sides: bit flags (1 top, 2 right, 4 bottom, 8 left) for edges merged into a
  // neighbour: those edges stay neutral so the seam doesn't bend light.
  // transparent: leave the area outside the rounded rect empty (field maps sit on a grey base).
  function roundRectPath(w, h, r4) {
    return "M" + r4[0] + " 0H" + (w - r4[1]) + "A" + r4[1] + " " + r4[1] + " 0 0 1 " + w + " " + r4[1] +
      "V" + (h - r4[2]) + "A" + r4[2] + " " + r4[2] + " 0 0 1 " + (w - r4[2]) + " " + h +
      "H" + r4[3] + "A" + r4[3] + " " + r4[3] + " 0 0 1 0 " + (h - r4[3]) +
      "V" + r4[0] + "A" + r4[0] + " " + r4[0] + " 0 0 1 " + r4[0] + " 0Z";
  }
  function rectMap(w, h, r, bezel, sides, transparent, square) {
    sides = sides || 0; square = square || 0;
    var r4 = [square & 1 ? 0 : r, square & 2 ? 0 : r, square & 4 ? 0 : r, square & 8 ? 0 : r];
    var inner = Math.max(0, r - bezel * 0.5);
    var gx0 = sides & 8 ? -bezel * 3 : bezel, gx1 = sides & 2 ? w + bezel * 3 : w - bezel;
    var gy0 = sides & 1 ? -bezel * 3 : bezel, gy1 = sides & 4 ? h + bezel * 3 : h - bezel;
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
      "<defs>" +
      '<linearGradient id="x" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>' +
      '<linearGradient id="y" x1="0%" y1="100%" x2="0%" y2="0%"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>' +
      '<filter id="s" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="' + (bezel * 0.42).toFixed(2) + '"/></filter>' +
      '<clipPath id="c"><path d="' + roundRectPath(w, h, r4) + '"/></clipPath>' +
      "</defs>" +
      (transparent ? "" : '<rect width="' + w + '" height="' + h + '" fill="#000"/>') +
      '<g clip-path="url(#c)">' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#x)"/>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#y)" style="mix-blend-mode:screen"/>' +
      '<rect x="' + gx0 + '" y="' + gy0 + '" width="' + Math.max(0, gx1 - gx0) + '" height="' + Math.max(0, gy1 - gy0) +
      '" rx="' + inner + '" fill="#808080" filter="url(#s)"/>' +
      "</g></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ================================================================
     GlassCard — one glass surface
     ================================================================ */

  function GlassCard(el, options) {
    if (!el) throw new Error("GlassCard: an element is required");
    var o = Object.assign({ variant: "regular", specular: true }, options || {});
    var id = "lg-refract-" + ++uid;
    var filterEl = null;
    var refract = canRefract();
    var ro = null;

    function classes() {
      el.classList.add("lg-glass");
      el.classList.toggle("lg-glass--clear", o.variant === "clear");
      el.classList.toggle("lg-glass--frost", o.variant === "frost");
      el.classList.toggle("lg-glass--accent", o.variant === "accent");
    }
    classes();

    function settings() {
      return {
        bezel: o.bezel != null ? o.bezel : token(el, "glass-bezel", 22),
        refraction: o.refraction != null ? o.refraction : token(el, "glass-refraction", 70),
        dispersion: o.dispersion != null ? o.dispersion : token(el, "glass-dispersion", 0.06),
        blur: token(el, "lg-blur", 6)
      };
    }

    function render() {
      if (!refract) return;
      var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      var r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      r = Math.min(r, w / 2, h / 2);
      var s = settings();
      if (!filterEl) filterEl = svgEl("filter", { id: id }, ensureDefs());
      setLens(filterEl, rectMap(w, h, r, Math.min(s.bezel, w / 2, h / 2)), w, h, s);
      // Chromium drops a url() filter chained with other filter functions,
      // so blur, saturation and lift all happen inside the SVG filter.
      el.style.backdropFilter = "url(#" + id + ")";
      el.style.webkitBackdropFilter = "url(#" + id + ")";
      el.setAttribute("data-lg-refract", "");
    }

    function onMove(e) {
      var b = el.getBoundingClientRect();
      el.style.setProperty("--lg-mx", ((e.clientX - b.left) / b.width * 100).toFixed(1) + "%");
      el.style.setProperty("--lg-my", ((e.clientY - b.top) / b.height * 100).toFixed(1) + "%");
    }
    function onLeave() {
      el.style.removeProperty("--lg-mx");
      el.style.removeProperty("--lg-my");
    }

    if (o.specular) {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
    }
    if (window.ResizeObserver) { ro = new ResizeObserver(render); ro.observe(el); }
    render();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);

    return {
      el: el,
      update: function (next) { Object.assign(o, next || {}); classes(); render(); },
      destroy: function () {
        if (ro) ro.disconnect();
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        if (filterEl && filterEl.parentNode) filterEl.parentNode.removeChild(filterEl);
        el.style.backdropFilter = "";
        el.style.webkitBackdropFilter = "";
        el.removeAttribute("data-lg-refract");
        el.classList.remove("lg-glass", "lg-glass--clear", "lg-glass--frost", "lg-glass--accent");
      }
    };
  }

  /* ================================================================
     Liquid geometry: smooth-union distance field → outline + lens map
     ================================================================ */

  var GRID = 3; // px per field sample

  // signed distance to a rounded box centred at the origin
  function sdBox4(px, py, hx, hy, r4) {
    var r = px > 0 ? (py > 0 ? r4[2] : r4[1]) : (py > 0 ? r4[3] : r4[0]);
    return sdBox(px, py, hx, hy, r);
  }
  function sdBox(px, py, hx, hy, r) {
    var qx = Math.abs(px) - hx + r, qy = Math.abs(py) - hy + r;
    var ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0;
    var inside = qx > qy ? qx : qy;
    return Math.sqrt(ox * ox + oy * oy) + (inside < 0 ? inside : 0) - r;
  }

  // polynomial smooth minimum: the liquid bridge between two shapes
  function smin(a, b, k) {
    var h = k - Math.abs(a - b);
    if (h <= 0) return a < b ? a : b;
    h /= k;
    return (a < b ? a : b) - h * h * k * 0.25;
  }

  // marching squares on the field → an SVG/CSS path of every outline
  function contour(d, nx, ny) {
    var pts = {}, adj = {};
    function edge(id, x, y) { if (!pts[id]) pts[id] = [x, y]; return id; }
    function H(i, j) { // edge between (i,j) and (i+1,j)
      var a = d[j * nx + i], b = d[j * nx + i + 1], t = a / (a - b);
      return edge("h" + i + "_" + j, (i + t) * GRID, j * GRID);
    }
    function V(i, j) { // edge between (i,j) and (i,j+1)
      var a = d[j * nx + i], b = d[(j + 1) * nx + i], t = a / (a - b);
      return edge("v" + i + "_" + j, i * GRID, (j + t) * GRID);
    }
    function link(a, b) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); }
    for (var j = 0; j < ny - 1; j++) {
      for (var i = 0; i < nx - 1; i++) {
        var c = (d[j * nx + i] < 0 ? 8 : 0) | (d[j * nx + i + 1] < 0 ? 4 : 0) |
                (d[(j + 1) * nx + i + 1] < 0 ? 2 : 0) | (d[(j + 1) * nx + i] < 0 ? 1 : 0);
        if (c === 0 || c === 15) continue;
        switch (c) {
          case 1: case 14: link(V(i, j), H(i, j + 1)); break;
          case 2: case 13: link(H(i, j + 1), V(i + 1, j)); break;
          case 3: case 12: link(V(i, j), V(i + 1, j)); break;
          case 4: case 11: link(H(i, j), V(i + 1, j)); break;
          case 6: case 9: link(H(i, j), H(i, j + 1)); break;
          case 7: case 8: link(V(i, j), H(i, j)); break;
          case 5: link(H(i, j), V(i + 1, j)); link(V(i, j), H(i, j + 1)); break;
          case 10: link(V(i, j), H(i, j)); link(H(i, j + 1), V(i + 1, j)); break;
        }
      }
    }
    var seen = {}, out = "";
    for (var start in adj) {
      if (seen[start]) continue;
      var prev = null, cur = start, n = 0;
      out += "M" + pts[cur][0].toFixed(1) + " " + pts[cur][1].toFixed(1);
      seen[cur] = 1;
      while (n++ < 100000) {
        var nb = adj[cur], next = nb[0] !== prev && !seen[nb[0]] ? nb[0] : (nb[1] && !seen[nb[1]] ? nb[1] : null);
        if (!next) break;
        out += "L" + pts[next][0].toFixed(1) + " " + pts[next][1].toFixed(1);
        seen[next] = 1; prev = cur; cur = next;
      }
      out += "Z";
    }
    return out;
  }

  /* ================================================================
     MagneticField — the stage that GlassBox pieces live on.
     Pieces in the same group pull together, merge like droplets and neck
     apart. Each group is drawn as ONE continuous glass surface; a piece's
     content deforms exactly with its part of that surface.
     ================================================================ */

  function MagneticField(container, options) {
    if (container.__lgField) return container.__lgField;
    var o = Object.assign({}, options || {});
    if (getComputedStyle(container).position === "static") container.style.position = "relative";
    container.classList.add("lg-field");

    var range = o.range != null ? o.range : token(container, "liquid-range", 60);
    var bondK = o.bond != null ? o.bond : token(container, "liquid-bond", 72);
    var breakAt = o.breakAt != null ? o.breakAt : token(container, "liquid-break", 44);
    var stiff = token(container, "liquid-stiffness", 520);
    var damp = token(container, "liquid-damping", 15);
    var REACH = 20;      // how far edges bulge toward a neighbour before contact
    var SQUASH = 0.07;   // max deformation of a piece (glass and content together)
    var still = reducedMotion();
    var refract = canRefract();

    var bodies = [], groups = {}, pairs = {};
    var pointer = null;
    var running = false;
    var hooks = [];      // per-step callbacks (toolbars use one to dock pieces)
    var age = 0;         // seconds since the field started: merges present at load begin already at rest

    /* ---------- groups: one continuous liquid surface each ---------- */

    function group(name, variant) {
      if (groups[name]) return groups[name];
      var gid = "lg-field-" + ++uid;
      var g = { name: name, id: gid, bodies: [], variant: variant || "regular" };

      g.shadow = svgEl("svg", { class: "lg-field__shadow", "aria-hidden": "true" });
      var sd = svgEl("defs", {}, g.shadow);
      var m = svgEl("mask", { id: gid + "-m", maskUnits: "userSpaceOnUse", x: "-2000", y: "-2000", width: "6000", height: "6000" }, sd);
      svgEl("rect", { x: "-2000", y: "-2000", width: "6000", height: "6000", fill: "#fff" }, m);
      g.maskPath = svgEl("path", { fill: "#000" }, m);
      var sb = svgEl("filter", { id: gid + "-sb", x: "-50%", y: "-50%", width: "200%", height: "200%" }, sd);
      svgEl("feGaussianBlur", { stdDeviation: "20" }, sb);
      var sg = svgEl("g", { mask: "url(#" + gid + "-m)" }, g.shadow);
      g.shadowPath = svgEl("path", { class: "lg-field__shadow-path", filter: "url(#" + gid + "-sb)", transform: "translate(0 22)" }, sg);

      g.glass = document.createElement("div");
      g.glass.className = "lg-field__glass lg-field__glass--" + g.variant;
      g.glass.setAttribute("aria-hidden", "true");
      g.spec = document.createElement("div");
      g.spec.className = "lg-field__spec";
      g.glass.appendChild(g.spec);

      g.rim = svgEl("svg", { class: "lg-field__rim", "aria-hidden": "true" });
      var rd = svgEl("defs", {}, g.rim);
      var lg = svgEl("linearGradient", { id: gid + "-rg", x1: "0", y1: "0", x2: "1", y2: "1" }, rd);
      [["0", "lg-stop-rim"], ["0.3", "lg-stop-clear"], ["0.62", "lg-stop-clear"], ["0.84", "lg-stop-soft"], ["1", "lg-stop-rim"]].forEach(function (s) {
        svgEl("stop", { offset: s[0], class: s[1] }, lg);
      });
      var cp = svgEl("clipPath", { id: gid + "-c" }, rd);
      g.clipPath = svgEl("path", {}, cp);
      var gb = svgEl("filter", { id: gid + "-gb", x: "-20%", y: "-20%", width: "140%", height: "140%" }, rd);
      svgEl("feGaussianBlur", { stdDeviation: "5" }, gb);
      g.glowPath = svgEl("path", { class: "lg-field__bevel", "clip-path": "url(#" + gid + "-c)", filter: "url(#" + gid + "-gb)" }, g.rim);
      g.rimPath = svgEl("path", { class: "lg-field__edge", stroke: "url(#" + gid + "-rg)" }, g.rim);

      container.insertBefore(g.rim, container.firstChild);
      container.insertBefore(g.glass, container.firstChild);
      container.insertBefore(g.shadow, container.firstChild);
      var bg = container.querySelectorAll(":scope > .lg-backdrop__globe");
      for (var i = 0; i < bg.length; i++) container.insertBefore(bg[i], container.firstChild);

      g.filter = svgEl("filter", { id: gid + "-f" }, ensureDefs());
      g.blur = token(g.glass, "lg-blur", 6);
      g.bezel = token(container, "glass-bezel", 22);
      g.refraction = token(container, "glass-refraction", 70);
      g.dispersion = token(container, "glass-dispersion", 0.06);
      groups[name] = g;
      return g;
    }

    // The group's lens: a neutral grey base with each piece's own (cached,
    // pre-decoded) map laid where the piece is. Moving a piece only moves its
    // feImage, so nothing is re-encoded or re-decoded while things move.
    function buildGroupFilter(g) {
      var s = '<feFlood flood-color="#808080" result="base"/>';
      var merge = '<feMerge result="map"><feMergeNode in="base"/>';
      g.bodies.forEach(function (b, i) {
        s += '<feImage preserveAspectRatio="none" x="0" y="0" width="1" height="1" result="m' + i + '"/>';
        merge += '<feMergeNode in="m' + i + '"/>';
      });
      g.filter.setAttribute("filterUnits", "userSpaceOnUse");
      g.filter.setAttribute("color-interpolation-filters", "sRGB");
      g.filter.innerHTML = s + merge + "</feMerge>" + lensChain({ refraction: g.refraction, dispersion: g.dispersion, blur: g.blur });
      g.feImgs = Array.prototype.slice.call(g.filter.querySelectorAll("feImage"));
      g.filterCount = g.bodies.length;
    }

    function ensureMap(b) {
      if (!refract || b.resize) return; // while resizing, the last map stretches; a fresh one lands when it settles
      var g = b.g, w = Math.round(b.w), h = Math.round(b.h);
      var r = Math.min(b.rad, w / 2, h / 2), bez = Math.min(g.bezel, w / 2, h / 2);
      var key = w + "x" + h + "r" + r + "s" + b.sides + "q" + b.square + "z" + bez;
      if (key === b.mapKey || key === b.mapPending) return;
      b.mapPending = key;
      var url = rectMap(w, h, r, bez, b.sides, true, b.square);
      var img = new Image();
      img.src = url;
      (img.decode ? img.decode() : Promise.resolve()).catch(function () {}).then(function () {
        if (b.mapPending !== key) return;
        b.mapPending = null; b.mapKey = key; b.mapHref = url;
        start();
      });
    }

    /* ---------- pieces ---------- */

    function add(el, bo) {
      var existing = bodyOf(el);
      if (existing) return existing.handle;
      bo = bo || {};
      var name = bo.group || el.getAttribute("data-magnetic") || el.getAttribute("data-glass-box") || "default";
      var g = group(name, bo.variant || el.getAttribute("data-variant"));
      var cr = container.getBoundingClientRect(), r = el.getBoundingClientRect();
      var b = {
        el: el, g: g,
        w: bo.width || r.width, h: bo.height || r.height, lw: 0, lh: 0,
        x: bo.x != null ? bo.x : r.left - cr.left + r.width / 2,
        y: bo.y != null ? bo.y : r.top - cr.top + r.height / 2,
        vx: 0, vy: 0, tx: 0, ty: 0,
        rad: bo.radius != null ? bo.radius : parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0,
        sx: new Spring(0, stiff, damp), sy: new Spring(0, stiff, damp),
        drag: null, pending: null, resize: null, anchor: null, sides: 0, square: 0, cornerS: [0, 0, 0, 0],
        threshold: bo.dragThreshold != null ? bo.dragThreshold : 0,
        keyboard: bo.keyboard !== false,
        mapKey: null, mapHref: null, mapPending: null,
        onDragStart: bo.onDragStart, onDragEnd: bo.onDragEnd
      };
      el.classList.add("lg-body");
      el.style.position = "absolute";
      el.style.left = "0";
      el.style.top = "0";
      el.style.margin = "0";
      el.style.backdropFilter = "none";
      bodies.push(b);
      g.bodies.push(b);

      function interactiveChild(t) {
        var hit = t.closest("button, a, input, select, textarea, [role=slider], [data-no-drag], .lg-resize-handle");
        return hit && hit !== el && el.contains(hit);
      }
      function beginDrag(e, p) {
        b.drag = { dx: p.x - b.x, dy: p.y - b.y };
        b.tx = b.x; b.ty = b.y;
        el.parentNode.appendChild(el); // held piece's content on top (before capture: moving drops it)
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        el.classList.add("is-dragging");
        if (b.onDragStart) b.onDragStart(b);
        start();
      }
      el.addEventListener("pointerdown", function (e) {
        if (e.button !== 0 || interactiveChild(e.target)) return;
        var p = local(e);
        if (!still) { b.sx.v += 0.5; b.sy.v -= 0.7; start(); } // touch: the drop gives a little
        if (b.threshold > 0) { b.pending = { x: p.x, y: p.y, id: e.pointerId }; return; }
        beginDrag(e, p);
      });
      el.addEventListener("pointermove", function (e) {
        var p = local(e);
        if (b.pending && !b.drag) {
          if (Math.hypot(p.x - b.pending.x, p.y - b.pending.y) < b.threshold) return;
          var from = b.pending; b.pending = null;
          beginDrag(e, from);
        }
        if (!b.drag) return;
        b.tx = p.x - b.drag.dx; b.ty = p.y - b.drag.dy;
        start();
      });
      function end() {
        b.pending = null;
        if (!b.drag) return;
        b.drag = null;
        el.classList.remove("is-dragging");
        // a drag is not a click: swallow the click this release may fire, and only that one
        var swallow = function (ev) { ev.preventDefault(); ev.stopImmediatePropagation(); };
        el.addEventListener("click", swallow, true);
        setTimeout(function () { el.removeEventListener("click", swallow, true); }, 0);
        if (b.onDragEnd) b.onDragEnd(b);
        start();
      }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("lostpointercapture", end);

      if (b.keyboard) {
        if (!el.hasAttribute("tabindex") && !/^(BUTTON|A|INPUT)$/.test(el.tagName)) el.setAttribute("tabindex", "0");
        el.addEventListener("keydown", function (e) {
          if (e.target !== el) return;
          var step = e.shiftKey ? 40 : 10, dx = 0, dy = 0;
          if (e.key === "ArrowLeft") dx = -step; else if (e.key === "ArrowRight") dx = step;
          else if (e.key === "ArrowUp") dy = -step; else if (e.key === "ArrowDown") dy = step;
          else return;
          e.preventDefault();
          moveBlocked(b, b.x + dx, b.y + dy);
          start();
        });
      }

      b.handle = {
        el: el,
        get x() { return b.x; }, get y() { return b.y; },
        get width() { return b.w; }, get height() { return b.h; },
        moveTo: function (x, y) { moveBlocked(b, x, y); start(); },
        _body: b
      };
      start();
      return b.handle;
    }

    function bodyOf(el) { for (var i = 0; i < bodies.length; i++) if (bodies[i].el === el) return bodies[i]; return null; }

    function local(e) {
      var cr = container.getBoundingClientRect();
      return { x: e.clientX - cr.left, y: e.clientY - cr.top };
    }

    function pairOf(a, c) {
      var ia = bodies.indexOf(a), ic = bodies.indexOf(c);
      var key = ia < ic ? ia + ":" + ic : ic + ":" + ia;
      return pairs[key] || (pairs[key] = { bond: new Spring(0, 240, 9), still: new Spring(0, 150, 11), on: false, cool: false, joined: false, gap: 1e9 });
    }

    function gapOf(a, c) {
      var ddx = c.x - a.x, ddy = c.y - a.y;
      var gx = Math.abs(ddx) - (a.w + c.w) / 2, gy = Math.abs(ddy) - (a.h + c.h) / 2;
      var sx = ddx < 0 ? -1 : 1, sy = ddy < 0 ? -1 : 1;
      if (gx > 0 && gy > 0) {
        var gap = Math.sqrt(gx * gx + gy * gy);
        return { gap: gap, nx: sx * gx / gap, ny: sy * gy / gap };
      }
      return gx > gy ? { gap: gx, nx: sx, ny: 0 } : { gap: gy, nx: 0, ny: sy };
    }

    function overlapsAt(b, x, y) {
      var px = b.x, py = b.y, hit = false;
      b.x = x; b.y = y;
      for (var i = 0; i < b.g.bodies.length && !hit; i++) {
        var c = b.g.bodies[i];
        if (c !== b && gapOf(b, c).gap < -0.5) hit = true;
      }
      b.x = px; b.y = py;
      return hit;
    }

    // move along each axis as far as the other pieces allow: glass never passes through glass
    function moveBlocked(b, x, y) {
      var cw = container.clientWidth, ch = container.clientHeight;
      x = Math.max(b.w / 2, Math.min(cw - b.w / 2, x));
      y = Math.max(b.h / 2, Math.min(ch - b.h / 2, y));
      ["x", "y"].forEach(function (ax) {
        var to = ax === "x" ? x : y, from = b[ax];
        var tx = ax === "x" ? to : b.x, ty = ax === "y" ? to : b.y;
        if (!overlapsAt(b, tx, ty)) { b[ax] = to; return; }
        var lo = 0, hi = 1;
        for (var k = 0; k < 14; k++) {
          var mid = (lo + hi) / 2, v = from + (to - from) * mid;
          if (overlapsAt(b, ax === "x" ? v : b.x, ax === "y" ? v : b.y)) hi = mid; else lo = mid;
        }
        var blocked = from + (to - from) * lo;
        var impact = Math.abs(to - blocked);
        b[ax] = blocked;
        if (impact > 1 && !still) {
          var kick = Math.min(impact, 30) * 0.03;
          if (ax === "x") { b.sx.v -= kick; b.sy.v += kick * 0.8; } else { b.sy.v -= kick; b.sx.v += kick * 0.8; }
        }
      });
    }

    // radius of every liquid join: fillets, bridges and the stretching neck
    var R = bondK / 4;

    function smooth01(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }

    // pre-contact: unbonded edges bulge toward each other (a small smooth blend)
    function pairK(p) {
      if (p.on) return 0;
      return p.gap < range ? REACH * Math.pow(Math.max(0, 1 - p.gap / range), 2) : 0;
    }
    // bonded: how much of the gap the liquid bridge fills (0..1). It grows from
    // the middle of the contact outward as the bond forms, and recedes from the
    // ends inward as the pieces are pulled apart, so the bridge necks and pinches.
    function fillOf(p) {
      if (!p.on) return 0;
      var f = Math.max(0, Math.min(1, p.bond.x)) * (1 - smooth01(0, 2 * R, Math.max(0, p.gap)));
      return Math.min(1, f / 0.85); // a nearly-formed bond counts as whole: no hairline gaps
    }

    /* ---------- physics ---------- */

    // Where a neighbour's edge runs flush past a corner, that corner squares off
    // (by S, the pair's stillness), so the merged outline becomes one straight edge.
    function cover(a, c, s, S) {
      var horiz = Math.abs(s.nx) >= Math.abs(s.ny);
      [[a, c, horiz ? (s.nx > 0 ? "r" : "l") : (s.ny > 0 ? "b" : "t")], [c, a, horiz ? (s.nx > 0 ? "l" : "r") : (s.ny > 0 ? "t" : "b")]].forEach(function (e) {
        var b = e[0], n = e[1], side = e[2];
        var bt = b.y - b.h / 2, bb = b.y + b.h / 2, bl = b.x - b.w / 2, br = b.x + b.w / 2;
        var nt = n.y - n.h / 2, nb = n.y + n.h / 2, nl = n.x - n.w / 2, nr = n.x + n.w / 2;
        var ids = [];
        if (side === "r") { if (nt <= bt + 1) ids.push(1); if (nb >= bb - 1) ids.push(2); }
        if (side === "l") { if (nt <= bt + 1) ids.push(0); if (nb >= bb - 1) ids.push(3); }
        if (side === "b") { if (nl <= bl + 1) ids.push(3); if (nr >= br - 1) ids.push(2); }
        if (side === "t") { if (nl <= bl + 1) ids.push(0); if (nr >= br - 1) ids.push(1); }
        ids.forEach(function (id) {
          b.cornerS[id] = Math.max(b.cornerS[id], S);
          if (S > 0.5) b.square |= 1 << id;
        });
      });
    }

    function step(dt) {
      var busy = false;
      age += dt;
      hooks.forEach(function (h) { if (h(dt)) busy = true; });

      bodies.forEach(function (b) {
        b.sides = 0; b.square = 0; b.cornerS[0] = b.cornerS[1] = b.cornerS[2] = b.cornerS[3] = 0;
        if (b.drag) {
          var ox = b.x, oy = b.y;
          moveBlocked(b, b.tx, b.ty);
          b.drag.dx += b.tx - b.x; b.drag.dy += b.ty - b.y; // blocked: the grip slides along
          b.tx = b.x; b.ty = b.y;
          b.vx = (b.x - ox) / dt; b.vy = (b.y - oy) / dt;
          busy = true;
        }
      });

      Object.keys(groups).forEach(function (n) {
        var gb = groups[n].bodies;
        for (var i = 0; i < gb.length; i++) {
          for (var j = i + 1; j < gb.length; j++) {
            var a = gb[i], c = gb[j], p = pairOf(a, c), s = gapOf(a, c);
            var wasJoined = p.joined;
            p.gap = s.gap;
            if (s.gap < 3 && !p.cool) p.on = true;
            else if (s.gap > breakAt && p.on) { p.on = false; p.cool = true; }
            if (p.cool && s.gap > range) p.cool = false;
            p.bond.t = p.on ? 1 : 0;
            p.bond.step(dt);
            p.joined = fillOf(p) > 0.15;
            if (p.on && p.joined && p.bond.x > 0.5) { // merged edges stop bending light at the seam
              if (Math.abs(s.nx) >= Math.abs(s.ny)) { a.sides |= s.nx > 0 ? 2 : 8; c.sides |= s.nx > 0 ? 8 : 2; }
              else { a.sides |= s.ny > 0 ? 4 : 1; c.sides |= s.ny > 0 ? 1 : 4; }
            }
            // Still water: a merged pair at rest relaxes into one flat surface.
            var calm = function (b) { return !b.drag && !b.resize && Math.abs(b.vx) < 4 && Math.abs(b.vy) < 4 && Math.abs(b.sx.x) < 0.01 && Math.abs(b.sy.x) < 0.01; };
            p.still.t = p.on && p.joined && s.gap < 1.5 && calm(a) && calm(c) ? 1 : 0;
            p.still.step(dt);
            if (age < 0.4) { p.bond.settle(); p.still.settle(); }
            if (still) p.still.settle();
            if (!p.still.resting()) busy = true;
            var S = Math.max(0, Math.min(1, p.still.x));
            if (S > 0) cover(a, c, s, S);
            if (wasJoined && !p.joined && !still) { // the neck snaps: both halves recoil
              [a, c].forEach(function (b, idx) {
                var sign = idx ? -1 : 1;
                if (Math.abs(s.nx) > Math.abs(s.ny)) { b.sx.v += 0.6; b.sy.v -= 0.45; } else { b.sy.v += 0.6; b.sx.v -= 0.45; }
                if (!b.drag && !b.resize && !b.anchor) { b.vx -= sign * s.nx * 60; b.vy -= sign * s.ny * 60; }
              });
            }
            if (!p.bond.resting()) busy = true;
            if (s.gap < range && !p.cool) {
              var u = Math.max(0, s.gap) / breakAt;
              var f = p.on ? 30 + 420 * u * (1 - u) : 1400 * Math.pow(1 - s.gap / range, 1.5);
              if (!a.drag && !a.resize && !a.anchor) { a.vx += s.nx * f * dt; a.vy += s.ny * f * dt; }
              if (!c.drag && !c.resize && !c.anchor) { c.vx -= s.nx * f * dt; c.vy -= s.ny * f * dt; }
            }
          }
        }
      });

      bodies.forEach(function (b) {
        if (b.drag || b.resize) return;
        if (b.anchor) { // docked: a spring to its slot
          var k = 260, c = 2 * Math.sqrt(k) * 0.8;
          b.vx += (k * (b.anchor.x - b.x) - c * b.vx) * dt;
          b.vy += (k * (b.anchor.y - b.y) - c * b.vy) * dt;
        } else {
          var fr = Math.pow(0.004, dt);
          b.vx *= fr; b.vy *= fr;
        }
        if (Math.abs(b.vx) < 0.5 && Math.abs(b.vy) < 0.5 && (!b.anchor || Math.hypot(b.anchor.x - b.x, b.anchor.y - b.y) < 0.3)) {
          b.vx = 0; b.vy = 0; return;
        }
        busy = true;
        var tx = b.x + b.vx * dt, ty = b.y + b.vy * dt, bx = b.x, by = b.y;
        moveBlocked(b, tx, ty);
        if (Math.abs(b.x - tx) > 0.1) b.vx *= -0.25;
        if (Math.abs(b.y - ty) > 0.1) b.vy *= -0.25;
        if (b.x === bx && b.y === by && !b.anchor) { b.vx = 0; b.vy = 0; }
      });

      bodies.forEach(function (b) {
        b.sx.step(dt); b.sy.step(dt);
        b.sx.x = Math.max(-SQUASH, Math.min(SQUASH, b.sx.x));
        b.sy.x = Math.max(-SQUASH, Math.min(SQUASH, b.sy.x));
        if (still) { b.sx.settle(); b.sy.settle(); }
        if (!b.sx.resting() || !b.sy.resting() || b.resize || b.mapPending) busy = true;
      });
      return busy;
    }

    /* ---------- rendering ---------- */

    var SX = new Float32Array(0), SY = new Float32Array(0), DD = new Float32Array(0);

    // out = min(du, R - dist(p, C)), where C = {du >= R} plus the separator lines.
    // dist is propagated with nearest-seed vectors seeded on the exact offset
    // curve (projected along the field's gradient), so arcs are sub-pixel smooth.
    function closeField(du, out, nx, ny, x0, y0, seps) {
      var N = nx * ny;
      if (SX.length < N) { SX = new Float32Array(N * 1.5 | 0); SY = new Float32Array(N * 1.5 | 0); DD = new Float32Array(N * 1.5 | 0); }
      var x, y, c;
      for (y = 0; y < ny; y++) {
        for (x = 0; x < nx; x++) {
          c = y * nx + x;
          var v = du[c];
          if (v >= R) {
            var gx = du[c + (x < nx - 1 ? 1 : 0)] - du[c - (x > 0 ? 1 : 0)];
            var gy = du[c + (y < ny - 1 ? nx : 0)] - du[c - (y > 0 ? nx : 0)];
            var gl = Math.sqrt(gx * gx + gy * gy) || 1, o = v - R;
            SX[c] = x0 + x * GRID - gx / gl * o; SY[c] = y0 + y * GRID - gy / gl * o; DD[c] = o;
          } else DD[c] = 1e9;
        }
      }
      seps.forEach(function (sp) {
        for (var t = sp[2]; t <= sp[3] + 0.01; t += GRID * 0.6) {
          var qx = sp[0] ? sp[1] : t, qy = sp[0] ? t : sp[1];
          var ix = Math.floor((qx - x0) / GRID), iy = Math.floor((qy - y0) / GRID);
          for (var dy = -1; dy <= 2; dy++) for (var dx = -1; dx <= 2; dx++) {
            var cx = ix + dx, cy = iy + dy;
            if (cx < 0 || cy < 0 || cx >= nx || cy >= ny) continue;
            var cc = cy * nx + cx, ex = x0 + cx * GRID - qx, ey = y0 + cy * GRID - qy, dd = Math.sqrt(ex * ex + ey * ey);
            if (dd < DD[cc]) { DD[cc] = dd; SX[cc] = qx; SY[cc] = qy; }
          }
        }
      });
      function relax(c, n, px, py) {
        if (DD[n] >= 1e9) return;
        var ex = px - SX[n], ey = py - SY[n], dd = Math.sqrt(ex * ex + ey * ey);
        if (dd < DD[c]) { DD[c] = dd; SX[c] = SX[n]; SY[c] = SY[n]; }
      }
      for (var pass = 0; pass < 2; pass++) {
        for (y = 0; y < ny; y++) {
          var py = y0 + y * GRID;
          for (x = 0; x < nx; x++) {
            c = y * nx + x; var px = x0 + x * GRID;
            if (du[c] >= R) continue; // already outside the closing: its own seed is exact
            if (x > 0) relax(c, c - 1, px, py);
            if (y > 0) { relax(c, c - nx, px, py); if (x > 0) relax(c, c - nx - 1, px, py); if (x < nx - 1) relax(c, c - nx + 1, px, py); }
          }
        }
        for (y = ny - 1; y >= 0; y--) {
          var py2 = y0 + y * GRID;
          for (x = nx - 1; x >= 0; x--) {
            c = y * nx + x; var px2 = x0 + x * GRID;
            if (du[c] >= R) continue;
            if (x < nx - 1) relax(c, c + 1, px2, py2);
            if (y < ny - 1) { relax(c, c + nx, px2, py2); if (x < nx - 1) relax(c, c + nx + 1, px2, py2); if (x > 0) relax(c, c + nx - 1, px2, py2); }
          }
        }
      }
      for (c = 0; c < N; c++) {
        var u = du[c];
        out[c] = u >= R ? u : Math.min(u, R - DD[c] + 0.5);
      }
    }

    var buffers = [];
    function renderGroup(g) {
      var bs = g.bodies;
      if (!bs.length) return;
      var maxK = 0, i, j;
      for (i = 0; i < bs.length; i++) for (j = i + 1; j < bs.length; j++) maxK = Math.max(maxK, pairK(pairOf(bs[i], bs[j])));
      var pad = Math.max(maxK / 4, R) + GRID * 4;
      var minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
      var geo = bs.map(function (b) {
        var hx = b.w * (1 + b.sx.x) / 2, hy = b.h * (1 + b.sy.x) / 2;
        minx = Math.min(minx, b.x - hx); maxx = Math.max(maxx, b.x + hx);
        miny = Math.min(miny, b.y - hy); maxy = Math.max(maxy, b.y + hy);
        var r = Math.min(b.rad, hx, hy);
        return { x: b.x, y: b.y, hx: hx, hy: hy, r4: [r * (1 - b.cornerS[0]), r * (1 - b.cornerS[1]), r * (1 - b.cornerS[2]), r * (1 - b.cornerS[3])] };
      });
      var x0 = Math.floor(minx - pad), y0 = Math.floor(miny - pad);
      var sig = geo.map(function (G) { return G.x.toFixed(2) + "," + G.y.toFixed(2) + "," + G.hx.toFixed(2) + "," + G.hy.toFixed(2) + "," + G.r4.map(function (v) { return v.toFixed(1); }).join(" "); }).join("|") + "|" + maxK.toFixed(2);
      for (i = 0; i < bs.length; i++) { sig += "," + bs[i].mapKey; for (j = i + 1; j < bs.length; j++) { var pp0 = pairOf(bs[i], bs[j]); sig += "," + pairK(pp0).toFixed(2) + "/" + fillOf(pp0).toFixed(3); } }
      if (sig === g.sig) {
        if (pointer) { g.spec.style.setProperty("--lg-mx", (pointer.x - g.x0) + "px"); g.spec.style.setProperty("--lg-my", (pointer.y - g.y0) + "px"); }
        return;
      }
      g.sig = sig; g.x0 = x0; g.y0 = y0;
      var nx = Math.ceil((maxx + pad - x0) / GRID) + 1, ny = Math.ceil((maxy + pad - y0) / GRID) + 1;
      var N = nx * ny;
      while (buffers.length < bs.length + 2) buffers.push(new Float32Array(0));
      for (i = 0; i < buffers.length; i++) if (buffers[i].length < N) buffers[i] = new Float32Array(N * 1.5 | 0);
      var d = buffers[bs.length], du = buffers[bs.length + 1];

      // 1. each piece, sampled near itself
      var reach = Math.max(maxK / 2, R * 2) + GRID * 2, regions = [];
      for (i = 0; i < bs.length; i++) {
        var G = geo[i], di = buffers[i];
        di.fill(1e4, 0, N);
        var ix0 = Math.max(0, Math.floor((G.x - G.hx - reach - x0) / GRID)), ix1 = Math.min(nx - 1, Math.ceil((G.x + G.hx + reach - x0) / GRID));
        var iy0 = Math.max(0, Math.floor((G.y - G.hy - reach - y0) / GRID)), iy1 = Math.min(ny - 1, Math.ceil((G.y + G.hy + reach - y0) / GRID));
        regions.push([ix0, ix1, iy0, iy1]);
        for (var yy = iy0; yy <= iy1; yy++) {
          var py = y0 + yy * GRID - G.y, row = yy * nx;
          for (var xx = ix0; xx <= ix1; xx++) di[row + xx] = sdBox4(x0 + xx * GRID - G.x, py, G.hx, G.hy, G.r4);
        }
      }
      // 2. the plain union
      for (var c = 0; c < N; c++) {
        var m = buffers[0][c];
        for (i = 1; i < bs.length; i++) if (buffers[i][c] < m) m = buffers[i][c];
        du[c] = m;
      }

      // 3. separators: until two pieces bond, a line down the middle of their gap
      //    keeps the fill from bridging them; it retracts as the bond fills in.
      var seps = [];
      for (i = 0; i < bs.length; i++) {
        for (j = i + 1; j < bs.length; j++) {
          var pr = pairOf(bs[i], bs[j]), P = geo[i], Q = geo[j];
          var gx = Math.abs(Q.x - P.x) - P.hx - Q.hx, gy = Math.abs(Q.y - P.y) - P.hy - Q.hy;
          if (Math.max(gx, gy) > 2 * R + GRID * 2) continue;
          var F = fillOf(pr);
          if (F >= 0.999) continue;
          var horiz = gx > gy, mline, lo, hi;
          if (horiz) {
            mline = P.x < Q.x ? (P.x + P.hx + Q.x - Q.hx) / 2 : (Q.x + Q.hx + P.x - P.hx) / 2;
            lo = Math.max(P.y - P.hy, Q.y - Q.hy); hi = Math.min(P.y + P.hy, Q.y + Q.hy);
          } else {
            mline = P.y < Q.y ? (P.y + P.hy + Q.y - Q.hy) / 2 : (Q.y + Q.hy + P.y - P.hy) / 2;
            lo = Math.max(P.x - P.hx, Q.x - Q.hx); hi = Math.min(P.x + P.hx, Q.x + Q.hx);
          }
          if (lo > hi) { var tmp = lo; lo = hi; hi = tmp; }
          var a0 = lo - R, a1 = hi + R, len = (a1 - a0) / 2 * (1 - F);
          seps.push([horiz, mline, a0, a0 + len], [horiz, mline, a1 - len, a1]);
        }
      }

      // 4. close the union with a disc of radius R: hollows get round fillets,
      //    flat runs stay perfectly flat, nothing bulges
      closeField(du, d, nx, ny, x0, y0, seps);

      // 5. before contact, facing edges reach toward each other (a small smooth blend)
      for (i = 0; i < bs.length; i++) {
        for (j = i + 1; j < bs.length; j++) {
          var k = pairK(pairOf(bs[i], bs[j]));
          if (k < 0.5) continue;
          var A = buffers[i], B = buffers[j], ra = regions[i], rb = regions[j];
          var qx0 = Math.max(ra[0], rb[0]), qx1 = Math.min(ra[1], rb[1]), qy0 = Math.max(ra[2], rb[2]), qy1 = Math.min(ra[3], rb[3]);
          var P2 = geo[i], Q2 = geo[j];
          var gx2 = Math.abs(Q2.x - P2.x) - P2.hx - Q2.hx, gy2 = Math.abs(Q2.y - P2.y) - P2.hy - Q2.hy;
          var hz = gx2 > gy2, l2, h2;
          if (hz) { l2 = Math.max(P2.y - P2.hy, Q2.y - Q2.hy); h2 = Math.min(P2.y + P2.hy, Q2.y + Q2.hy); }
          else { l2 = Math.max(P2.x - P2.hx, Q2.x - Q2.hx); h2 = Math.min(P2.x + P2.hx, Q2.x + Q2.hx); }
          var mid2 = (l2 + h2) / 2, hw = Math.abs(h2 - l2) / 2 + k, inv = 1 / (hw * hw);
          for (var y2 = qy0; y2 <= qy1; y2++) {
            for (var x2 = qx0, c2 = y2 * nx + qx0; x2 <= qx1; x2++, c2++) {
              var lat = (hz ? y0 + y2 * GRID : x0 + x2 * GRID) - mid2;
              var w1 = 1 - lat * lat * inv;
              if (w1 <= 0) continue;
              var s = smin(A[c2], B[c2], k * w1 * w1); // squared falloff: the bulge eases out, no crease
              if (s < d[c2]) d[c2] = s;
            }
          }
        }
      }

      var path = contour(d, nx, ny);
      var W = (nx - 1) * GRID, Hh = (ny - 1) * GRID;
      var gs = g.glass.style;
      gs.left = x0 + "px"; gs.top = y0 + "px"; gs.width = W + "px"; gs.height = Hh + "px";
      gs.clipPath = "path(evenodd, '" + path + "')";
      [g.rim, g.shadow].forEach(function (svg) {
        svg.style.left = x0 + "px"; svg.style.top = y0 + "px";
        svg.setAttribute("width", W); svg.setAttribute("height", Hh);
        svg.setAttribute("viewBox", "0 0 " + W + " " + Hh);
      });
      [g.maskPath, g.shadowPath, g.clipPath, g.glowPath, g.rimPath].forEach(function (pp) { pp.setAttribute("d", path); });
      g.spec.style.setProperty("--lg-mx", (pointer ? pointer.x - x0 : W * 0.28) + "px");
      g.spec.style.setProperty("--lg-my", (pointer ? pointer.y - y0 : 0) + "px");

      if (!refract) return;
      if (g.filterCount !== bs.length) buildGroupFilter(g);
      g.filter.setAttribute("x", "0"); g.filter.setAttribute("y", "0");
      g.filter.setAttribute("width", W); g.filter.setAttribute("height", Hh);
      bs.forEach(function (b, idx) {
        var G2 = geo[idx], fe = g.feImgs[idx];
        fe.setAttribute("x", (G2.x - G2.hx - x0).toFixed(2));
        fe.setAttribute("y", (G2.y - G2.hy - y0).toFixed(2));
        fe.setAttribute("width", (G2.hx * 2).toFixed(2));
        fe.setAttribute("height", (G2.hy * 2).toFixed(2));
        if (b.mapHref && fe.getAttribute("href") !== b.mapHref) fe.setAttribute("href", b.mapHref);
      });
      if (!g.filterOn) {
        gs.backdropFilter = "url(#" + g.id + "-f)";
        gs.webkitBackdropFilter = "url(#" + g.id + "-f)";
        g.filterOn = true;
      }
    }

    function render() {
      bodies.forEach(function (b) {
        ensureMap(b);
        // Layout size only changes when a resize target changes; the spring's
        // overshoot is a scale, so text never re-wraps mid-bounce.
        var lw = b.lw || b.w, lh = b.lh || b.h;
        if (b._lw !== lw) { b.el.style.width = lw + "px"; b._lw = lw; }
        if (b._lh !== lh) { b.el.style.height = lh + "px"; b._lh = lh; }
        // content deforms exactly as its part of the glass does: one body
        b.el.style.transform = "translate(" + (b.x - lw / 2).toFixed(2) + "px," + (b.y - lh / 2).toFixed(2) + "px) scale(" +
          (b.w / lw * (1 + b.sx.x)).toFixed(4) + "," + (b.h / lh * (1 + b.sy.x)).toFixed(4) + ")";
      });
      Object.keys(groups).forEach(function (n) { renderGroup(groups[n]); });
    }

    function tick(dt) {
      var busy = step(dt);
      render();
      running = busy;
      return busy;
    }
    function start() { if (!running) { running = true; wake(tick); } }

    container.addEventListener("pointermove", function (e) { pointer = local(e); start(); });
    container.addEventListener("pointerleave", function () { pointer = null; start(); });
    if (window.ResizeObserver) new ResizeObserver(function () { start(); }).observe(container);

    var api = {
      el: container,
      add: add,
      wake: start,
      onStep: function (fn) { hooks.push(fn); start(); },
      bodies: bodies,
      _bodyOf: bodyOf,
      _moveBlocked: moveBlocked,
      _pairOf: pairOf
    };
    container.__lgField = api;

    // adopt [data-magnetic] / [data-glass-box] children: measure all first, then lift them out of flow
    var initial = Array.prototype.slice.call(container.querySelectorAll(":scope > [data-magnetic], :scope > [data-glass-box]"));
    var cr0 = container.getBoundingClientRect();
    var rects = initial.map(function (el) { return el.getBoundingClientRect(); });
    initial.forEach(function (el, i) {
      var r = rects[i];
      var opts = { x: r.left - cr0.left + r.width / 2, y: r.top - cr0.top + r.height / 2, width: r.width, height: r.height };
      if (el.hasAttribute("data-resizable")) GlassBox(el, Object.assign(opts, { field: api, resizable: true }));
      else add(el, opts);
    });
    return api;
  }

  /* ================================================================
     GlassBox — THE glass box: one element that is glass + content,
     magnetic within its group, optionally resizable with a springy grip.
     ================================================================ */

  function GlassBox(el, options) {
    var o = Object.assign({ minWidth: 140, minHeight: 96, maxWidth: 640, maxHeight: 480 }, options || {});
    var field = o.field || MagneticField(o.container || el.parentElement);
    var handle = field.add(el, o);
    var b = handle._body;
    if (!o.resizable) return handle;
    if (b.resizer) return handle;
    b.resizer = true;

    var stiff = token(el, "liquid-stiffness", 520), damp = token(el, "liquid-damping", 15);
    var W = new Spring(b.w, stiff * 0.8, damp * 0.9), H = new Spring(b.h, stiff * 0.8, damp * 0.9);
    var grip = document.createElement("div");
    grip.className = "lg-resize-handle";
    grip.setAttribute("role", "separator");
    grip.setAttribute("aria-label", "Resize");
    grip.setAttribute("tabindex", "0");
    el.appendChild(grip);
    var drag = null, still = reducedMotion();

    function rubber(v, lo, hi) { // past a limit the glass stretches a quarter as far, then springs back
      if (v < lo) return lo - (lo - v) * 0.25;
      if (v > hi) return hi + (v - hi) * 0.25;
      return v;
    }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    function tick(dt) {
      W.step(dt); H.step(dt);
      if (still) { W.settle(); H.settle(); }
      var left = b.x - b.w / 2, top = b.y - b.h / 2;
      b.w = Math.max(40, W.x); b.h = Math.max(40, H.x);
      b.lw = Math.round(Math.max(40, W.t)); b.lh = Math.round(Math.max(40, H.t)); // text wraps to the target, never to the bounce
      b.x = left + b.w / 2; b.y = top + b.h / 2;
      b.g.bodies.forEach(function (c) { // grow into a neighbour: push it along, never overlap
        if (c === b) return;
        var ddx = c.x - b.x, ddy = c.y - b.y;
        var gx = Math.abs(ddx) - (b.w + c.w) / 2, gy = Math.abs(ddy) - (b.h + c.h) / 2;
        if (gx < -0.5 && gy < -0.5) {
          if (gx > gy) field._moveBlocked(c, c.x + (ddx < 0 ? gx : -gx), c.y);
          else field._moveBlocked(c, c.x, c.y + (ddy < 0 ? gy : -gy));
        }
      });
      var busy = !!drag || !W.resting() || !H.resting();
      b.resize = busy ? true : null;
      field.wake();
      return busy;
    }

    grip.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      drag = { x: e.clientX, y: e.clientY, w: W.t, h: H.t };
      grip.setPointerCapture(e.pointerId);
      el.classList.add("is-resizing");
      b.resize = true;
      wake(tick);
    });
    grip.addEventListener("pointermove", function (e) {
      if (!drag) return;
      W.t = rubber(drag.w + e.clientX - drag.x, o.minWidth, o.maxWidth);
      H.t = rubber(drag.h + e.clientY - drag.y, o.minHeight, o.maxHeight);
      wake(tick);
    });
    function end() {
      if (!drag) return;
      drag = null;
      el.classList.remove("is-resizing");
      W.t = clamp(W.t, o.minWidth, o.maxWidth);
      H.t = clamp(H.t, o.minHeight, o.maxHeight);
      wake(tick);
    }
    grip.addEventListener("pointerup", end);
    grip.addEventListener("pointercancel", end);
    grip.addEventListener("keydown", function (e) {
      var s = e.shiftKey ? 40 : 12;
      if (e.key === "ArrowRight") W.t = clamp(W.t + s, o.minWidth, o.maxWidth);
      else if (e.key === "ArrowLeft") W.t = clamp(W.t - s, o.minWidth, o.maxWidth);
      else if (e.key === "ArrowDown") H.t = clamp(H.t + s, o.minHeight, o.maxHeight);
      else if (e.key === "ArrowUp") H.t = clamp(H.t - s, o.minHeight, o.maxHeight);
      else return;
      e.preventDefault();
      b.resize = true;
      wake(tick);
    });

    handle.resizeTo = function (w, h) { W.t = clamp(w, o.minWidth, o.maxWidth); H.t = clamp(h, o.minHeight, o.maxHeight); b.resize = true; wake(tick); };
    return handle;
  }

  /* ================================================================
     LiquidToolbar — glass buttons that sit merged as one pill bar.
     Drag one out and it necks off into its own droplet; drop it near
     the bar and it flows back into place.
     ================================================================ */

  function LiquidToolbar(bar, options) {
    var o = Object.assign({ dockDistance: 48, undockDistance: 56 }, options || {});
    var container = o.container || bar.parentElement;
    var field = o.field || MagneticField(container);
    var group = o.group || "toolbar-" + ++uid;
    var items = Array.prototype.slice.call(bar.children);
    items.forEach(function (el) { el.classList.add("lg-toolbar__item"); }); // styled before measuring
    bar.style.display = "inline-flex"; bar.style.flexWrap = "nowrap"; bar.style.width = "max-content"; // one row
    var cr = container.getBoundingClientRect();
    var rects = items.map(function (el) { return el.getBoundingClientRect(); });
    var br = bar.getBoundingClientRect();
    var origin = { x: br.left - cr.left, y: br.top - cr.top + br.height / 2 };
    bar.classList.add("lg-toolbar");
    bar.setAttribute("role", "toolbar");
    if (o.label) bar.setAttribute("aria-label", o.label);

    // the bar becomes a pointer-transparent layer over the whole field, so its
    // items stay its children (toolbar semantics) while moving anywhere
    bar.style.position = "absolute";
    bar.style.left = "0"; bar.style.top = "0"; bar.style.right = "0"; bar.style.bottom = "0";
    bar.style.width = "auto"; bar.style.height = "auto"; bar.style.margin = "0"; bar.style.transform = "none";
    var docked = [];
    items.forEach(function (el, i) {
      var r = rects[i];
      var h = field.add(el, {
        group: group, variant: o.variant || "regular",
        x: r.left - cr.left + r.width / 2, y: r.top - cr.top + r.height / 2, width: r.width, height: r.height,
        radius: r.height / 2, dragThreshold: 6, keyboard: false,
        onDragEnd: function (b) { maybeDock(b); }
      });
      docked.push(h._body);
    });

    function slots() {
      var x = origin.x;
      docked.forEach(function (b) { b.anchor = { x: x + b.w / 2, y: origin.y }; x += b.w; });
    }
    function barBox() {
      var w = docked.reduce(function (s, b) { return s + b.w; }, 0), h = docked.length ? docked[0].h : 0;
      return { l: origin.x, r: origin.x + w, t: origin.y - h / 2, b: origin.y + h / 2 };
    }
    function maybeDock(b) {
      if (docked.indexOf(b) >= 0) return;
      var bb = barBox();
      var dx = Math.max(bb.l - (b.x + b.w / 2), 0, (b.x - b.w / 2) - bb.r);
      var dy = Math.max(bb.t - (b.y + b.h / 2), 0, (b.y - b.h / 2) - bb.b);
      if (Math.hypot(dx, dy) > o.dockDistance && docked.length) return;
      var i = 0;
      while (i < docked.length && docked[i].x < b.x) i++;
      docked.splice(i, 0, b);
      var p; docked.forEach(function (c) { if (c !== b) { p = field._pairOf(b, c); p.cool = false; } });
      slots();
      field.wake();
      if (o.onChange) o.onChange(order());
    }
    function order() { return docked.map(function (b) { return b.el; }); }

    // while a docked item is dragged far enough from its slot, it leaves the bar
    field.onStep(function () {
      var changed = false;
      for (var i = docked.length - 1; i >= 0; i--) {
        var b = docked[i];
        if (b.drag && b.anchor && Math.hypot(b.x - b.anchor.x, b.y - b.anchor.y) > o.undockDistance) {
          docked.splice(i, 1);
          b.anchor = null;
          changed = true;
        }
      }
      if (changed) { slots(); if (o.onChange) o.onChange(order()); }
      return false;
    });
    slots();

    return { el: bar, field: field, get order() { return order(); } };
  }

  /* ================================================================
     GlassButton — presses like a droplet, springs back with a bounce
     ================================================================ */

  function GlassButton(el, options) {
    var o = Object.assign({ variant: "regular" }, options || {});
    var glass = GlassCard(el, { variant: o.variant, bezel: o.bezel != null ? o.bezel : 14, refraction: o.refraction != null ? o.refraction : 46 });
    el.classList.add("lg-button");
    var stiff = token(el, "liquid-stiffness", 520), damp = token(el, "liquid-damping", 15);
    var sx = new Spring(0, stiff, damp), sy = new Spring(0, stiff, damp);
    var mx = new Spring(0, 260, 20), my = new Spring(0, 260, 20);
    var still = reducedMotion(), down = false;

    function tick(dt) {
      [sx, sy, mx, my].forEach(function (s) { s.step(dt); if (still) s.settle(); });
      el.style.transform = "translate(" + mx.x.toFixed(2) + "px," + my.x.toFixed(2) + "px) scale(" + (1 + sx.x).toFixed(4) + "," + (1 + sy.x).toFixed(4) + ")";
      return down || ![sx, sy, mx, my].every(function (s) { return s.resting(); });
    }
    function press() { down = true; sx.t = 0.06; sy.t = -0.1; wake(tick); }
    function release() {
      if (!down) return;
      down = false;
      sx.t = 0; sy.t = 0;
      sx.v -= 1.4; sy.v += 2.2; // rebound: taller, narrower, then settles
      wake(tick);
    }
    el.addEventListener("pointerdown", function (e) { if (e.button === 0) press(); });
    el.addEventListener("pointerup", release);
    el.addEventListener("pointerleave", function () { release(); mx.t = 0; my.t = 0; wake(tick); });
    el.addEventListener("pointercancel", release);
    el.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(); });
    el.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") release(); });
    el.addEventListener("blur", release);
    // hover: the drop leans toward the pointer, a few px at most
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      mx.t = Math.max(-5, Math.min(5, (e.clientX - r.left - r.width / 2) * 0.1));
      my.t = Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) * 0.14));
      wake(tick);
    });
    return { el: el, update: function (n) { Object.assign(o, n || {}); glass.update({ variant: o.variant }); }, destroy: glass.destroy };
  }

  /* ================================================================
     GlassSlider — a droplet thumb that stretches, overshoots and bounces
     ================================================================ */

  function GlassSlider(el, options) {
    var o = Object.assign({ min: 0, max: 100, step: 1, value: 50, label: "" }, options || {});
    el.classList.add("lg-slider");
    el.innerHTML = '<div class="lg-slider__track"><div class="lg-slider__fill"></div></div><div class="lg-slider__thumb"></div>';
    var track = el.querySelector(".lg-slider__track"), fill = el.querySelector(".lg-slider__fill"), thumb = el.querySelector(".lg-slider__thumb");
    el.setAttribute("role", "slider");
    el.setAttribute("tabindex", "0");
    if (o.label) el.setAttribute("aria-label", o.label);
    el.setAttribute("aria-valuemin", o.min);
    el.setAttribute("aria-valuemax", o.max);
    GlassCard(track, { variant: "regular", bezel: 4, refraction: 10, specular: false });
    GlassCard(thumb, { variant: "clear", bezel: 9, refraction: 16, dispersion: 0.02 });
    var stiff = token(el, "liquid-stiffness", 520), damp = token(el, "liquid-damping", 15);
    var pos = new Spring(0, stiff * 1.6, damp * 1.6);   // thumb position, 0..1 (may overshoot)
    var grow = new Spring(0, stiff, damp);               // 0 resting, 1 held
    var sq = new Spring(0, stiff, damp * 0.8);           // stretch along the track
    var value = o.value, frac = 0, over = 0, drag = null, still = reducedMotion();

    function snap(v) { return Math.max(o.min, Math.min(o.max, Math.round((v - o.min) / o.step) * o.step + o.min)); }
    function toFrac(v) { return (v - o.min) / (o.max - o.min); }
    function set(v, silent) {
      v = snap(v);
      var changed = v !== value;
      value = v;
      el.setAttribute("aria-valuenow", v);
      if (o.format) el.setAttribute("aria-valuetext", o.format(v));
      if (changed && !silent && o.onChange) o.onChange(v);
    }

    function tick(dt) {
      pos.t = frac + over; grow.t = drag ? 1 : 0;
      var lastX = pos.x;
      pos.step(dt); grow.step(dt);
      var vel = (pos.x - lastX) / dt; // track-widths per second
      sq.t = Math.max(-0.35, Math.min(0.35, vel * 0.06)) + Math.min(0.3, Math.abs(over) * 4);
      sq.step(dt);
      if (still) { pos.settle(); grow.settle(); sq.settle(); }
      var w = track.offsetWidth, p = Math.max(-0.04, Math.min(1.04, pos.x));
      var stretch = Math.abs(sq.x);
      var scale = 1 + grow.x * 0.42;
      thumb.style.transform = "translate(" + (p * w).toFixed(2) + "px,-50%) translateX(-50%) scale(" +
        (scale * (1 + stretch)).toFixed(4) + "," + (scale * (1 - stretch * 0.45)).toFixed(4) + ")";
      fill.style.width = (Math.max(0, Math.min(1, pos.x)) * 100).toFixed(2) + "%";
      return !!drag || !pos.resting() || !grow.resting() || !sq.resting();
    }

    function fromPointer(e) {
      var r = track.getBoundingClientRect();
      var f = (e.clientX - r.left) / r.width;
      over = f < 0 ? f * 0.12 : f > 1 ? (f - 1) * 0.12 : 0; // rubber-band past either end
      f = Math.max(0, Math.min(1, f));
      set(o.min + f * (o.max - o.min));
      frac = toFrac(value);
    }

    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      drag = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
      fromPointer(e);
      wake(tick);
    });
    el.addEventListener("pointermove", function (e) { if (drag) { fromPointer(e); wake(tick); } });
    function end() {
      if (!drag) return;
      drag = null; over = 0;
      el.classList.remove("is-dragging");
      wake(tick);
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("keydown", function (e) {
      var big = (o.max - o.min) / 10, v = value;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") v += o.step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") v -= o.step;
      else if (e.key === "PageUp") v += big;
      else if (e.key === "PageDown") v -= big;
      else if (e.key === "Home") v = o.min;
      else if (e.key === "End") v = o.max;
      else return;
      e.preventDefault();
      set(v);
      frac = toFrac(value);
      wake(tick);
    });

    set(o.value, true);
    frac = toFrac(value);
    pos.x = pos.t = frac;
    tick(1 / 60);
    if (window.ResizeObserver) new ResizeObserver(function () { wake(tick); }).observe(el);

    return {
      el: el,
      get value() { return value; },
      setValue: function (v) { set(v, true); frac = toFrac(value); wake(tick); }
    };
  }

  /* ================================================================
     Declarative mounting
     ================================================================ */

  function mountAll(root) {
    root = root || document;
    root.querySelectorAll("[data-liquid-field]").forEach(function (el) {
      if (!el.__lgField) MagneticField(el);
    });
    root.querySelectorAll("[data-glass-box]").forEach(function (el) {
      if (el.parentElement && !(el.parentElement.__lgField && el.parentElement.__lgField._bodyOf(el)))
        GlassBox(el, { resizable: el.hasAttribute("data-resizable") });
    });
    root.querySelectorAll("[data-liquid-toolbar]").forEach(function (el) {
      if (!el.__lg) el.__lg = LiquidToolbar(el, { label: el.getAttribute("aria-label") || "" });
    });
    root.querySelectorAll("[data-liquid-glass]").forEach(function (el) {
      if (el.__lg || el.closest(".lg-field")) return;
      el.__lg = GlassCard(el, { variant: el.getAttribute("data-liquid-glass") || "regular" });
    });
    root.querySelectorAll("[data-liquid-button]").forEach(function (el) {
      if (!el.__lg) el.__lg = GlassButton(el, { variant: el.getAttribute("data-liquid-button") || "regular" });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { mountAll(); });
  else setTimeout(mountAll, 0);

  window.LiquidGlass = {
    GlassCard: GlassCard,
    GlassBox: GlassBox,
    LiquidToolbar: LiquidToolbar,
    MagneticField: MagneticField,
    ResizableGlass: function (field, el, opts) { return GlassBox(el, Object.assign({}, opts, { field: field, resizable: true })); },
    GlassButton: GlassButton,
    GlassSlider: GlassSlider,
    mountAll: mountAll,
    canRefract: canRefract
  };
})();
