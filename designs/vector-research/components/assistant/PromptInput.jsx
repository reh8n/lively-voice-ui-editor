import React from "react";
import { Button } from "../core/Button.jsx";

/** Composer: text field plus the solid ink SEND button with its ↵ affordance. */
export function PromptInput({ value, defaultValue = "", onChange, onSubmit, placeholder = "Ask about a company, ticker or source…", disabled = false, sendLabel = "Send", style }) {
  const [inner, setInner] = React.useState(defaultValue);
  const [focus, setFocus] = React.useState(false);
  const text = value === undefined ? inner : value;
  const set = (v) => { if (value === undefined) setInner(v); onChange && onChange(v); };
  const submit = () => { if (!text.trim() || disabled) return; onSubmit && onSubmit(text); if (value === undefined) setInner(""); };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", ...style }}>
      <input
        value={text}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => set(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
        style={{
          flex: 1,
          minWidth: 0,
          height: "var(--control-h-lg)",
          padding: "0 var(--space-4)",
          background: "var(--paper-000)",
          border: "1px solid",
          borderColor: focus ? "var(--border-focus)" : "var(--border-default)",
          borderRadius: "var(--radius-sketch-sm)",
          boxShadow: focus ? "var(--focus-ring)" : "none",
          fontFamily: "var(--font-mono)",
          fontSize: "var(--size-body)",
          color: "var(--text-body)",
          outline: "none",
          transition: "var(--transition-control)",
        }}
      />
      <Button size="lg" onClick={submit} disabled={disabled || !text.trim()} trailing={<span aria-hidden="true" style={{ opacity: 0.7 }}>↵</span>}>
        {sendLabel}
      </Button>
    </div>
  );
}
