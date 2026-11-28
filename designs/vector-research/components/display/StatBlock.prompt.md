Executive-summary metric. Lay 3 across a panel in a `display:grid` with `gap: var(--space-6)`.

```jsx
<StatBlock label="Model confidence" value="98.4%" meter={98.4} />
<StatBlock label="Anomalies flagged" value="3" caption="Requires sensitivity review" />
```

Format the value yourself, unit included. `meter` is optional and only meaningful for percentages.
