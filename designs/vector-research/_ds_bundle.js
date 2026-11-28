/* @ds-bundle: {"format":4,"namespace":"VectorResearchDesignSystem_332178","components":[{"name":"ChatBubble","sourcePath":"components/assistant/ChatBubble.jsx"},{"name":"PromptInput","sourcePath":"components/assistant/PromptInput.jsx"},{"name":"SuggestionChip","sourcePath":"components/assistant/SuggestionChip.jsx"},{"name":"Toast","sourcePath":"components/assistant/Toast.jsx"},{"name":"Tooltip","sourcePath":"components/assistant/Tooltip.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"Checkbox","sourcePath":"components/core/Checkbox.jsx"},{"name":"Radio","sourcePath":"components/core/Checkbox.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"FieldLabel","sourcePath":"components/core/Input.jsx"},{"name":"Input","sourcePath":"components/core/Input.jsx"},{"name":"Select","sourcePath":"components/core/Select.jsx"},{"name":"Switch","sourcePath":"components/core/Switch.jsx"},{"name":"Badge","sourcePath":"components/display/Badge.jsx"},{"name":"BarChart","sourcePath":"components/display/BarChart.jsx"},{"name":"DataTable","sourcePath":"components/display/DataTable.jsx"},{"name":"StatBlock","sourcePath":"components/display/StatBlock.jsx"},{"name":"StatusDot","sourcePath":"components/display/StatusDot.jsx"},{"name":"Tag","sourcePath":"components/display/Tag.jsx"},{"name":"Annotation","sourcePath":"components/surfaces/Annotation.jsx"},{"name":"Dialog","sourcePath":"components/surfaces/Dialog.jsx"},{"name":"SketchPanel","sourcePath":"components/surfaces/SketchPanel.jsx"},{"name":"PanelLabel","sourcePath":"components/surfaces/SketchPanel.jsx"},{"name":"Tabs","sourcePath":"components/surfaces/Tabs.jsx"}],"sourceHashes":{"components/assistant/ChatBubble.jsx":"ba7830319db9","components/assistant/PromptInput.jsx":"304284d78a6d","components/assistant/SuggestionChip.jsx":"c114a1b9eba8","components/assistant/Toast.jsx":"f1a9acc23a96","components/assistant/Tooltip.jsx":"5fb9430a6c22","components/core/Button.jsx":"b5a18582deb7","components/core/Checkbox.jsx":"b4f3d5ec80b7","components/core/IconButton.jsx":"f0576697923e","components/core/Input.jsx":"3ac9917644b7","components/core/Select.jsx":"cfc1e28c0739","components/core/Switch.jsx":"b4762ae188b5","components/display/Badge.jsx":"32d2cc9b2c8b","components/display/BarChart.jsx":"b3738e5af6bb","components/display/DataTable.jsx":"f11389e14d13","components/display/StatBlock.jsx":"77660ba4c313","components/display/StatusDot.jsx":"293e4b530be2","components/display/Tag.jsx":"8b76bf549c16","components/surfaces/Annotation.jsx":"5cb996c75731","components/surfaces/Dialog.jsx":"274760918456","components/surfaces/SketchPanel.jsx":"cfa83fcd84fe","components/surfaces/Tabs.jsx":"3daa6e7cb522","ui_kits/research-platform/AddSourceScreen.jsx":"ace049948ac2","ui_kits/research-platform/AppShell.jsx":"ab66a7054d92","ui_kits/research-platform/CompanyScreen.jsx":"c6a12da6b351","ui_kits/research-platform/DashboardScreen.jsx":"2d49d7f599e7","ui_kits/research-platform/SourceScreen.jsx":"ceddad767312","ui_kits/research-platform/app.jsx":"99facc3e5de4","ui_kits/research-platform/data.jsx":"825465912f4a"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.VectorResearchDesignSystem_332178 = window.VectorResearchDesignSystem_332178 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/assistant/ChatBubble.jsx
try { (() => {
/** Chat turn. `user` is a right-shifted pale-blue block; `assistant` is paper with a left ink rail. */
function ChatBubble({
  role = "assistant",
  author,
  time,
  children,
  bullets = [],
  style
}) {
  const isUser = role === "user";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: "82%",
      background: isUser ? "var(--blue-050)" : "var(--paper-000)",
      border: "1px solid",
      borderColor: isUser ? "var(--blue-200)" : "var(--border-hairline)",
      borderLeft: isUser ? undefined : "var(--rail-w) solid var(--rail-accent)",
      borderRadius: "var(--radius-sketch-sm)",
      padding: "var(--space-3) var(--space-4)",
      boxShadow: isUser ? "none" : "var(--shadow-panel)"
    }
  }, (author || time) && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-2)",
      marginBottom: "var(--space-2)",
      font: "var(--text-label)",
      fontSize: "var(--size-micro)",
      letterSpacing: "var(--track-micro)",
      textTransform: "uppercase",
      color: "var(--text-muted)"
    }
  }, /*#__PURE__*/React.createElement("span", null, author || (isUser ? "You" : "AI Analyst")), time ? /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-faint)"
    }
  }, "\u2022 ", time) : null), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-body)",
      lineHeight: "var(--lh-body)",
      color: "var(--text-body)"
    }
  }, children), bullets.length ? /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: "var(--space-3) 0 0",
      padding: 0,
      listStyle: "none",
      display: "grid",
      gap: "var(--space-2)"
    }
  }, bullets.map((b, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    style: {
      display: "flex",
      gap: "var(--space-2)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      lineHeight: "var(--lh-snug)",
      color: "var(--text-body)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      color: "var(--text-faint)"
    }
  }, "\xB7"), /*#__PURE__*/React.createElement("span", null, b)))) : null));
}
Object.assign(__ds_scope, { ChatBubble });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/assistant/ChatBubble.jsx", error: String((e && e.message) || e) }); }

