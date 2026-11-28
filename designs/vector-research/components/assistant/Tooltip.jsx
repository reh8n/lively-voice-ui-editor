import React from "react";

/** Hover label. Wraps its child; shows an ink capsule on the chosen side. */
export function Tooltip({ children, label, side = "top", style }) {
  const [open, setOpen] = React.useState(false);
  const pos =
    side === "bottom" ? { top: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)" }
    : side === "left" ? { right: "calc(100% + 6px)", top: "50%", transform: "translateY(-50%)" }
    : side === "right" ? { left: "calc(100% + 6px)", top: "50%", transform: "translateY(-50%)" }
    : { bottom: "calc(100% + 6px)", left: "50%", transform: "translateX(-50%)" };
  return (
    <span
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      style={{ position: "relative", display: "inline-flex", ...style }}
    >
      {children}
      {open ? (
        <span
          role="tooltip"
          style={{
            position: "absolute",
            zIndex: 40,
            ...pos,
            padding: "5px 8px",
            background: "var(--surface-inverse)",
            color: "var(--text-inverse)",
            borderRadius: "var(--radius-xs)",
            fontFamily: "var(--font-mono)",
            fontSize: "var(--size-micro)",
            letterSpacing: "var(--track-label)",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
            boxShadow: "var(--shadow-panel)",
            pointerEvents: "none",
          }}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
