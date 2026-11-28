# Hero

The first screen of a page: optional eyebrow badge, a big pixel headline, a one-sentence subtitle, up to two buttons and an optional `art` slot on the right.

- On load it plays in sequence: eyebrow drops, headline wipes in left-to-right, art and subtitle pop, then buttons pop (about 0.8s in total).
- Wrap 1–3 words of the title in `<mark>` to set them on a plum highlight.
- Headline: 4–8 words. Subtitle: one sentence, at most two lines. One primary button, one secondary.
- `art` takes any node. Build it from pixel blocks and the Animate component; no photos or gradients. Without `art` the hero becomes a single centred-width column.
- Stacks to one column below 720px, and the headline drops to 28px.
