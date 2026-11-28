import React from "react";

/** Chat turn. `user` is a right-shifted pale-blue block; `assistant` is paper with a left ink rail. */
export function ChatBubble({ role = "assistant", author, time, children, bullets = [], style }) {
  const isUser = role === "user";
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", ...style }}>
      <div
        style={{
          maxWidth: "82%",
          background: isUser ? "var(--blue-050)" : "var(--paper-000)",
          border: "1px solid",
          borderColor: isUser ? "var(--blue-200)" : "var(--border-hairline)",
          borderLeft: isUser ? undefined : "var(--rail-w) solid var(--rail-accent)",
          borderRadius: "var(--radius-sketch-sm)",
          padding: "var(--space-3) var(--space-4)",
          boxShadow: isUser ? "none" : "var(--shadow-panel)",
        }}
      >
        {(author || time) && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
              marginBottom: "var(--space-2)",
              font: "var(--text-label)",
              fontSize: "var(--size-micro)",
              letterSpacing: "var(--track-micro)",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            <span>{author || (isUser ? "You" : "AI Analyst")}</span>
            {time ? <span style={{ color: "var(--text-faint)" }}>• {time}</span> : null}
          </div>
        )}
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--size-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)" }}>{children}</div>
        {bullets.length ? (
          <ul style={{ margin: "var(--space-3) 0 0", padding: 0, listStyle: "none", display: "grid", gap: "var(--space-2)" }}>
            {bullets.map((b, i) => (
              <li key={i} style={{ display: "flex", gap: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--size-small)", lineHeight: "var(--lh-snug)", color: "var(--text-body)" }}>
                <span aria-hidden="true" style={{ color: "var(--text-faint)" }}>·</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
