import React from "react";

const boxBase = {
  width: 16,
  height: 16,
  flex: "0 0 auto",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid var(--border-default)",
  background: "var(--paper-000)",
  fontFamily: "var(--font-mono)",
  fontSize: 11,
  lineHeight: 1,
  color: "var(--text-inverse)",
  transition: "var(--transition-control)",
};

const rowBase = {
  display: "inline-flex",
  alignItems: "center",
  gap: "var(--space-2)",
  fontFamily: "var(--font-mono)",
  fontSize: "var(--size-small)",
  color: "var(--text-body)",
  cursor: "pointer",
  userSelect: "none",
};

export function Checkbox({ checked, defaultChecked, onChange, label, disabled = false, style, ...rest }) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked === undefined ? inner : checked;
  return (
    <label style={{ ...rowBase, opacity: disabled ? 0.45 : 1, cursor: disabled ? "not-allowed" : "pointer", ...style }}>
      <input
        type="checkbox"
        checked={on}
        disabled={disabled}
        onChange={(e) => { if (checked === undefined) setInner(e.target.checked); onChange && onChange(e); }}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
        {...rest}
      />
      <span style={{ ...boxBase, borderRadius: "var(--radius-xs)", background: on ? "var(--ink-800)" : "var(--paper-000)", borderColor: on ? "var(--ink-800)" : "var(--border-default)" }}>
        {on ? "✓" : ""}
      </span>
      {label}
    </label>
  );
}

export function Radio({ checked, name, value, onChange, label, disabled = false, style, ...rest }) {
  return (
    <label style={{ ...rowBase, opacity: disabled ? 0.45 : 1, cursor: disabled ? "not-allowed" : "pointer", ...style }}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
        {...rest}
      />
      <span style={{ ...boxBase, borderRadius: "var(--radius-pill)", borderColor: checked ? "var(--ink-800)" : "var(--border-default)" }}>
        <span style={{ width: 8, height: 8, borderRadius: "var(--radius-pill)", background: checked ? "var(--ink-800)" : "transparent" }} />
      </span>
      {label}
    </label>
  );
}
