import React from "react";

/** Prompt starter under the chat composer. Emoji glyph + short sentence-case label. */
export function SuggestionChip({ children, emoji, onClick, style }) {
  const [hover, setHover] = React.useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-2)",
        height: 32,
        padding: "0 12px",
        background: hover ? "var(--surface-sunken)" : "var(--paper-000)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-sketch-sm)",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--size-small)",
        color: "var(--text-body)",
        cursor: "pointer",
        whiteSpace: "nowrap",
        transition: "var(--transition-control)",
        ...style,
      }}
    >
      {emoji ? <span aria-hidden="true" style={{ fontSize: 13 }}>{emoji}</span> : null}
      {children}
    </button>
  );
}
