The system's default chart. Bars are outlined, never filled with colour; highlight one with `tone: "accent"`.

```jsx
<BarChart height={300} labelHeight={84} data={[{label:"Core Engagement",value:85},{label:"Burn Velocity",value:26}]} />
```

X labels rotate -40° from their right end so each one ends under its bar. Raise `labelHeight` if names are long enough to clip.

No legend, no animation, no colour scale — the axis labels carry the meaning. Wrap it in a `SketchPanel` with an overline like "Dataset profile // Visual schematic".
