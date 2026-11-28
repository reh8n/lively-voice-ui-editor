# Liquid Glass: how to use this folder

- **Browse it:** open `index.html` in Chrome or Edge. Every component runs live there, with a dark/light toggle. Each preview also opens on its own from `components/<Name>/preview.html`.
- **Use it in a page:** load the three files, set a theme, and put the glass over something (it needs a backdrop to bend):

```html
<html data-theme="dark">
<link rel="stylesheet" href="liquid-glass/tokens.css">
<link rel="stylesheet" href="liquid-glass/components/bundle.css">
<script src="liquid-glass/components/bundle.js"></script>

<div class="lg-backdrop" data-liquid-field style="height:600px">
  <div class="lg-backdrop__globe"></div>
  <section data-glass-box="boxes" data-resizable
           style="position:absolute; left:40px; top:40px; width:260px; height:160px; padding:24px; border-radius:32px; overflow:hidden">
    Your content
  </section>
</div>
```

- **Components:** `GlassCard`, `GlassBox`, `LiquidToolbar`, `GlassButton`, `GlassSlider`. The usage rules are in each `components/<Name>/README.md`, the API is in `components/index.d.ts`, and the brand rules are in `README.md`.
- **Tokens:** `tokens.json` is the source. `tokens.css` is the same values as CSS variables, with themes `dark` and `light`.
- **Browsers:** refraction (the bending at the edges) renders in Chromium browsers. Safari and Firefox get frosted glass, but merging, necking and every bounce work everywhere.
- **Font:** Instrument Sans is bundled in `fonts/` (SIL Open Font License), so everything works offline.