// components/assistant/SuggestionChip.jsx
try { (() => {
/** Prompt starter under the chat composer. Emoji glyph + short sentence-case label. */
function SuggestionChip({
  children,
  emoji,
  onClick,
  style
}) {
  const [hover, setHover] = React.useState(false);
  return /*#__PURE__*/React.createElement("button", {
    type: "button",
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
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
      ...style
    }
  }, emoji ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      fontSize: 13
    }
  }, emoji) : null, children);
}
Object.assign(__ds_scope, { SuggestionChip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/assistant/SuggestionChip.jsx", error: String((e && e.message) || e) }); }

// components/assistant/Toast.jsx
try { (() => {
const tones = {
  info: {
    bd: "var(--border-default)",
    accent: "var(--ink-700)"
  },
  success: {
    bd: "var(--green-100)",
    accent: "var(--green-500)"
  },
  warn: {
    bd: "var(--amber-100)",
    accent: "var(--amber-500)"
  },
  alert: {
    bd: "var(--red-100)",
    accent: "var(--red-500)"
  }
};

/** Transient pipeline notice. Rendered inline; position it yourself (fixed bottom-right in app shells). */
function Toast({
  title,
  children,
  tone = "info",
  onDismiss,
  style
}) {
  const t = tones[tone] || tones.info;
  return /*#__PURE__*/React.createElement("div", {
    role: "status",
    style: {
      display: "flex",
      alignItems: "flex-start",
      gap: "var(--space-3)",
      minWidth: 260,
      maxWidth: 380,
      padding: "var(--space-3) var(--space-4)",
      background: "var(--paper-000)",
      border: "1px solid " + t.bd,
      borderLeft: "var(--rail-w) solid " + t.accent,
      borderRadius: "var(--radius-sketch-sm)",
      boxShadow: "var(--shadow-panel-lift)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: "var(--text-label)",
      fontSize: "var(--size-micro)",
      letterSpacing: "var(--track-micro)",
      textTransform: "uppercase",
      color: t.accent
    }
  }, title), children ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-1)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      lineHeight: "var(--lh-snug)",
      color: "var(--text-body)"
    }
  }, children) : null), onDismiss ? /*#__PURE__*/React.createElement("span", {
    role: "button",
    "aria-label": "Dismiss",
    onClick: onDismiss,
    style: {
      cursor: "pointer",
      color: "var(--text-faint)",
      fontSize: "var(--size-small)"
    }
  }, "\u2715") : null);
}
Object.assign(__ds_scope, { Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/assistant/Toast.jsx", error: String((e && e.message) || e) }); }

// components/assistant/Tooltip.jsx
try { (() => {
/** Hover label. Wraps its child; shows an ink capsule on the chosen side. */
function Tooltip({
  children,
  label,
  side = "top",
  style
}) {
  const [open, setOpen] = React.useState(false);
  const pos = side === "bottom" ? {
    top: "calc(100% + 6px)",
    left: "50%",
    transform: "translateX(-50%)"
  } : side === "left" ? {
    right: "calc(100% + 6px)",
    top: "50%",
    transform: "translateY(-50%)"
  } : side === "right" ? {
    left: "calc(100% + 6px)",
    top: "50%",
    transform: "translateY(-50%)"
  } : {
    bottom: "calc(100% + 6px)",
    left: "50%",
    transform: "translateX(-50%)"
  };
  return /*#__PURE__*/React.createElement("span", {
    onMouseEnter: () => setOpen(true),
    onMouseLeave: () => setOpen(false),
    style: {
      position: "relative",
      display: "inline-flex",
      ...style
    }
  }, children, open ? /*#__PURE__*/React.createElement("span", {
    role: "tooltip",
    style: {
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
      pointerEvents: "none"
    }
  }, label) : null);
}
Object.assign(__ds_scope, { Tooltip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/assistant/Tooltip.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const base = {
  fontFamily: "var(--font-mono)",
  fontWeight: "var(--weight-semibold)",
  letterSpacing: "var(--track-label)",
  textTransform: "uppercase",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "var(--space-2)",
  border: "1px solid transparent",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  transition: "var(--transition-control), transform var(--dur-fast) var(--ease-standard)",
  whiteSpace: "nowrap"
};
const sizes = {
  sm: {
    height: "var(--control-h-sm)",
    padding: "0 12px",
    fontSize: "var(--size-micro)"
  },
  md: {
    height: "var(--control-h)",
    padding: "0 var(--control-pad-x)",
    fontSize: "var(--size-label)"
  },
  lg: {
    height: "var(--control-h-lg)",
    padding: "0 20px",
    fontSize: "var(--size-small)"
  }
};
const variants = {
  primary: {
    background: "var(--ink-800)",
    color: "var(--text-inverse)",
    borderColor: "var(--ink-800)",
    boxShadow: "var(--shadow-panel)"
  },
  secondary: {
    background: "var(--paper-000)",
    color: "var(--text-body)",
    borderColor: "var(--border-default)"
  },
  ghost: {
    background: "transparent",
    color: "var(--text-muted)",
    borderColor: "transparent"
  },
  accent: {
    background: "var(--blue-100)",
    color: "var(--blue-600)",
    borderColor: "var(--blue-200)"
  },
  danger: {
    background: "var(--paper-000)",
    color: "var(--red-500)",
    borderColor: "var(--red-500)"
  }
};
const hovers = {
  primary: {
    background: "var(--ink-900)",
    boxShadow: "var(--shadow-panel-lift)"
  },
  secondary: {
    borderColor: "var(--ink-700)",
    color: "var(--text-strong)"
  },
  ghost: {
    color: "var(--text-strong)",
    background: "var(--surface-sunken)"
  },
  accent: {
    background: "var(--blue-200)"
  },
  danger: {
    background: "var(--red-100)"
  }
};
function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  fullWidth = false,
  icon = null,
  trailing = null,
  type = "button",
  onClick,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const [down, setDown] = React.useState(false);
  return /*#__PURE__*/React.createElement("button", _extends({
    type: type,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setDown(false);
    },
    onMouseDown: () => setDown(true),
    onMouseUp: () => setDown(false),
    style: {
      ...base,
      ...sizes[size],
      ...variants[variant],
      ...(hover && !disabled ? hovers[variant] : null),
      width: fullWidth ? "100%" : undefined,
      transform: disabled ? "none" : down ? "scale(var(--press-scale))" : hover ? "translateY(-1px)" : "translateY(0)",
      opacity: disabled ? 0.45 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      ...style
    }
  }, rest), icon, children, trailing);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/assistant/PromptInput.jsx
try { (() => {
/** Composer: text field plus the solid ink SEND button with its ↵ affordance. */
function PromptInput({
  value,
  defaultValue = "",
  onChange,
  onSubmit,
  placeholder = "Ask about a company, ticker or source…",
  disabled = false,
  sendLabel = "Send",
  style
}) {
  const [inner, setInner] = React.useState(defaultValue);
  const [focus, setFocus] = React.useState(false);
  const text = value === undefined ? inner : value;
  const set = v => {
    if (value === undefined) setInner(v);
    onChange && onChange(v);
  };
  const submit = () => {
    if (!text.trim() || disabled) return;
    onSubmit && onSubmit(text);
    if (value === undefined) setInner("");
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-3)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: text,
    disabled: disabled,
    placeholder: placeholder,
    onChange: e => set(e.target.value),
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    onKeyDown: e => {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
    },
    style: {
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
      transition: "var(--transition-control)"
    }
  }), /*#__PURE__*/React.createElement(__ds_scope.Button, {
    size: "lg",
    onClick: submit,
    disabled: disabled || !text.trim(),
    trailing: /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true",
      style: {
        opacity: 0.7
      }
    }, "\u21B5")
  }, sendLabel));
}
Object.assign(__ds_scope, { PromptInput });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/assistant/PromptInput.jsx", error: String((e && e.message) || e) }); }

// components/core/Checkbox.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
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
  transition: "var(--transition-control)"
};
const rowBase = {
  display: "inline-flex",
  alignItems: "center",
  gap: "var(--space-2)",
  fontFamily: "var(--font-mono)",
  fontSize: "var(--size-small)",
  color: "var(--text-body)",
  cursor: "pointer",
  userSelect: "none"
};
function Checkbox({
  checked,
  defaultChecked,
  onChange,
  label,
  disabled = false,
  style,
  ...rest
}) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked === undefined ? inner : checked;
  return /*#__PURE__*/React.createElement("label", {
    style: {
      ...rowBase,
      opacity: disabled ? 0.45 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "checkbox",
    checked: on,
    disabled: disabled,
    onChange: e => {
      if (checked === undefined) setInner(e.target.checked);
      onChange && onChange(e);
    },
    style: {
      position: "absolute",
      opacity: 0,
      width: 0,
      height: 0
    }
  }, rest)), /*#__PURE__*/React.createElement("span", {
    style: {
      ...boxBase,
      borderRadius: "var(--radius-xs)",
      background: on ? "var(--ink-800)" : "var(--paper-000)",
      borderColor: on ? "var(--ink-800)" : "var(--border-default)"
    }
  }, on ? "✓" : ""), label);
}
function Radio({
  checked,
  name,
  value,
  onChange,
  label,
  disabled = false,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement("label", {
    style: {
      ...rowBase,
      opacity: disabled ? 0.45 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      ...style
    }
  }, /*#__PURE__*/React.createElement("input", _extends({
    type: "radio",
    name: name,
    value: value,
    checked: checked,
    disabled: disabled,
    onChange: onChange,
    style: {
      position: "absolute",
      opacity: 0,
      width: 0,
      height: 0
    }
  }, rest)), /*#__PURE__*/React.createElement("span", {
    style: {
      ...boxBase,
      borderRadius: "var(--radius-pill)",
      borderColor: checked ? "var(--ink-800)" : "var(--border-default)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: "var(--radius-pill)",
      background: checked ? "var(--ink-800)" : "transparent"
    }
  })), label);
}
Object.assign(__ds_scope, { Checkbox, Radio });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Checkbox.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const sizes = {
  sm: 28,
  md: 34,
  lg: 40
};
function IconButton({
  children,
  label,
  size = "md",
  variant = "ghost",
  disabled = false,
  onClick,
  style,
  ...rest
}) {
  const [hover, setHover] = React.useState(false);
  const [down, setDown] = React.useState(false);
  const px = sizes[size];
  const skin = variant === "solid" ? {
    background: "var(--ink-800)",
    color: "var(--text-inverse)",
    borderColor: "var(--ink-800)"
  } : variant === "outline" ? {
    background: "var(--paper-000)",
    color: "var(--text-body)",
    borderColor: "var(--border-default)"
  } : {
    background: hover ? "var(--surface-sunken)" : "transparent",
    color: "var(--text-muted)",
    borderColor: "transparent"
  };
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    "aria-label": label,
    title: label,
    disabled: disabled,
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => {
      setHover(false);
      setDown(false);
    },
    onMouseDown: () => setDown(true),
    onMouseUp: () => setDown(false),
    style: {
      width: px,
      height: px,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      border: "1px solid",
      borderRadius: "var(--radius-sm)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.45 : 1,
      transition: "var(--transition-control), transform var(--dur-fast) var(--ease-standard)",
      transform: disabled ? "none" : down ? "scale(var(--press-scale))" : hover ? "translateY(-1px)" : "translateY(0)",
      ...skin,
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/core/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function FieldLabel({
  children,
  htmlFor,
  hint
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginBottom: "var(--label-gap)"
    }
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: htmlFor,
    style: {
      font: "var(--text-label)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase",
      color: "var(--text-muted)"
    }
  }, children), hint ? /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-micro)",
      color: "var(--text-faint)"
    }
  }, hint) : null);
}
function Input({
  value,
  defaultValue,
  onChange,
  placeholder,
  label,
  hint,
  error,
  disabled = false,
  type = "text",
  size = "md",
  prefix = null,
  suffix = null,
  id,
  style,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const h = size === "sm" ? "var(--control-h-sm)" : size === "lg" ? "var(--control-h-lg)" : "var(--control-h)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      ...style
    }
  }, label ? /*#__PURE__*/React.createElement(FieldLabel, {
    htmlFor: id,
    hint: hint
  }, label) : null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-2)",
      height: h,
      padding: "0 var(--control-pad-x)",
      background: disabled ? "var(--surface-sunken)" : "var(--paper-000)",
      border: "1px solid",
      borderColor: error ? "var(--red-500)" : focus ? "var(--border-focus)" : "var(--border-default)",
      borderRadius: "var(--radius-sm)",
      boxShadow: focus ? "var(--focus-ring)" : "none",
      transition: "var(--transition-control)"
    }
  }, prefix ? /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-faint)",
      display: "inline-flex"
    }
  }, prefix) : null, /*#__PURE__*/React.createElement("input", _extends({
    id: id,
    type: type,
    value: value,
    defaultValue: defaultValue,
    onChange: onChange,
    placeholder: placeholder,
    disabled: disabled,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    style: {
      flex: 1,
      minWidth: 0,
      border: "none",
      outline: "none",
      background: "transparent",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-body)",
      color: "var(--text-body)"
    }
  }, rest)), suffix ? /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-faint)",
      display: "inline-flex"
    }
  }, suffix) : null), error ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-1)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-micro)",
      color: "var(--red-500)"
    }
  }, error) : null);
}
Object.assign(__ds_scope, { FieldLabel, Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Input.jsx", error: String((e && e.message) || e) }); }

// components/core/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Select({
  value,
  defaultValue,
  onChange,
  options = [],
  label,
  hint,
  disabled = false,
  size = "md",
  id,
  style,
  ...rest
}) {
  const [focus, setFocus] = React.useState(false);
  const h = size === "sm" ? "var(--control-h-sm)" : size === "lg" ? "var(--control-h-lg)" : "var(--control-h)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      ...style
    }
  }, label ? /*#__PURE__*/React.createElement(__ds_scope.FieldLabel, {
    htmlFor: id,
    hint: hint
  }, label) : null, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: id,
    value: value,
    defaultValue: defaultValue,
    onChange: onChange,
    disabled: disabled,
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    style: {
      width: "100%",
      height: h,
      padding: "0 34px 0 var(--control-pad-x)",
      appearance: "none",
      background: disabled ? "var(--surface-sunken)" : "var(--paper-000)",
      border: "1px solid",
      borderColor: focus ? "var(--border-focus)" : "var(--border-default)",
      borderRadius: "var(--radius-sm)",
      boxShadow: focus ? "var(--focus-ring)" : "none",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-body)",
      color: "var(--text-body)",
      outline: "none",
      cursor: disabled ? "not-allowed" : "pointer",
      transition: "var(--transition-control)"
    }
  }, rest), options.map(o => {
    const opt = typeof o === "string" ? {
      value: o,
      label: o
    } : o;
    return /*#__PURE__*/React.createElement("option", {
      key: opt.value,
      value: opt.value
    }, opt.label);
  })), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      position: "absolute",
      right: 12,
      top: "50%",
      transform: "translateY(-50%)",
      color: "var(--text-faint)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      pointerEvents: "none"
    }
  }, "\u25BE")));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Select.jsx", error: String((e && e.message) || e) }); }

