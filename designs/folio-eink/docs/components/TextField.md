# TextField

A single-line field drawn as one pen line to write on, with its label above and help below.

- No box: a stroke-pen underline in graphite-400 (3:1 on paper). On focus the line thickens to stroke-nib in ink-900 — the nib touching the page.
- Label is ui-label in ink-900; placeholder and help are ink-500. Keep the label visible; a placeholder is an example, never the label.
- Error: the line and help turn oxide, and the help text says how to fix it in plain words. Set `aria-invalid`.
- For more than one line use RuledArea.

The consumer provides the label, value, help text and validation.
