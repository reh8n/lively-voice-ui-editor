The standard action button — uppercase letterspaced mono label; use exactly one `primary` per panel.

```jsx
<Button variant="primary" trailing={<span>↵</span>}>Send</Button>
<Button variant="secondary" size="sm">Export JSON</Button>
```

Variants: `primary` (solid ink), `secondary` (paper + hairline border), `ghost` (toolbar), `accent` (pale blue), `danger` (red outline). Sizes `sm | md | lg`. Press state is a 1.5% scale-down, never a colour flash.