// components/core/Switch.jsx
try { (() => {
function Switch({
  checked,
  defaultChecked,
  onChange,
  label,
  disabled = false,
  style
}) {
  const [inner, setInner] = React.useState(!!defaultChecked);
  const on = checked === undefined ? inner : checked;
  const toggle = () => {
    if (disabled) return;
    if (checked === undefined) setInner(!on);
    onChange && onChange(!on);
  };
  return /*#__PURE__*/React.createElement("span", {
    role: "switch",
    "aria-checked": on,
    tabIndex: disabled ? -1 : 0,
    onClick: toggle,
    onKeyDown: e => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggle();
      }
    },
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--space-2)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      color: "var(--text-body)",
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.45 : 1,
      userSelect: "none",
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 34,
      height: 18,
      padding: 2,
      borderRadius: "var(--radius-pill)",
      background: on ? "var(--ink-800)" : "var(--surface-fill)",
      border: "1px solid",
      borderColor: on ? "var(--ink-800)" : "var(--border-default)",
      display: "inline-flex",
      justifyContent: on ? "flex-end" : "flex-start",
      transition: "var(--transition-control)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 14,
      height: 14,
      borderRadius: "var(--radius-pill)",
      background: "var(--paper-000)",
      boxShadow: "var(--shadow-panel)"
    }
  })), label);
}
Object.assign(__ds_scope, { Switch });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Switch.jsx", error: String((e && e.message) || e) }); }

// components/display/Badge.jsx
try { (() => {
const tones = {
  neutral: {
    bg: "var(--surface-fill)",
    fg: "var(--text-muted)",
    bd: "var(--border-hairline)"
  },
  ink: {
    bg: "var(--ink-800)",
    fg: "var(--text-inverse)",
    bd: "var(--ink-800)"
  },
  accent: {
    bg: "var(--blue-100)",
    fg: "var(--blue-600)",
    bd: "var(--blue-200)"
  },
  success: {
    bg: "var(--green-100)",
    fg: "var(--green-500)",
    bd: "var(--green-100)"
  },
  warn: {
    bg: "var(--amber-100)",
    fg: "var(--amber-500)",
    bd: "var(--amber-100)"
  },
  alert: {
    bg: "var(--red-100)",
    fg: "var(--red-500)",
    bd: "var(--red-100)"
  }
};
function Badge({
  children,
  tone = "neutral",
  style
}) {
  const t = tones[tone] || tones.neutral;
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--space-1)",
      height: 20,
      padding: "0 7px",
      background: t.bg,
      color: t.fg,
      border: "1px solid " + t.bd,
      borderRadius: "var(--radius-xs)",
      font: "var(--text-label)",
      fontSize: "var(--size-micro)",
      letterSpacing: "var(--track-micro)",
      textTransform: "uppercase",
      ...style
    }
  }, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/display/BarChart.jsx
try { (() => {
/** Outlined bar chart: pale fill, 1px ink stroke, rotated x labels — matches the reference schematic. */
function BarChart({
  data = [],
  max,
  height = 300,
  ticks = 5,
  yUnit = "",
  labelHeight = 84,
  style
}) {
  const top = max ?? Math.ceil(Math.max(1, ...data.map(d => d.value)) / 20) * 20;
  const rows = Array.from({
    length: ticks + 1
  }, (_, i) => Math.round(top / ticks * (ticks - i)));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-2)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 34,
      height,
      position: "relative",
      flex: "0 0 auto"
    }
  }, rows.map((r, i) => /*#__PURE__*/React.createElement("span", {
    key: r + "-" + i,
    style: {
      position: "absolute",
      right: 0,
      top: i / ticks * 100 + "%",
      transform: "translateY(-50%)",
      fontSize: "var(--size-micro)",
      color: "var(--chart-label)"
    }
  }, r, yUnit))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      height,
      borderLeft: "1px solid var(--chart-stroke)",
      borderBottom: "1px solid var(--chart-stroke)"
    }
  }, rows.slice(0, -1).map((r, i) => /*#__PURE__*/React.createElement("span", {
    key: "g" + i,
    style: {
      position: "absolute",
      left: 0,
      right: 0,
      top: i / ticks * 100 + "%",
      borderTop: "1px solid var(--chart-axis)"
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "absolute",
      inset: 0,
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "space-around",
      padding: "0 10px"
    }
  }, data.map(d => /*#__PURE__*/React.createElement("div", {
    key: d.label,
    title: d.label + ": " + d.value,
    style: {
      width: "62%",
      maxWidth: 46,
      height: Math.max(1, d.value / top * 100) + "%",
      background: d.tone === "accent" ? "var(--blue-100)" : "var(--chart-fill)",
      borderTop: "1px solid var(--chart-stroke)",
      borderLeft: "1px solid var(--chart-stroke)",
      borderRight: "1px solid var(--chart-stroke)"
    }
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-around",
      padding: "0 10px",
      height: labelHeight
    }
  }, data.map(d => /*#__PURE__*/React.createElement("span", {
    key: d.label + "-l",
    style: {
      width: "62%",
      maxWidth: 46,
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement("span", {
    title: d.label,
    style: {
      position: "absolute",
      right: "50%",
      top: 10,
      fontSize: "var(--size-micro)",
      lineHeight: 1,
      color: "var(--chart-label)",
      whiteSpace: "nowrap",
      textAlign: "right",
      transform: "rotate(-40deg)",
      transformOrigin: "right top"
    }
  }, d.label)))))));
}
Object.assign(__ds_scope, { BarChart });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/BarChart.jsx", error: String((e && e.message) || e) }); }

