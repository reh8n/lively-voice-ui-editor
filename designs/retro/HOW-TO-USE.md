# Retro Design System — how to use

1. Open `example.html` in a browser to see a full landing page built with every website element. It loads React 18 from jsDelivr, so you need to be online.
2. To use it on your own site, include these in this order:
   ```html
   <link rel="stylesheet" href="tokens.css">
   <link rel="stylesheet" href="components/bundle.css">
   <script src="https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"></script>
   <script src="https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"></script>
   <script src="components/bundle.js"></script>
   ```
   Then use the components from `window.Retro` (Button, Navbar, Hero, Section, FeatureCard, PricingCard, Accordion, Modal, Toast, Footer, and more).
3. Dark mode follows the visitor's system setting. To force a theme, add `data-theme="dark"` or `data-theme="light"` to `<html>`.

## What's inside
- `tokens.css`: all colours, spacing, radii, shadows and font stacks as CSS variables (generated from `tokens.json`)
- `tokens.json`: the source tokens
- `components/`: `bundle.js` (components), `bundle.css` (styles, animations, Google Fonts import), `index.d.ts` (TypeScript types), and a folder per component with its guidelines (`README.md`) and a live preview (`preview.html`, which only renders inside the design system page)
- `README.md`: the brand book; `Motion.md`: animation rules; `Website.md`: how to build a page
