// A small "Home" pill on every page the Lively server serves outside the Library, so no page is a
// dead end. Not shown inside iframes (previews), in the desktop app (it adds its own bar), or on the
// Library itself. Lively ignores it as page content (data-lively-ui).
(() => {
  if (window.top !== window || /Electron\//.test(navigator.userAgent) || location.pathname.startsWith('/hub')) return;
  const add = () => {
    if (document.getElementById('lively-home-link')) return;
    const host = document.createElement('div');
    host.id = 'lively-home-link';
    host.setAttribute('data-lively-ui', '');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      a { position: fixed; left: 16px; bottom: 16px; z-index: 2147483645; display: inline-flex; align-items: center; gap: 6px;
        font: 600 13px/1 ui-sans-serif, system-ui, -apple-system, sans-serif; color: #fff; text-decoration: none;
        background: rgba(20,20,30,.78); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
        padding: 9px 13px 9px 10px; border-radius: 99px; box-shadow: inset 0 0 0 1px rgba(255,255,255,.16), 0 6px 20px rgba(0,0,0,.25);
        transition: background .2s, transform .2s; }
      a:hover { background: rgba(40,32,70,.9); transform: translateY(-1px); }
      a:focus-visible { outline: 2px solid #b29dff; outline-offset: 2px; }
      svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    </style><a href="/hub/#/" aria-label="Back to Lively home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10"/></svg>Home</a>`;
    document.documentElement.append(host);
  };
  if (document.body) add(); else addEventListener('DOMContentLoaded', add);
})();