// components/display/DataTable.jsx
try { (() => {
/** Hairline data table: uppercase column heads, 1px row rules, no zebra striping. */
function DataTable({
  columns = [],
  rows = [],
  onRowClick,
  empty = "No records",
  style
}) {
  const [hover, setHover] = React.useState(-1);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width: "100%",
      overflowX: "auto",
      ...style
    }
  }, /*#__PURE__*/React.createElement("table", {
    style: {
      width: "100%",
      borderCollapse: "collapse",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)"
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, columns.map(c => /*#__PURE__*/React.createElement("th", {
    key: c.key,
    style: {
      textAlign: c.align || "left",
      padding: "0 var(--space-4) var(--space-2) 0",
      borderBottom: "1px solid var(--border-default)",
      font: "var(--text-label)",
      fontSize: "var(--size-micro)",
      letterSpacing: "var(--track-micro)",
      textTransform: "uppercase",
      color: "var(--text-muted)",
      whiteSpace: "nowrap",
      width: c.width
    }
  }, c.label)))), /*#__PURE__*/React.createElement("tbody", null, rows.length === 0 ? /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: columns.length,
    style: {
      padding: "var(--space-6) 0",
      color: "var(--text-faint)",
      textAlign: "center"
    }
  }, empty)) : rows.map((r, i) => /*#__PURE__*/React.createElement("tr", {
    key: r.id ?? i,
    onClick: () => onRowClick && onRowClick(r),
    onMouseEnter: () => setHover(i),
    onMouseLeave: () => setHover(-1),
    style: {
      background: hover === i && onRowClick ? "var(--surface-sunken)" : "transparent",
      cursor: onRowClick ? "pointer" : "default",
      transition: "background-color var(--dur-fast) var(--ease-standard)"
    }
  }, columns.map(c => /*#__PURE__*/React.createElement("td", {
    key: c.key,
    style: {
      textAlign: c.align || "left",
      padding: "var(--space-3) var(--space-4) var(--space-3) 0",
      borderBottom: "1px solid var(--border-hairline)",
      color: c.strong ? "var(--text-strong)" : "var(--text-body)",
      fontWeight: c.strong ? "var(--weight-semibold)" : "var(--weight-regular)",
      verticalAlign: "middle"
    }
  }, c.render ? c.render(r) : r[c.key])))))));
}
Object.assign(__ds_scope, { DataTable });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/DataTable.jsx", error: String((e && e.message) || e) }); }

// components/display/StatBlock.jsx
try { (() => {
/** Big-number metric with uppercase overline, optional meter bar and caption. */
function StatBlock({
  label,
  value,
  caption,
  meter,
  tone = "ink",
  size = "md",
  style
}) {
  const color = tone === "accent" ? "var(--blue-600)" : tone === "muted" ? "var(--text-muted)" : "var(--text-strong)";
  const fs = size === "lg" ? "var(--size-metric-lg)" : size === "sm" ? "var(--size-h1)" : "var(--size-metric)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      font: "var(--text-label)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase",
      color: "var(--text-muted)",
      marginBottom: "var(--space-2)"
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontWeight: "var(--weight-bold)",
      fontSize: fs,
      lineHeight: 1,
      color,
      letterSpacing: "var(--track-tight)"
    }
  }, value), meter !== undefined && meter !== null ? /*#__PURE__*/React.createElement("div", {
    style: {
      height: 4,
      marginTop: "var(--space-3)",
      background: "var(--surface-fill)",
      borderRadius: "var(--radius-pill)",
      overflow: "hidden"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: Math.max(0, Math.min(100, meter)) + "%",
      height: "100%",
      background: "var(--ink-700)"
    }
  })) : null, caption ? /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-2)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      color: "var(--text-muted)",
      lineHeight: "var(--lh-snug)"
    }
  }, caption) : null);
}
Object.assign(__ds_scope, { StatBlock });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/StatBlock.jsx", error: String((e && e.message) || e) }); }

// components/display/StatusDot.jsx
try { (() => {
const colors = {
  ok: "var(--status-ok)",
  warn: "var(--status-warn)",
  alert: "var(--status-alert)",
  idle: "var(--ink-300)"
};
function StatusDot({
  state = "ok",
  label,
  pulse = false,
  style
}) {
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--space-2)",
      font: "var(--text-label)",
      fontSize: "var(--size-micro)",
      letterSpacing: "var(--track-micro)",
      textTransform: "uppercase",
      color: "var(--text-muted)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: "var(--radius-pill)",
      background: colors[state] || colors.idle,
      boxShadow: pulse ? "0 0 0 3px color-mix(in oklab, " + (colors[state] || colors.idle) + " 22%, transparent)" : "none"
    }
  }), label);
}
Object.assign(__ds_scope, { StatusDot });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/StatusDot.jsx", error: String((e && e.message) || e) }); }

// components/display/Tag.jsx
try { (() => {
function Tag({
  children,
  active = false,
  onClick,
  onRemove,
  icon = null,
  style
}) {
  const [hover, setHover] = React.useState(false);
  const interactive = !!onClick;
  return /*#__PURE__*/React.createElement("span", {
    onClick: onClick,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--space-2)",
      height: 26,
      padding: "0 10px",
      background: active ? "var(--ink-800)" : hover && interactive ? "var(--surface-sunken)" : "var(--paper-000)",
      color: active ? "var(--text-inverse)" : "var(--text-body)",
      border: "1px solid",
      borderColor: active ? "var(--ink-800)" : "var(--border-default)",
      borderRadius: "var(--radius-sketch-sm)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      cursor: interactive ? "pointer" : "default",
      transition: "var(--transition-control)",
      ...style
    }
  }, icon, children, onRemove ? /*#__PURE__*/React.createElement("span", {
    role: "button",
    "aria-label": "Remove",
    onClick: e => {
      e.stopPropagation();
      onRemove();
    },
    style: {
      cursor: "pointer",
      opacity: 0.55,
      fontSize: "var(--size-micro)"
    }
  }, "\u2715") : null);
}
Object.assign(__ds_scope, { Tag });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Tag.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Annotation.jsx
try { (() => {
/** Handwritten margin note — the brand's one non-mono voice. Used for analyst asides and chart callouts. */
function Annotation({
  children,
  size = "md",
  tone = "ink",
  arrow = null,
  style
}) {
  const fs = size === "sm" ? 16 : size === "lg" ? 24 : "var(--size-hand)";
  const color = tone === "accent" ? "var(--blue-600)" : tone === "muted" ? "var(--text-muted)" : "var(--text-body)";
  return /*#__PURE__*/React.createElement("span", {
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--space-2)",
      fontFamily: "var(--font-hand)",
      fontSize: fs,
      lineHeight: 1.25,
      color,
      transform: "rotate(-1.2deg)",
      ...style
    }
  }, children, arrow ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      opacity: 0.7
    }
  }, arrow) : null);
}
Object.assign(__ds_scope, { Annotation });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Annotation.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/SketchPanel.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/** The hand-drawn panel: uneven radius, hairline border, a faint offset second stroke, soft paper lift. */
function SketchPanel({
  children,
  title,
  overline,
  actions,
  padding,
  tilt = true,
  lifted = false,
  rail = null,
  style,
  ...rest
}) {
  const railColor = rail === "user" ? "var(--rail-user)" : rail === "accent" ? "var(--rail-accent)" : null;
  return /*#__PURE__*/React.createElement("div", _extends({
    style: {
      position: "relative",
      background: "var(--surface-panel)",
      border: "1px solid var(--border-hairline)",
      borderRadius: "var(--radius-sketch)",
      boxShadow: lifted ? "var(--shadow-panel-lift)" : "var(--shadow-panel)",
      transform: tilt ? "rotate(var(--rotate-sketch))" : "none",
      borderLeft: railColor ? "var(--rail-w) solid " + railColor : undefined,
      padding: padding || "var(--panel-pad)",
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true",
    style: {
      position: "absolute",
      inset: 2,
      border: "1px solid var(--ink-050)",
      borderRadius: "var(--radius-sketch-sm)",
      transform: "rotate(0.35deg)",
      pointerEvents: "none",
      opacity: 0.9
    }
  }), (overline || title || actions) && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative",
      marginBottom: "var(--space-4)"
    }
  }, overline ? /*#__PURE__*/React.createElement(PanelLabel, null, overline) : null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "var(--space-4)",
      marginTop: overline ? "var(--space-1)" : 0
    }
  }, title ? /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      font: "var(--text-heading)",
      color: "var(--text-strong)",
      letterSpacing: "var(--track-tight)"
    }
  }, title) : /*#__PURE__*/React.createElement("span", null), actions ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-2)"
    }
  }, actions) : null)), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative"
    }
  }, children));
}

