/** Prompt-starter chip. The one place emoji are sanctioned in the brand. */
export interface SuggestionChipProps {
  children?: React.ReactNode;
  /** A single emoji glyph, e.g. "📈". */
  emoji?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function SuggestionChip(props: SuggestionChipProps): JSX.Element;
