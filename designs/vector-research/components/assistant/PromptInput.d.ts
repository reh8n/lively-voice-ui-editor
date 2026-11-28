/** Chat composer: 46px field + solid ink SEND button. Enter submits. */
export interface PromptInputProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fired on Enter or SEND click with the current text; clears the field when uncontrolled. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  sendLabel?: string;
  style?: React.CSSProperties;
}
export declare function PromptInput(props: PromptInputProps): JSX.Element;