/** Uppercase letterspaced overline. Segments are joined with " // " by convention. */
function PanelLabel({
  children,
  tone = "muted",
  style
}) {
  const color = tone === "accent" ? "var(--text-accent)" : tone === "strong" ? "var(--text-body)" : "var(--text-muted)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      font: "var(--text-label)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase",
      color,
      ...style
    }
  }, children);
}
Object.assign(__ds_scope, { SketchPanel, PanelLabel });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/SketchPanel.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Dialog.jsx
try { (() => {
function Dialog({
  open = true,
  title,
  overline,
  children,
  footer,
  onClose,
  width = 520
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "fixed",
      inset: 0,
      zIndex: 60,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "var(--space-6)",
      background: "var(--overlay-scrim)",
      backdropFilter: "var(--blur-scrim)"
    },
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    onClick: e => e.stopPropagation(),
    style: {
      width,
      maxWidth: "100%"
    }
  }, /*#__PURE__*/React.createElement(__ds_scope.SketchPanel, {
    lifted: true,
    overline: overline,
    title: title,
    actions: onClose ? /*#__PURE__*/React.createElement(__ds_scope.IconButton, {
      label: "Close",
      onClick: onClose
    }, "\u2715") : null
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-body)",
      lineHeight: "var(--lh-body)",
      color: "var(--text-body)"
    }
  }, children), footer ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "var(--space-2)",
      marginTop: "var(--space-6)",
      paddingTop: "var(--space-4)",
      borderTop: "1px solid var(--border-hairline)"
    }
  }, footer) : null)));
}
Object.assign(__ds_scope, { Dialog });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Dialog.jsx", error: String((e && e.message) || e) }); }

