Wrap every region of every screen in a `SketchPanel` — it is the only card in the system.

```jsx
<SketchPanel overline="Dataset profile // Visual schematic" title="Active Profile: [Bar Distribution]">
  <BarChart data={rows} />
</SketchPanel>
```

Set `tilt={false}` when panels sit shoulder-to-shoulder in a strict grid. `rail="accent"` for AI output blocks, `rail="user"` for the user's own message. `PanelLabel` is exported for overlines outside a panel header; write them uppercase with ` // ` between segments.
