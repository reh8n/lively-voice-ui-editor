/** Ink capsule hover label for icon-only controls and truncated values. */
export interface TooltipProps {
  children?: React.ReactNode;
  label: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  style?: React.CSSProperties;
}
export declare function Tooltip(props: TooltipProps): JSX.Element;
