import React from "react";

export function Switch({ checked, defaultChecked, onChange, label, disabled = false, style }) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked === undefined ? inner : checked;
  const toggle = () => {
    if (disabled) return;
    if (checked === undefined) setInner(!on);
    onChange && onChange(!on);
  };
  return (
    <span
      role="switch"
      aria-checked={on}
      tabIndex={disabled ? -1 : 0}
      onClick={toggle}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(); } }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-2)",
        fontFamily: "var(--font-mono)",
        fontSize: "var(--size-small)",
        color: "var(--text-body)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        userSelect: "none",
        ...style,
      }}
    >
      <span
        style={{
          width: 34,
          height: 18,
          padding: 2,
          borderRadius: "var(--radius-pill)",
          background: on ? "var(--ink-800)" : "var(--surface-fill)",
          border: "1px solid",
          borderColor: on ? "var(--ink-800)" : "var(--border-default)",
          display: "inline-flex",
          justifyContent: on ? "flex-end" : "flex-start",
          transition: "var(--transition-control)",
        }}
      >
        <span style={{ width: 14, height: 14, borderRadius: "var(--radius-pill)", background: "var(--paper-000)", boxShadow: "var(--shadow-panel)" }} />
      </span>
      {label}
    </span>
  );
}