// components/surfaces/Tabs.jsx
try { (() => {
function Tabs({
  tabs = [],
  value,
  defaultValue,
  onChange,
  style
}) {
  const first = tabs.length ? typeof tabs[0] === "string" ? tabs[0] : tabs[0].value : null;
  const [inner, setInner] = React.useState(defaultValue ?? first);
  const active = value === undefined ? inner : value;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-5)",
      borderBottom: "1px solid var(--border-hairline)",
      ...style
    }
  }, tabs.map(t => {
    const tab = typeof t === "string" ? {
      value: t,
      label: t
    } : t;
    const on = tab.value === active;
    return /*#__PURE__*/React.createElement("button", {
      key: tab.value,
      type: "button",
      onClick: () => {
        if (value === undefined) setInner(tab.value);
        onChange && onChange(tab.value);
      },
      style: {
        appearance: "none",
        background: "none",
        border: "none",
        borderBottom: "2px solid " + (on ? "var(--ink-800)" : "transparent"),
        padding: "0 0 9px",
        marginBottom: -1,
        font: "var(--text-label)",
        letterSpacing: "var(--track-label)",
        textTransform: "uppercase",
        color: on ? "var(--text-strong)" : "var(--text-muted)",
        cursor: "pointer",
        transition: "var(--transition-control)",
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-2)"
      }
    }, tab.label, tab.count !== undefined ? /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: "var(--size-micro)",
        color: "var(--text-faint)"
      }
    }, "[", tab.count, "]") : null);
  }));
}
Object.assign(__ds_scope, { Tabs });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/surfaces/Tabs.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/AddSourceScreen.jsx
try { (() => {
const {
  SketchPanel,
  PanelLabel,
  Input,
  Select,
  Switch,
  Checkbox,
  Button,
  Badge,
  StatusDot,
  DataTable,
  Dialog,
  Annotation
} = window.VectorResearchDesignSystem_332178;
function AddSourceScreen({
  onSubmitted,
  onOpenSource
}) {
  const [url, setUrl] = React.useState("");
  const [confirm, setConfirm] = React.useState(false);
  const [err, setErr] = React.useState("");
  const submit = () => {
    if (!/^https?:\/\/.+/.test(url.trim())) {
      setErr("Enter a full http(s) URL");
      return;
    }
    setErr("");
    setConfirm(true);
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHead, {
    overline: "Ingest // Source submission",
    title: "Add Source"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1.1fr",
      gap: "var(--panel-gap)",
      alignItems: "start"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "New source // YouTube",
    title: "Submit a video URL",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(Input, {
    id: "u",
    label: "Source URL",
    placeholder: "https://youtube.com/watch?v=\u2026",
    value: url,
    error: err,
    onChange: e => setUrl(e.target.value),
    prefix: /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "\u26D3")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(Select, {
    id: "t",
    label: "Source type",
    options: ["youtube", "article", "filing"]
  }), /*#__PURE__*/React.createElement(Select, {
    id: "p",
    label: "Extraction provider",
    options: [{
      value: "anthropic",
      label: "anthropic"
    }, {
      value: "openai",
      label: "openai"
    }]
  })), /*#__PURE__*/React.createElement(Input, {
    id: "c",
    label: "Attach to company",
    hint: "optional",
    placeholder: "leave blank to resolve later"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--space-3)",
      paddingTop: "var(--space-2)"
    }
  }, /*#__PURE__*/React.createElement(Switch, {
    defaultChecked: true,
    label: "Whisper fallback when no captions exist"
  }), /*#__PURE__*/React.createElement(Checkbox, {
    defaultChecked: true,
    label: "Run AI extraction after transcription"
  }), /*#__PURE__*/React.createElement(Checkbox, {
    label: "Flag for human review before export"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-2)",
      paddingTop: "var(--space-2)"
    }
  }, /*#__PURE__*/React.createElement(Button, {
    onClick: submit
  }, "Queue scrape"), /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    onClick: () => {
      setUrl("");
      setErr("");
    }
  }, "Clear")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: "var(--size-micro)",
      color: "var(--text-faint)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase"
    }
  }, "POST /sources/youtube \u2192 BackgroundTasks"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--panel-gap)"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Pipeline // Job queue",
    tilt: false
  }, /*#__PURE__*/React.createElement(DataTable, {
    rows: window.SOURCES,
    onRowClick: r => onOpenSource(r),
    columns: [{
      key: "id",
      label: "ID",
      width: 52
    }, {
      key: "title",
      label: "Video",
      strong: true
    }, {
      key: "method",
      label: "Method"
    }, {
      key: "state",
      label: "State",
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: r.state === "done" ? "success" : r.state === "processing" ? "warn" : "neutral"
      }, r.state)
    }]
  })), /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Pipeline // Stages",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--space-3)"
    }
  }, [["Fetch captions", "ok", "youtube-transcript-api"], ["Whisper fallback", "idle", "yt-dlp → whisper, only when captions absent"], ["Write transcript file", "ok", "data/transcripts/{source_id}.json"], ["AI extraction", "warn", "provider-agnostic Extractor"], ["Persist rows", "idle", "companies · events · extractions"]].map(([name, state, note]) => /*#__PURE__*/React.createElement("div", {
    key: name,
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(StatusDot, {
    state: state,
    label: name
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: "auto",
      fontSize: "var(--size-micro)",
      color: "var(--text-faint)"
    }
  }, note)))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-5)"
    }
  }, /*#__PURE__*/React.createElement(Annotation, null, "captions first \u2014 whisper is expensive"))))), /*#__PURE__*/React.createElement(Dialog, {
    open: confirm,
    overline: "Pipeline // Confirm",
    title: "Queue this source?",
    onClose: () => setConfirm(false),
    footer: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Button, {
      variant: "ghost",
      onClick: () => setConfirm(false)
    }, "Cancel"), /*#__PURE__*/React.createElement(Button, {
      onClick: () => {
        setConfirm(false);
        setUrl("");
        onSubmitted();
      }
    }, "Queue scrape"))
  }, "The scrape runs as a background task. Transcription falls back to Whisper if the video has no captions, then extraction runs with the selected provider."));
}
Object.assign(window, {
  AddSourceScreen
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/AddSourceScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/AppShell.jsx
try { (() => {
const DS = window.VectorResearchDesignSystem_332178;
const {
  PanelLabel,
  StatusDot,
  Tag
} = DS;
function AppShell({
  view,
  onNav,
  children,
  toast
}) {
  const navs = [{
    id: "dashboard",
    label: "Dataset"
  }, {
    id: "add",
    label: "Ingest"
  }, {
    id: "company",
    label: "Companies"
  }, {
    id: "source",
    label: "Sources"
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: "100%",
      background: "var(--grid-bg)"
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-8)",
      padding: "0 var(--page-pad)",
      height: 62,
      background: "var(--paper-000)",
      borderBottom: "1px solid var(--border-hairline)",
      position: "sticky",
      top: 0,
      zIndex: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-3)"
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/logo-emboss.png",
    alt: "",
    style: {
      width: 30,
      height: 30,
      objectFit: "cover",
      borderRadius: "50%"
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontWeight: "var(--weight-bold)",
      fontSize: "var(--size-h3)",
      color: "var(--text-strong)",
      letterSpacing: "var(--track-tight)"
    }
  }, "Market Signal Research")), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: "flex",
      gap: "var(--space-5)",
      marginLeft: "auto"
    }
  }, navs.map(n => /*#__PURE__*/React.createElement("button", {
    key: n.id,
    type: "button",
    onClick: () => onNav(n.id),
    style: {
      appearance: "none",
      background: "none",
      border: "none",
      borderBottom: "2px solid " + (view === n.id ? "var(--ink-800)" : "transparent"),
      padding: "20px 0 18px",
      font: "var(--text-label)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase",
      color: view === n.id ? "var(--text-strong)" : "var(--text-muted)",
      cursor: "pointer"
    }
  }, n.label))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(StatusDot, {
    state: "ok",
    label: "API 8000",
    pulse: true
  }), /*#__PURE__*/React.createElement(Tag, null, "local"))), /*#__PURE__*/React.createElement("main", {
    style: {
      padding: "var(--page-pad)",
      maxWidth: 1240,
      margin: "0 auto"
    }
  }, children), /*#__PURE__*/React.createElement("div", {
    style: {
      position: "fixed",
      right: "var(--page-pad)",
      bottom: "var(--page-pad)",
      display: "grid",
      gap: "var(--space-2)",
      zIndex: 40
    }
  }, toast));
}
function PageHead({
  overline,
  title,
  right
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "space-between",
      gap: "var(--space-6)",
      marginBottom: "var(--panel-gap)"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PanelLabel, null, overline), /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: "4px 0 0",
      fontFamily: "var(--font-mono)",
      fontWeight: "var(--weight-bold)",
      fontSize: "var(--size-display)",
      color: "var(--text-strong)",
      letterSpacing: "var(--track-tight)"
    }
  }, title)), right);
}
Object.assign(window, {
  AppShell,
  PageHead
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/AppShell.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/CompanyScreen.jsx
try { (() => {
const {
  SketchPanel,
  PanelLabel,
  StatBlock,
  Badge,
  Tag,
  Button,
  DataTable,
  Tabs,
  Annotation,
  Tooltip,
  IconButton
} = window.VectorResearchDesignSystem_332178;
function CompanyScreen({
  company,
  onBack,
  onOpenSource
}) {
  const c = company || window.COMPANIES[1];
  const [tab, setTab] = React.useState("events");
  const events = [{
    id: 1,
    type: c.outcome,
    roi: c.roi,
    window: c.window,
    summary: "Margin inversion after fixed-rate contracts",
    conf: c.confidence
  }, {
    id: 2,
    type: "unknown",
    roi: "—",
    window: "2023 Q2",
    summary: "Attempted refinance; outcome unresolved in sources",
    conf: 0.44
  }];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHead, {
    overline: "Company // " + (c.ticker !== "—" ? c.ticker : "unlisted"),
    title: c.name,
    right: /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: "var(--space-2)"
      }
    }, /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: onBack
    }, "Back to dataset"), /*#__PURE__*/React.createElement(Tooltip, {
      label: "Re-run extraction"
    }, /*#__PURE__*/React.createElement(IconButton, {
      label: "Re-run",
      variant: "outline"
    }, "\u21BB")), /*#__PURE__*/React.createElement(Button, null, "Export JSON"))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1.5fr 1fr",
      gap: "var(--panel-gap)",
      alignItems: "start"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--panel-gap)"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-3)",
      alignItems: "center",
      flexWrap: "wrap"
    }
  }, window.outcomeBadge(c.outcome), /*#__PURE__*/React.createElement(Badge, {
    tone: "accent"
  }, c.sources, " sources"), /*#__PURE__*/React.createElement(Badge, null, c.industry), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: "auto",
      fontSize: "var(--size-micro)",
      color: "var(--text-faint)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase"
    }
  }, c.window)), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: "var(--space-4) 0 0",
      fontSize: "var(--size-body)",
      lineHeight: "var(--lh-body)",
      color: "var(--text-body)",
      maxWidth: "var(--max-prose)"
    }
  }, window.EXTRACTION.summary), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-5)"
    }
  }, /*#__PURE__*/React.createElement(Tabs, {
    value: tab,
    onChange: setTab,
    tabs: [{
      value: "events",
      label: "Events",
      count: events.length
    }, {
      value: "sources",
      label: "Sources",
      count: c.sources
    }, {
      value: "causes",
      label: "Causes"
    }]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-4)"
    }
  }, tab === "events" ? /*#__PURE__*/React.createElement(DataTable, {
    rows: events,
    columns: [{
      key: "type",
      label: "Type",
      render: r => window.outcomeBadge(r.type)
    }, {
      key: "summary",
      label: "Summary",
      strong: true
    }, {
      key: "window",
      label: "Timeframe"
    }, {
      key: "roi",
      label: "ROI",
      align: "right"
    }, {
      key: "conf",
      label: "Conf",
      align: "right",
      render: r => r.conf.toFixed(2)
    }]
  }) : tab === "sources" ? /*#__PURE__*/React.createElement(DataTable, {
    rows: window.SOURCES.filter(s => s.company === c.name),
    onRowClick: onOpenSource,
    columns: [{
      key: "id",
      label: "ID",
      width: 52
    }, {
      key: "title",
      label: "Video",
      strong: true
    }, {
      key: "channel",
      label: "Channel"
    }, {
      key: "method",
      label: "Method",
      render: r => /*#__PURE__*/React.createElement(Badge, {
        tone: r.method === "whisper" ? "ink" : "neutral"
      }, r.method)
    }],
    empty: "No sources attached yet"
  }) : /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: 0,
      padding: 0,
      listStyle: "none",
      display: "grid",
      gap: "var(--space-3)"
    }
  }, window.EXTRACTION.causes.map((x, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    style: {
      display: "flex",
      gap: "var(--space-3)",
      fontSize: "var(--size-small)",
      lineHeight: "var(--lh-snug)",
      color: "var(--text-body)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-faint)"
    }
  }, String(i + 1).padStart(2, "0")), /*#__PURE__*/React.createElement("span", null, x)))))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--panel-gap)"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Confidence // Extraction",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--space-6)"
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Extraction confidence",
    value: (c.confidence * 100).toFixed(0) + "%",
    meter: c.confidence * 100
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Reported ROI",
    value: c.roi,
    caption: "Window " + c.window,
    size: "sm"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PanelLabel, null, "Provenance"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-2)",
      fontSize: "var(--size-small)",
      color: "var(--text-muted)",
      lineHeight: "var(--lh-loose)"
    }
  }, "model_used: ", window.EXTRACTION.model_used, /*#__PURE__*/React.createElement("br", null), "reviewed: false", /*#__PURE__*/React.createElement("br", null), "export: /export/data?company=", c.id)))), /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Review // Queue",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-2)",
      flexWrap: "wrap"
    }
  }, /*#__PURE__*/React.createElement(Tag, {
    active: true
  }, "Needs review"), /*#__PURE__*/React.createElement(Tag, null, "ROI unverified"), /*#__PURE__*/React.createElement(Tag, {
    onRemove: () => {}
  }, "Single source")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(Annotation, {
    arrow: "\u2198"
  }, "cross-check against filings later"))))));
}
Object.assign(window, {
  CompanyScreen
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/CompanyScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/DashboardScreen.jsx
try { (() => {
const {
  SketchPanel,
  PanelLabel,
  Annotation,
  StatBlock,
  BarChart,
  DataTable,
  Badge,
  Tag,
  Input,
  Select,
  Button
} = window.VectorResearchDesignSystem_332178;
function outcomeBadge(o) {
  return /*#__PURE__*/React.createElement(Badge, {
    tone: o === "success" ? "success" : o === "failure" ? "alert" : "neutral"
  }, o);
}
function DashboardScreen({
  onOpenCompany,
  onNav
}) {
  const [q, setQ] = React.useState("");
  const [outcome, setOutcome] = React.useState("all");
  const rows = window.COMPANIES.filter(c => (outcome === "all" || c.outcome === outcome) && (q.trim() === "" || (c.name + " " + c.industry + " " + c.ticker).toLowerCase().includes(q.toLowerCase())));
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHead, {
    overline: "Dataset // Labeled outcomes",
    title: "Research Dataset",
    right: /*#__PURE__*/React.createElement(Button, {
      onClick: () => onNav("add")
    }, "Add source")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1.55fr 1fr",
      gap: "var(--panel-gap)",
      alignItems: "start"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--panel-gap)"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Search // Companies & events",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-3)",
      alignItems: "flex-end"
    }
  }, /*#__PURE__*/React.createElement(Input, {
    id: "q",
    label: "Query",
    placeholder: "company, ticker, cause\u2026",
    value: q,
    onChange: e => setQ(e.target.value),
    prefix: /*#__PURE__*/React.createElement("span", {
      "aria-hidden": "true"
    }, "\u2315")
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 190
    }
  }, /*#__PURE__*/React.createElement(Select, {
    id: "o",
    label: "Outcome",
    value: outcome,
    onChange: e => setOutcome(e.target.value),
    options: [{
      value: "all",
      label: "all"
    }, "success", "failure", "unknown"]
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-2)",
      marginTop: "var(--space-4)",
      flexWrap: "wrap"
    }
  }, ["ROI > 100%", "Has transcript", "Confidence > 0.8", "Reviewed"].map(t => /*#__PURE__*/React.createElement(Tag, {
    key: t,
    onClick: () => {}
  }, t))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-5)"
    }
  }, /*#__PURE__*/React.createElement(DataTable, {
    rows: rows,
    onRowClick: r => onOpenCompany(r),
    columns: [{
      key: "name",
      label: "Company",
      strong: true
    }, {
      key: "industry",
      label: "Industry"
    }, {
      key: "outcome",
      label: "Outcome",
      render: r => outcomeBadge(r.outcome)
    }, {
      key: "roi",
      label: "ROI",
      align: "right"
    }, {
      key: "sources",
      label: "Src",
      align: "right"
    }],
    empty: "No companies match that query"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-4)",
      fontSize: "var(--size-micro)",
      letterSpacing: "var(--track-label)",
      textTransform: "uppercase",
      color: "var(--text-faint)"
    }
  }, rows.length, " of ", window.COMPANIES.length, " records \xB7 tsvector full-text")), /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Dataset profile // Visual schematic",
    title: "Active Profile: [Bar Distribution]",
    tilt: false
  }, /*#__PURE__*/React.createElement(BarChart, {
    height: 230,
    data: window.VECTORS
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--panel-gap)"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Executive summary // System metrics",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "var(--space-6)"
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Model confidence",
    value: "98.4%",
    meter: 98.4
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Variance index",
    value: "424",
    caption: "Standard baseline spread"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Anomalies flagged",
    value: "3",
    caption: "Requires sensitivity review"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Labeled records",
    value: "5",
    caption: "2 success \xB7 2 failure \xB7 1 unknown"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-6)",
      paddingTop: "var(--space-4)",
      borderTop: "1px solid var(--border-hairline)"
    }
  }, /*#__PURE__*/React.createElement(Annotation, {
    arrow: "\u2192"
  }, "Analytical Summary Deck"), /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: "var(--space-3) 0 0",
      padding: 0,
      listStyle: "none",
      display: "grid",
      gap: "var(--space-2)",
      fontSize: "var(--size-small)",
      lineHeight: "var(--lh-snug)"
    }
  }, ["Primary growth vector driven by positive acceleration in Core Engagement (+17.4%).", "Flagged 3 deviation clusters near upper variance bounds (424).", "Model confidence rating is at 98.4%, indicating strong alignment across sub-segment parameters."].map((b, i) => /*#__PURE__*/React.createElement("li", {
    key: i,
    style: {
      display: "flex",
      gap: "var(--space-2)",
      color: "var(--text-body)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--text-faint)"
    }
  }, "\xB7"), /*#__PURE__*/React.createElement("span", null, b)))))), /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Pipeline // Recent jobs",
    tilt: false,
    actions: /*#__PURE__*/React.createElement(Button, {
      size: "sm",
      variant: "ghost",
      onClick: () => onNav("source")
    }, "Open")
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--space-3)"
    }
  }, window.SOURCES.map(s => /*#__PURE__*/React.createElement("div", {
    key: s.id,
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--space-3)",
      paddingBottom: "var(--space-3)",
      borderBottom: "1px solid var(--border-hairline)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--size-micro)",
      color: "var(--text-faint)",
      width: 34
    }
  }, "#", s.id), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      minWidth: 0,
      fontSize: "var(--size-small)",
      color: "var(--text-body)",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap"
    }
  }, s.title), /*#__PURE__*/React.createElement(Badge, {
    tone: s.state === "done" ? "success" : s.state === "processing" ? "warn" : "neutral"
  }, s.state))))))));
}
Object.assign(window, {
  DashboardScreen,
  outcomeBadge
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/DashboardScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/SourceScreen.jsx
try { (() => {
const {
  SketchPanel,
  PanelLabel,
  Badge,
  Button,
  Tabs,
  ChatBubble,
  SuggestionChip,
  PromptInput,
  StatusDot,
  IconButton,
  Tooltip,
  Annotation
} = window.VectorResearchDesignSystem_332178;
function SourceScreen({
  source,
  onBack,
  notify
}) {
  const s = source || window.SOURCES[0];
  const [tab, setTab] = React.useState("both");
  const [turns, setTurns] = React.useState([{
    role: "user",
    time: "10:42 AM",
    text: "Analyzing Q3 growth metrics, revenue distribution, and anomaly patterns across core business dimensions…"
  }, {
    role: "assistant",
    time: "10:42 AM",
    text: "Initialization complete. Processed 7 primary business vectors with 98.4% model confidence. Dataset profile updated in primary deck.",
    bullets: ["Revenue & CAC Efficiency vectors show stable upward trajectory.", "Identified 3 minor metric deviations requiring monitoring."]
  }]);
  const ask = q => {
    setTurns(t => [...t, {
      role: "user",
      time: "10:44 AM",
      text: q
    }, {
      role: "assistant",
      time: "10:44 AM",
      text: "Re-reading transcript #" + s.id + " against the extraction schema.",
      bullets: ["Outcome held at failure; ROI −92% unchanged.", "Cause list stable across 2 of 3 attached sources."]
    }]);
    notify && notify();
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHead, {
    overline: "Source #" + s.id + " // " + s.channel,
    title: s.title,
    right: /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: "var(--space-2)",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement(StatusDot, {
      state: s.state === "done" ? "ok" : s.state === "processing" ? "warn" : "idle",
      label: s.state,
      pulse: s.state === "processing"
    }), /*#__PURE__*/React.createElement(Button, {
      variant: "secondary",
      onClick: onBack
    }, "Back"), /*#__PURE__*/React.createElement(Tooltip, {
      label: "Open on YouTube"
    }, /*#__PURE__*/React.createElement(IconButton, {
      label: "Open source",
      variant: "outline"
    }, "\u2197")))
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1.35fr 1fr",
      gap: "var(--panel-gap)",
      alignItems: "start"
    }
  }, /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "Source detail // Raw vs extracted",
    tilt: false
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-3)",
      alignItems: "center",
      marginBottom: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: s.method === "whisper" ? "ink" : "neutral"
  }, s.method), /*#__PURE__*/React.createElement(Badge, {
    tone: "accent"
  }, s.duration), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "var(--size-micro)",
      color: "var(--text-faint)"
    }
  }, "data/transcripts/", s.id, ".json")), /*#__PURE__*/React.createElement(Tabs, {
    value: tab,
    onChange: setTab,
    tabs: [{
      value: "both",
      label: "Side by side"
    }, {
      value: "raw",
      label: "Transcript"
    }, {
      value: "json",
      label: "Extraction"
    }]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: tab === "both" ? "1fr 1fr" : "1fr",
      gap: "var(--space-4)",
      marginTop: "var(--space-4)"
    }
  }, tab !== "json" ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PanelLabel, null, "Transcript // captions"), /*#__PURE__*/React.createElement("pre", {
    style: {
      margin: "var(--space-2) 0 0",
      padding: "var(--space-3)",
      background: "var(--surface-sunken)",
      border: "1px solid var(--border-hairline)",
      borderRadius: "var(--radius-sketch-sm)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      lineHeight: 1.7,
      color: "var(--text-body)",
      whiteSpace: "pre-wrap",
      maxHeight: 330,
      overflow: "auto"
    }
  }, window.TRANSCRIPT)) : null, tab !== "raw" ? /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(PanelLabel, null, "Extraction // structured"), /*#__PURE__*/React.createElement("pre", {
    style: {
      margin: "var(--space-2) 0 0",
      padding: "var(--space-3)",
      background: "var(--paper-000)",
      border: "1px solid var(--border-hairline)",
      borderLeft: "var(--rail-w) solid var(--rail-accent)",
      borderRadius: "var(--radius-sketch-sm)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--size-small)",
      lineHeight: 1.7,
      color: "var(--text-body)",
      whiteSpace: "pre-wrap",
      maxHeight: 330,
      overflow: "auto"
    }
  }, JSON.stringify(window.EXTRACTION, null, 2))) : null), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(Annotation, {
    arrow: "\u2192"
  }, "causes read straight from 00:22\u201300:55"))), /*#__PURE__*/React.createElement(SketchPanel, {
    overline: "AI Analyst chat // Interactive deck",
    title: "Data Intelligence Assistant",
    tilt: false,
    actions: /*#__PURE__*/React.createElement(StatusDot, {
      state: "ok",
      label: "Online",
      pulse: true
    })
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gap: "var(--space-3)",
      maxHeight: 330,
      overflow: "auto",
      paddingRight: 2
    }
  }, turns.map((t, i) => /*#__PURE__*/React.createElement(ChatBubble, {
    key: i,
    role: t.role,
    time: t.time,
    bullets: t.bullets || []
  }, t.text))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: "var(--space-2)",
      marginTop: "var(--space-4)",
      overflowX: "auto",
      paddingBottom: 2
    }
  }, /*#__PURE__*/React.createElement(SuggestionChip, {
    emoji: "\uD83D\uDCC8",
    onClick: () => ask("Deep dive anomalies")
  }, "Deep Dive Anomalies"), /*#__PURE__*/React.createElement(SuggestionChip, {
    emoji: "\u26A1",
    onClick: () => ask("Forecast Q4 shift")
  }, "Forecast Q4 Shift"), /*#__PURE__*/React.createElement(SuggestionChip, {
    emoji: "\uD83C\uDFAF",
    onClick: () => ask("Recalibrate baseline")
  }, "Recalibrate Baseline")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: "var(--space-4)"
    }
  }, /*#__PURE__*/React.createElement(PromptInput, {
    onSubmit: ask,
    placeholder: "What drove the variance spike in Q3 growth metrics?"
  })))));
}
Object.assign(window, {
  SourceScreen
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/SourceScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/app.jsx
try { (() => {
const {
  Toast
} = window.VectorResearchDesignSystem_332178;
function App() {
  const [view, setView] = React.useState("dashboard");
  const [company, setCompany] = React.useState(window.COMPANIES[1]);
  const [source, setSource] = React.useState(window.SOURCES[0]);
  const [toasts, setToasts] = React.useState([]);
  const push = t => {
    const id = Date.now();
    setToasts(x => [...x, {
      id,
      ...t
    }]);
    setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 5000);
  };
  const nav = v => setView(v);
  return /*#__PURE__*/React.createElement(AppShell, {
    view: view,
    onNav: nav,
    toast: toasts.map(t => /*#__PURE__*/React.createElement(Toast, {
      key: t.id,
      tone: t.tone,
      title: t.title,
      onDismiss: () => setToasts(x => x.filter(y => y.id !== t.id))
    }, t.body))
  }, view === "dashboard" ? /*#__PURE__*/React.createElement(DashboardScreen, {
    onNav: nav,
    onOpenCompany: c => {
      setCompany(c);
      setView("company");
    }
  }) : view === "add" ? /*#__PURE__*/React.createElement(AddSourceScreen, {
    onSubmitted: () => {
      push({
        tone: "success",
        title: "Scrape queued",
        body: "source #485 · captions-first · background task started"
      });
      setView("dashboard");
    },
    onOpenSource: s => {
      setSource(s);
      setView("source");
    }
  }) : view === "company" ? /*#__PURE__*/React.createElement(CompanyScreen, {
    company: company,
    onBack: () => setView("dashboard"),
    onOpenSource: s => {
      setSource(s);
      setView("source");
    }
  }) : /*#__PURE__*/React.createElement(SourceScreen, {
    source: source,
    onBack: () => setView("dashboard"),
    notify: () => push({
      tone: "info",
      title: "Analyst reply",
      body: "extraction re-checked against transcript #" + source.id
    })
  }));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/app.jsx", error: String((e && e.message) || e) }); }

// ui_kits/research-platform/data.jsx
try { (() => {
const COMPANIES = [{
  id: 1,
  name: "Northwind Labs",
  ticker: "NWL",
  industry: "Industrial AI",
  outcome: "success",
  roi: "+184%",
  window: "2023 Q2 – 2024 Q4",
  sources: 4,
  confidence: 0.94
}, {
  id: 2,
  name: "Halcyon Freight",
  ticker: "—",
  industry: "Logistics",
  outcome: "failure",
  roi: "−92%",
  window: "2022 Q1 – 2023 Q3",
  sources: 3,
  confidence: 0.88
}, {
  id: 3,
  name: "Trellis Bio",
  ticker: "TRLS",
  industry: "Biotech",
  outcome: "unknown",
  roi: "—",
  window: "2024 Q1 –",
  sources: 1,
  confidence: 0.41
}, {
  id: 4,
  name: "Cobalt Grid",
  ticker: "CBG",
  industry: "Energy storage",
  outcome: "success",
  roi: "+62%",
  window: "2023 Q4 – 2025 Q1",
  sources: 6,
  confidence: 0.9
}, {
  id: 5,
  name: "Pale Fire Retail",
  ticker: "—",
  industry: "DTC retail",
  outcome: "failure",
  roi: "−78%",
  window: "2021 Q3 – 2022 Q4",
  sources: 2,
  confidence: 0.79
}];
const SOURCES = [{
  id: 482,
  title: "Why Halcyon Freight collapsed in 18 months",
  channel: "Teardown Weekly",
  state: "done",
  method: "captions",
  duration: "41m 12s",
  company: "Halcyon Freight"
}, {
  id: 481,
  title: "Northwind Labs: the industrial AI compounder",
  channel: "Signal & Noise",
  state: "done",
  method: "captions",
  duration: "27m 03s",
  company: "Northwind Labs"
}, {
  id: 483,
  title: "Cobalt Grid Q1 breakdown (no captions)",
  channel: "Grid Notes",
  state: "processing",
  method: "whisper",
  duration: "—",
  company: "Cobalt Grid"
}, {
  id: 484,
  title: "Trellis Bio phase II readout reaction",
  channel: "Biotech Brief",
  state: "queued",
  method: "—",
  duration: "—",
  company: "—"
}];
const VECTORS = [{
  label: "Core Engagement",
  value: 85
}, {
  label: "Burn Velocity",
  value: 26
}, {
  label: "SaaS Expansion",
  value: 52
}, {
  label: "CAC Efficiency",
  value: 61
}, {
  label: "Product Virality",
  value: 76
}, {
  label: "LTV Multiplier",
  value: 34
}, {
  label: "Revenue Growth",
  value: 39
}];
const TRANSCRIPT = `00:00  Alright, so Halcyon Freight raised a hundred and ten million dollars
00:07  across two rounds and by the end of 2023 the company was effectively gone.
00:14  The story everybody tells is fuel prices, and fuel prices were part of it,
00:22  but the actual failure was contract structure. They locked in fixed-rate
00:31  freight agreements for eighteen months while their own cost base floated.
00:39  Second problem: they scaled the sales team ahead of the ops team, so
00:47  every new contract they signed made the margin problem worse, not better.
00:55  By Q3 they were subsidising roughly forty percent of deliveries.`;
const EXTRACTION = {
  company: "Halcyon Freight",
  ticker: null,
  industry: "Logistics",
  outcome: "failure",
  roi_percent: -92,
  timeframe: {
    start: "2022-01",
    end: "2023-09"
  },
  causes: ["Fixed-rate contracts against a floating cost base", "Sales headcount scaled ahead of operations", "~40% of deliveries subsidised by Q3 2023"],
  summary: "Freight startup failed on contract structure rather than fuel prices; margin inverted as sales outpaced operations.",
  confidence_score: 0.88,
  model_used: "anthropic/claude"
};
Object.assign(window, {
  COMPANIES,
  SOURCES,
  VECTORS,
  TRANSCRIPT,
  EXTRACTION
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/research-platform/data.jsx", error: String((e && e.message) || e) }); }

__ds_ns.ChatBubble = __ds_scope.ChatBubble;

__ds_ns.PromptInput = __ds_scope.PromptInput;

__ds_ns.SuggestionChip = __ds_scope.SuggestionChip;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.Tooltip = __ds_scope.Tooltip;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Checkbox = __ds_scope.Checkbox;

__ds_ns.Radio = __ds_scope.Radio;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.FieldLabel = __ds_scope.FieldLabel;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Select = __ds_scope.Select;

__ds_ns.Switch = __ds_scope.Switch;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.BarChart = __ds_scope.BarChart;

__ds_ns.DataTable = __ds_scope.DataTable;

__ds_ns.StatBlock = __ds_scope.StatBlock;

__ds_ns.StatusDot = __ds_scope.StatusDot;

__ds_ns.Tag = __ds_scope.Tag;

__ds_ns.Annotation = __ds_scope.Annotation;

__ds_ns.Dialog = __ds_scope.Dialog;

__ds_ns.SketchPanel = __ds_scope.SketchPanel;

__ds_ns.PanelLabel = __ds_scope.PanelLabel;

__ds_ns.Tabs = __ds_scope.Tabs;

})();
