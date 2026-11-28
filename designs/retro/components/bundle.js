/* @ds-bundle: {"format":4,"namespace":"Retro","components":[{"name":"Button"},{"name":"Card"},{"name":"Input"},{"name":"Badge"},{"name":"ProgressBar"},{"name":"Bubble"},{"name":"Loader"},{"name":"Animate"},{"name":"Navbar"},{"name":"Hero"},{"name":"Section"},{"name":"FeatureCard"},{"name":"PricingCard"},{"name":"Accordion"},{"name":"Modal"},{"name":"Toast"},{"name":"Footer"}]} */
(function () {
  var R = window.React, h = R.createElement;
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(" "); }
  function omit(p, keys) { var o = {}; for (var k in p) if (keys.indexOf(k) < 0) o[k] = p[k]; return o; }
  function reducedMotion() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }

  function Button(p) {
    var variant = p.variant || "primary", size = p.size || "md";
    var rest = omit(p, ["variant", "size", "className", "children", "as"]);
    var tag = p.as === "a" || p.href ? "a" : "button";
    return h(tag, Object.assign(tag === "button" ? { type: "button" } : { href: "#" }, rest, {
      className: cx("rt-btn rt-px", p.disabled ? null : "rt-raised", "rt-btn-" + variant, size !== "md" && "rt-btn-" + size, p.className)
    }), p.children);
  }

  function Card(p) {
    var rest = omit(p, ["title", "className", "children"]);
    return h("div", Object.assign({}, rest, { className: cx("rt-card rt-px rt-raised", p.className) }),
      p.title ? h("h3", { className: "rt-card-title" }, p.title) : null,
      h("div", { className: "rt-card-body" }, p.children));
  }

  var uid = 0;
  function Input(p) {
    var id = R.useMemo(function () { return p.id || "rt-in-" + (++uid); }, [p.id]);
    var ref = R.useRef(null);
    // replay the shake each time a different error appears, without remounting (keeps focus and value)
    R.useEffect(function () {
      var el = ref.current;
      if (!p.error || !el) return;
      el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
    }, [p.error]);
    var rest = omit(p, ["label", "hint", "error", "multiline", "className", "id"]);
    var ctl = h(p.multiline ? "textarea" : "input", Object.assign({}, rest, {
      id: id, ref: ref, className: "rt-input", "aria-invalid": p.error ? true : undefined,
      "aria-describedby": (p.hint || p.error) ? id + "-hint" : undefined
    }));
    return h("div", { className: cx("rt-field", p.error && "rt-field-error", p.className) },
      p.label ? h("label", { className: "rt-label", htmlFor: id }, p.label) : null,
      ctl,
      (p.error || p.hint) ? h("span", { className: "rt-hint", id: id + "-hint" }, p.error || p.hint) : null);
  }

  function Badge(p) {
    return h("span", { className: cx("rt-badge rt-px", p.tone && p.tone !== "neutral" && "rt-badge-" + p.tone, p.blink && "rt-anim-blink", p.className) }, p.children);
  }

  function ProgressBar(p) {
    var max = p.max || 100, segments = p.segments || 10;
    var v = Math.max(0, Math.min(max, p.value || 0));
    var on = Math.round((v / max) * segments), segs = [];
    var prev = R.useRef(0);
    var from = p.animated === false ? on : Math.min(prev.current, on);
    R.useEffect(function () { prev.current = on; }, [on]);
    for (var i = 0; i < segments; i++) {
      var lit = i < on;
      segs.push(h("span", {
        key: i,
        className: cx("rt-seg", lit && "rt-seg-on"),
        style: lit ? { "--i": Math.max(0, i - from), animationName: i < from ? "none" : undefined } : undefined
      }));
    }
    return h("div", { className: cx("rt-progress", p.className) },
      p.label ? h("div", { className: "rt-progress-head" }, h("span", null, p.label), h("span", null, Math.round((v / max) * 100) + "%")) : null,
      h("div", { className: cx("rt-track rt-px", p.tone && "rt-track-" + p.tone), role: "progressbar", "aria-valuemin": 0, "aria-valuemax": max, "aria-valuenow": v, "aria-label": p.label }, segs));
  }

  function useTypewriter(text, on, speed) {
    var full = typeof text === "string" ? text : null;
    var skip = !on || full === null || reducedMotion();
    var st = R.useState(skip ? (full || 0) : 0), n = st[0], setN = st[1];
    R.useEffect(function () {
      if (skip) return;
      setN(0);
      var i = 0, t = setInterval(function () { i++; setN(i); if (i >= full.length) clearInterval(t); }, speed || 40);
      return function () { clearInterval(t); };
    }, [full, skip, speed]);
    if (skip) return { shown: text, typing: false };
    return { shown: full.slice(0, n), typing: n < full.length };
  }

  function Bubble(p) {
    var tw = useTypewriter(p.children, p.typing, p.speed);
    return h("div", { className: cx("rt-bubble-wrap", p.side === "right" && "rt-right", p.className) },
      h("div", { className: "rt-bubble rt-px" },
        p.name ? h("span", { className: "rt-bubble-name" }, p.name) : null,
        p.typing && typeof p.children === "string"
          ? h(R.Fragment, null,
              h("span", { "aria-hidden": true }, tw.shown, tw.typing ? h("span", { className: "rt-cursor" }) : null),
              h("span", { className: "rt-sr" }, p.children))
          : p.children));
  }

  function Loader(p) {
    var label = p.label == null ? "Loading" : p.label;
    return h("span", { className: cx("rt-loader", p.tone && "rt-loader-" + p.tone, p.className), role: "status", "aria-live": "polite" },
      h("span", { className: "rt-loader-dots", "aria-hidden": true },
        [0, 1, 2].map(function (i) { return h("span", { key: i, className: "rt-loader-dot", style: { "--i": i } }); })),
      label ? h("span", null, label) : h("span", { className: "rt-sr" }, "Loading"));
  }

  var LOOPS = { bounce: 1, float: 1 };
  function Animate(p) {
    var type = p.type || "pop";
    var style = Object.assign({}, p.style);
    if (p.delay != null) style.animationDelay = p.delay + "ms";
    if (p.duration != null) style.animationDuration = p.duration + "ms";
    return h(p.as || "span", {
      key: p.replayKey,
      className: cx("rt-anim", "rt-anim-" + type, p.as === "div" && "rt-anim-block", (p.loop && !LOOPS[type]) && "rt-anim-loop", p.className),
      style: style
    }, p.children);
  }

  /* ───── Website elements ───── */
  function Navbar(p) {
    var st = R.useState(false), open = st[0], setOpen = st[1];
    var links = p.links || [];
    function linkEls(onClick) {
      return links.map(function (l, i) {
        return h("li", { key: i }, h("a", { className: "rt-nav-link", href: l.href || "#", "aria-current": l.active ? "page" : undefined, onClick: onClick }, l.label));
      });
    }
    var cta = p.cta ? h(Button, { as: "a", size: "sm", onClick: p.cta.onClick }, p.cta.label) : null;
    return h("header", { className: cx("rt-nav", open && "rt-open", p.className) },
      h("div", { className: "rt-container rt-nav-inner" },
        h("a", { className: "rt-nav-brand", href: p.brandHref || "#" }, p.brand || "Brand"),
        h("nav", { "aria-label": "Main", style: { marginLeft: "auto" } }, h("ul", { className: "rt-nav-links" }, linkEls())),
        cta ? h("span", { className: "rt-nav-cta" }, cta) : null,
        h("button", { className: "rt-icon-btn rt-px", "aria-label": open ? "Close menu" : "Open menu", "aria-expanded": open, onClick: function () { setOpen(!open); } }, h("span", { className: "rt-burger" }))),
      h("div", { className: "rt-nav-menu", hidden: !open },
        h("ul", { className: "rt-acc", style: { listStyle: "none", margin: 0, padding: 0 } }, linkEls(function () { setOpen(false); })),
        cta ? h("div", { className: "rt-anim rt-anim-pop" }, cta) : null));
  }

  function Hero(p) {
    return h("section", { className: cx("rt-hero", p.className) },
      h("div", { className: cx("rt-container rt-hero-inner", !p.art && "rt-solo") },
        h("div", null,
          p.eyebrow ? h("span", { className: "rt-eyebrow rt-anim rt-anim-drop" }, p.eyebrow) : null,
          h("h1", { className: "rt-hero-title rt-anim rt-anim-block rt-anim-wipe" }, p.title),
          p.subtitle ? h("p", { className: "rt-hero-sub rt-anim rt-anim-block rt-anim-pop", style: { animationDelay: "320ms", transformOrigin: "0 50%" } }, p.subtitle) : null,
          p.actions ? h("div", { className: "rt-actions rt-anim rt-anim-block rt-anim-pop", style: { animationDelay: "480ms", transformOrigin: "0 50%" } }, p.actions) : null),
        p.art ? h("div", { className: "rt-hero-art rt-anim rt-anim-block rt-anim-pop", style: { animationDelay: "240ms" } }, p.art) : null));
  }

  function Section(p) {
    var tone = p.tone || "plain";
    return h("section", { id: p.id, className: cx("rt-section", tone !== "plain" && "rt-section-" + tone, p.className) },
      h("div", { className: "rt-container" },
        (p.title || p.eyebrow || p.intro) ? h("div", { className: cx("rt-section-head", p.align !== "left" && "rt-center") },
          p.eyebrow ? h("span", { className: "rt-eyebrow" }, p.eyebrow) : null,
          p.title ? h("h2", { className: "rt-section-title" }, p.title) : null,
          p.intro ? h("p", { className: "rt-section-intro" }, p.intro) : null) : null,
        p.grid === false ? p.children : h("div", { className: "rt-grid" }, p.children)));
  }

  function FeatureCard(p) {
    return h("article", { className: cx("rt-feature rt-px rt-raised", p.tone && "rt-feature-" + p.tone, p.className) },
      h("div", { className: "rt-feature-icon", "aria-hidden": true }, p.icon || ""),
      h("h3", { className: "rt-feature-title" }, p.title),
      h("p", { className: "rt-feature-text" }, p.children));
  }

  function PricingCard(p) {
    return h("article", { className: cx("rt-price rt-px rt-raised", p.featured && "rt-price-featured", p.className) },
      p.featured ? h("span", { className: "rt-price-ribbon rt-anim rt-anim-float" }, h(Badge, { tone: "sun" }, p.ribbon || "Best value")) : null,
      h("div", { className: "rt-price-head" },
        h("h3", { className: "rt-price-name" }, p.name),
        h("div", null, h("span", { className: "rt-price-amount" }, p.price), p.period ? h("span", { className: "rt-price-period" }, p.period) : null)),
      h("div", { className: "rt-price-body" },
        p.description ? h("p", { style: { margin: 0 } }, p.description) : null,
        h("ul", { className: "rt-price-list" }, (p.features || []).map(function (f, i) { return h("li", { key: i }, f); })),
        p.cta ? h(Button, { variant: p.featured ? "primary" : "secondary", onClick: p.cta.onClick, href: p.cta.href, as: p.cta.href ? "a" : undefined, style: { alignSelf: "stretch", textAlign: "center" } }, p.cta.label) : null));
  }

  var accId = 0;
  function Accordion(p) {
    var base = R.useMemo(function () { return "rt-acc-" + (++accId); }, []);
    var st = R.useState(p.defaultOpen == null ? -1 : p.defaultOpen), open = st[0], setOpen = st[1];
    return h("div", { className: cx("rt-acc", p.className) }, (p.items || []).map(function (it, i) {
      var isOpen = open === i, bid = base + "-b" + i, pid = base + "-p" + i;
      return h("div", { key: i, className: cx("rt-acc-item rt-px", isOpen && "rt-acc-open") },
        h("h3", { style: { margin: 0 } }, h("button", { id: bid, className: "rt-acc-btn", "aria-expanded": isOpen, "aria-controls": pid, onClick: function () { setOpen(isOpen ? -1 : i); } },
          h("span", null, it.title), h("span", { className: "rt-acc-sign", "aria-hidden": true }))),
        h("div", { id: pid, role: "region", "aria-labelledby": bid, className: "rt-acc-panel", hidden: !isOpen }, isOpen ? h("div", null, it.content) : null));
    }));
  }

  function Modal(p) {
    var ref = R.useRef(null);
    R.useEffect(function () {
      if (!p.open) return;
      var prev = document.activeElement;
      var el = ref.current; if (el) { var f = el.querySelector("button, [href], input, textarea, select"); (f || el).focus(); }
      function key(e) {
        if (e.key === "Escape" && p.onClose) p.onClose();
        if (e.key === "Tab" && el) {
          var fs = el.querySelectorAll("button, [href], input, textarea, select"); if (!fs.length) return;
          var a = fs[0], z = fs[fs.length - 1];
          if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
          else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
        }
      }
      document.addEventListener("keydown", key);
      return function () { document.removeEventListener("keydown", key); if (prev && prev.focus) prev.focus(); };
    }, [p.open]);
    if (!p.open) return null;
    return h("div", { className: "rt-overlay", onMouseDown: function (e) { if (e.target === e.currentTarget && p.onClose) p.onClose(); } },
      h("div", { ref: ref, tabIndex: -1, role: "dialog", "aria-modal": true, "aria-labelledby": "rt-modal-title", className: "rt-modal rt-px rt-raised" },
        h("div", { className: "rt-modal-head" }, h("h2", { id: "rt-modal-title", className: "rt-modal-title" }, p.title),
          p.onClose ? h("button", { className: "rt-modal-x", "aria-label": "Close", onClick: p.onClose }, "X") : null),
        h("div", { className: "rt-modal-body" }, p.children),
        p.actions ? h("div", { className: "rt-modal-foot" }, p.actions) : null));
  }

  function Toast(p) {
    R.useEffect(function () {
      if (!p.duration || !p.onClose) return;
      var t = setTimeout(p.onClose, p.duration); return function () { clearTimeout(t); };
    }, [p.duration]);
    return h("div", { className: cx("rt-toast rt-px rt-raised", p.tone && "rt-toast-" + p.tone, p.className), role: p.tone === "cherry" ? "alert" : "status" },
      h("span", { className: "rt-toast-msg" }, p.children),
      p.onClose ? h("button", { className: "rt-modal-x", "aria-label": "Dismiss", onClick: p.onClose }, "X") : null);
  }

  function Footer(p) {
    return h("footer", { className: cx("rt-footer", p.className) },
      h("div", { className: "rt-container" },
        h("div", { className: "rt-footer-top" },
          h("div", null, h("a", { className: "rt-nav-brand", href: p.brandHref || "#" }, p.brand || "Brand"), p.note ? h("p", { className: "rt-footer-note" }, p.note) : null),
          (p.columns || []).map(function (c, i) {
            return h("nav", { key: i, className: "rt-footer-col", "aria-label": c.title }, h("h4", null, c.title),
              h("ul", null, c.links.map(function (l, j) { return h("li", { key: j }, h("a", { href: l.href || "#" }, l.label)); })));
          })),
        h("div", { className: "rt-footer-bottom" }, h("span", null, p.legal || ""), p.extra || null)));
  }

  window.Retro = Object.assign(window.Retro || {}, { Button: Button, Card: Card, Input: Input, Badge: Badge, ProgressBar: ProgressBar, Bubble: Bubble, Loader: Loader, Animate: Animate, Navbar: Navbar, Hero: Hero, Section: Section, FeatureCard: FeatureCard, PricingCard: PricingCard, Accordion: Accordion, Modal: Modal, Toast: Toast, Footer: Footer });
})();
