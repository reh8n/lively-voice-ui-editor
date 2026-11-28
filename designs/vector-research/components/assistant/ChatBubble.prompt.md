A single chat turn. User turns sit right in pale blue; assistant turns sit left on paper with a 3px ink rail.

```jsx
<ChatBubble role="user" time="10:42 AM">Analyzing Q3 growth metrics…</ChatBubble>
<ChatBubble time="10:42 AM" bullets={["Revenue vectors show stable upward trajectory."]}>
  Initialization complete. Processed 7 primary business vectors.
</ChatBubble>
```

Bullet markers are a mono `·` in `--text-faint`, never a disc or emoji.
