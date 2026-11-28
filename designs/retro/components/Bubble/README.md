# Bubble

A pixel speech bubble for tutorials, onboarding hints and chat-style messages. An optional `name` sits on top in the pixel face; the message is mono.

- `side="left"` (default) for the system or a guide character, `side="right"` for the user.
- Keep messages to one or two short sentences; break longer guidance into several bubbles.
- Bubbles pop in from their tail (4 frames). Pass `typing` to reveal a string message letter by letter with a blinking block cursor; `speed` is ms per character (default 40). Screen readers get the full message at once.
