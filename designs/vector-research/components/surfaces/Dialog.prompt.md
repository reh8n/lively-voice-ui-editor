Modal for source submission and destructive confirmations.

```jsx
<Dialog open={open} overline="Pipeline // Confirm" title="Re-run extraction?" onClose={close}
  footer={<><Button variant="ghost" onClick={close}>Cancel</Button><Button>Re-run</Button></>}>
  This discards the existing extraction for source #482.
</Dialog>
```

Scrim is `--overlay-scrim` with a 3px blur. The panel inside is a `lifted` SketchPanel.
