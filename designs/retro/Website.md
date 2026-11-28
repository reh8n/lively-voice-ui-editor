# Website

How to build a page with this system. Pages are a stack of full-width bands; each band holds a 1120px container (`.rt-container`, 32px gutters, 16px on phones).

## Page anatomy

1. **Navbar**: sticky, brand + up to 5 links + one CTA.
2. **Hero**: headline, subtitle, two buttons, pixel art on the right.
3. **Sections**: alternate `plain` and `sunken` bands, padded 64px top and bottom (`space-16`):
   - features: 3–4 FeatureCards
   - pricing: 2–4 PricingCards, exactly one `featured`
   - FAQ: an Accordion, with `grid={false}`
   - one `plum` call-to-action band near the end, at most
4. **Footer**: brand, link columns, legal line.

Toasts and Modals sit outside the flow: put a `div.rt-toast-dock` at the end of `<body>`.

## Example

```jsx
const { Navbar, Hero, Section, FeatureCard, PricingCard, Accordion, Footer, Button } = window.Retro;

<>
  <Navbar brand="Pixelpal" links={[{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }, { label: 'FAQ', href: '#faq' }]} cta={{ label: 'Play free' }} />
  <main>
    <Hero eyebrow="New: level 2" title={<>Build sites that <mark>feel like games</mark></>}
      subtitle="Pixel borders, arcade colours and sprite-timed motion."
      actions={<><Button size="lg">Get started</Button><Button variant="secondary" size="lg">See demo</Button></>} />
    <Section id="features" title="Everything you need" tone="sunken">
      <FeatureCard icon="A" title="Pixel borders">Notched 4px frames everywhere.</FeatureCard>
      <FeatureCard icon="B" title="Sprite motion" tone="sun">Frame-stepped and snappy.</FeatureCard>
      <FeatureCard icon="C" title="Two themes" tone="mint">Cream by day, plum-black by night.</FeatureCard>
    </Section>
    <Section id="pricing" title="Pick your plan">
      <PricingCard name="Starter" price="$0" period="/ month" features={['3 projects']} cta={{ label: 'Start free' }} />
      <PricingCard name="Pro" price="$12" period="/ month" featured features={['Unlimited projects']} cta={{ label: 'Go pro' }} />
    </Section>
    <Section id="faq" title="Questions" tone="sunken" grid={false}>
      <Accordion items={[{ title: 'Is there a free plan?', content: 'Yes.' }]} />
    </Section>
  </main>
  <Footer brand="Pixelpal" legal="© 2026 Pixelpal" columns={[{ title: 'Product', links: [{ label: 'Pricing', href: '#pricing' }] }]} />
</>
```

Load `components/bundle.css` and React 18 before `components/bundle.js`, and set the token variables on `:root` (or a theme class) so the light and dark themes apply.

## Rules for pages

- **One primary button per screen-height.** The Navbar CTA and the Hero primary should be the same action.
- **Motion budget:** the Hero plays its entrance once; below the fold, let only interactions move (hover lifts, accordion drops, toasts). At most one looping animation in view at a time, such as the featured plan's floating badge.
- **Headlines in the pixel face stay short:** hero 4–8 words, section titles 2–5. Everything longer goes in Space Mono.
- **Leave 8px of air** around every pixel-bordered element so its notched frame and shadow aren't clipped by `overflow: hidden` parents.
- **Responsive:** the breakpoint is 720px. Below it the Navbar becomes a hamburger, the Hero stacks, grids fall to one column and the Footer to two.
