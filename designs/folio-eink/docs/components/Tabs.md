# Tabs

Underline tabs for switching views within one notebook, like section dividers.

- Labels in ui-label, ink-700; the selected tab turns ink-900 with a stroke-nib underline that sits on the hairline below the row. Tabs are space-6 apart, with no background or box.
- Switching content uses the ink reveal (`fo-reveal`, 420ms fade from a faint blur), never a slide.
- Use `role="tablist"`/`role="tab"` and `aria-selected`; arrow keys should move between tabs. Up to five tabs; more belongs in a side index.

The consumer provides the labels, panels and the selection state.
