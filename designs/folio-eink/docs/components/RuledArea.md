# RuledArea

A multi-line writing surface ruled like a notebook page, with a margin line on the left for annotations.

- Rules in rule-200 at a 29px pitch, matching the reading style's line height so each line of serif text sits on its rule. If you change the type size, set `--pitch` to the new line height.
- The margin is space-18 wide; its vertical hairline sits 16px inside it. Annotations and line marks live in the margin, never over the text.
- Placeholder in italic ink-500. Focus darkens the outline to graphite-400 — the rules themselves never change.
- Square corners (radius-0): it is a page, not a control.

The consumer provides the value and an accessible label (`aria-label` or a visible heading).
