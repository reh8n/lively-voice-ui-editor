/**
 * One conversation turn in the analyst chat.
 * @startingPoint section="Assistant" subtitle="Chat turns, suggestion chips and the prompt bar" viewport="700x340"
 */
export interface ChatBubbleProps {
  role?: "user" | "assistant";
  /** Overrides the default "You" / "AI Analyst" label. */
  author?: string;
  /** Short timestamp, e.g. "10:42 AM". */
  time?: string;
  children?: React.ReactNode;
  /** Findings list rendered below the prose with `·` markers. */
  bullets?: React.ReactNode[];
  style?: React.CSSProperties;
}
export declare function ChatBubble(props: ChatBubbleProps): JSX.Element;
