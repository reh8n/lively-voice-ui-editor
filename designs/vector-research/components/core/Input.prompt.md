Text field for URLs, tickers and search. Labels are uppercase mono overlines; the field itself is mono 14px.

```jsx
<Input id="url" label="Source URL" placeholder="https://youtube.com/watch?v=…" prefix={<i data-lucide="link"></i>} />
```

Focus draws a blue border plus `--focus-ring`. Pass `error` for the red state. `FieldLabel` is exported separately for custom controls.
