import type * as React from 'react';
export type Tone = 'neutral' | 'plum' | 'sun' | 'mint' | 'cherry';
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'warning' | 'success' | 'danger'; size?: 'sm' | 'md' | 'lg'; /** render as a link; also implied by href */ as?: 'button' | 'a'; href?: string }
export declare function Button(props: ButtonProps): React.ReactElement;
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> { title?: React.ReactNode }
export declare function Card(props: CardProps): React.ReactElement;
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: string; hint?: string; error?: string; multiline?: boolean }
export declare function Input(props: InputProps): React.ReactElement;
export interface BadgeProps { tone?: Tone; /** blink 6 times (4.8s) to draw attention */ blink?: boolean; className?: string; children?: React.ReactNode }
export declare function Badge(props: BadgeProps): React.ReactElement;
export interface ProgressBarProps { value: number; max?: number; segments?: number; label?: string; tone?: 'mint' | 'plum' | 'sun' | 'cherry'; /** newly lit segments switch on one frame apart (default true) */ animated?: boolean; className?: string }
export declare function ProgressBar(props: ProgressBarProps): React.ReactElement;
export interface BubbleProps { name?: string; side?: 'left' | 'right'; /** typewriter reveal; children must be a string */ typing?: boolean; /** ms per character, default 40 */ speed?: number; className?: string; children?: React.ReactNode }
export declare function Bubble(props: BubbleProps): React.ReactElement;
export interface LoaderProps { label?: string; tone?: 'plum' | 'mint' | 'sun'; className?: string }
export declare function Loader(props: LoaderProps): React.ReactElement;
export type AnimationType = 'pop' | 'drop' | 'wipe' | 'shake' | 'flash' | 'bounce' | 'float' | 'blink';
export interface AnimateProps { type?: AnimationType; /** repeat forever (bounce and float always loop) */ loop?: boolean; delay?: number; duration?: number; as?: 'span' | 'div'; /** change to replay a one-shot animation */ replayKey?: React.Key; className?: string; style?: React.CSSProperties; children?: React.ReactNode }
export declare function Animate(props: AnimateProps): React.ReactElement;
export interface NavLink { label: string; href?: string; active?: boolean }
export interface NavbarProps { brand?: React.ReactNode; brandHref?: string; links?: NavLink[]; cta?: { label: string; onClick?: () => void }; className?: string }
export declare function Navbar(props: NavbarProps): React.ReactElement;
export interface HeroProps { eyebrow?: React.ReactNode; /** wrap words in <mark> for a plum highlight */ title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode; art?: React.ReactNode; className?: string }
export declare function Hero(props: HeroProps): React.ReactElement;
export interface SectionProps { id?: string; eyebrow?: React.ReactNode; title?: React.ReactNode; intro?: React.ReactNode; tone?: 'plain' | 'sunken' | 'plum'; align?: 'center' | 'left'; /** false to skip the auto-fit grid */ grid?: boolean; className?: string; children?: React.ReactNode }
export declare function Section(props: SectionProps): React.ReactElement;
export interface FeatureCardProps { icon?: React.ReactNode; title: React.ReactNode; tone?: 'plum' | 'sun' | 'mint' | 'cherry'; className?: string; children?: React.ReactNode }
export declare function FeatureCard(props: FeatureCardProps): React.ReactElement;
export interface PricingCardProps { name: string; price: string; period?: string; description?: React.ReactNode; features?: React.ReactNode[]; cta?: { label: string; href?: string; onClick?: () => void }; featured?: boolean; ribbon?: string; className?: string }
export declare function PricingCard(props: PricingCardProps): React.ReactElement;
export interface AccordionProps { items: { title: React.ReactNode; content: React.ReactNode }[]; defaultOpen?: number; className?: string }
export declare function Accordion(props: AccordionProps): React.ReactElement;
export interface ModalProps { open: boolean; onClose?: () => void; title: React.ReactNode; actions?: React.ReactNode; children?: React.ReactNode }
export declare function Modal(props: ModalProps): React.ReactElement | null;
export interface ToastProps { tone?: 'plum' | 'mint' | 'sun' | 'cherry'; /** ms before onClose is called */ duration?: number; onClose?: () => void; className?: string; children?: React.ReactNode }
export declare function Toast(props: ToastProps): React.ReactElement;
export interface FooterProps { brand?: React.ReactNode; brandHref?: string; note?: React.ReactNode; columns?: { title: string; links: { label: string; href?: string }[] }[]; legal?: React.ReactNode; extra?: React.ReactNode; className?: string }
export declare function Footer(props: FooterProps): React.ReactElement;
declare global { interface Window { Retro: { Button: typeof Button; Card: typeof Card; Input: typeof Input; Badge: typeof Badge; ProgressBar: typeof ProgressBar; Bubble: typeof Bubble; Loader: typeof Loader; Animate: typeof Animate; Navbar: typeof Navbar; Hero: typeof Hero; Section: typeof Section; FeatureCard: typeof FeatureCard; PricingCard: typeof PricingCard; Accordion: typeof Accordion; Modal: typeof Modal; Toast: typeof Toast; Footer: typeof Footer } } }
