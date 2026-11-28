/** Pill toggle for binary settings (auto-extract, whisper fallback). 34×18px. */
export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  /** Receives the next boolean value, not the event. */
  onChange?: (next: boolean) => void;
  label?: React.ReactNode;
  disabled?: boolean;
  style?: React.CSSProperties;
}
export declare function Switch(props: SwitchProps): JSX.Element;
