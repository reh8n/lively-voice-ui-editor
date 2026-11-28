/** Liquid Glass — window.LiquidGlass */

export type GlassVariant = "clear" | "regular" | "frost" | "accent";

export interface GlassCardProps {
  /** clear: refraction only, no legibility tint (never under body text). regular (default): tinted for text. frost: heavy blur for long reading. accent: ocean glass for the primary action. */
  variant?: GlassVariant;
  /** Width in px of the curved edge band that bends light. Default: the `glass-bezel` token (22). */
  bezel?: number;
  /** Displacement strength in px across the bezel. Default: `glass-refraction` (70). */
  refraction?: number;
  /** 0–0.15. How much less green and blue bend than red: the rainbow fringe. Default: `glass-dispersion` (0.06). */
  dispersion?: number;
  /** Pointer-following specular highlight. Default true. */
  specular?: boolean;
}

export interface GlassHandle {
  el: HTMLElement;
  update(next: GlassCardProps): void;
  destroy(): void;
}

/** The glass material on one fixed element (also what buttons and sliders use). For boxes that move and merge, use GlassBox. */
export declare function GlassCard(el: HTMLElement, props?: GlassCardProps): GlassHandle;

export interface GlassBoxProps {
  /** Boxes only attract and merge within the same group. Default: data-glass-box, else "default". */
  group?: string;
  /** Glass of the group (first box wins). Default: data-variant, else "regular". */
  variant?: "clear" | "regular" | "frost";
  /** Adds the springy corner grip. Default: data-resizable. */
  resizable?: boolean;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  /** The stage. Default: the element's parent. */
  container?: HTMLElement;
  /** Starting centre and size in px, relative to the stage. Default: measured from layout. */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  /** Corner radius in px. Default: the element's border-radius. */
  radius?: number;
}

export interface GlassBoxHandle {
  el: HTMLElement;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Moves the box's centre as far toward (x, y) as its neighbours allow. */
  moveTo(x: number, y: number): void;
  /** Resizable boxes only: spring to a new size. */
  resizeTo?(width: number, height: number): void;
}

/** One piece of liquid glass with its content: magnetic within its group, merges like droplets, necks apart, optionally resizable. */
export declare function GlassBox(el: HTMLElement, props?: GlassBoxProps): GlassBoxHandle;

export interface LiquidToolbarProps {
  /** Accessible name of the toolbar. */
  label?: string;
  variant?: "clear" | "regular" | "frost";
  /** Distance in px within which a dropped item rejoins the bar. Default 48. */
  dockDistance?: number;
  /** Distance in px from its slot at which a dragged item leaves the bar. Default 56. */
  undockDistance?: number;
  /** Called with the docked buttons, in order, whenever it changes. */
  onChange?(order: HTMLElement[]): void;
}

/** Buttons merged into one pill bar; drag one out to neck it off, drop it back to merge it in. */
export declare function LiquidToolbar(bar: HTMLElement, props?: LiquidToolbarProps): { el: HTMLElement; readonly order: HTMLElement[] };

export interface GlassButtonProps {
  /** accent for the one primary action; regular otherwise; clear only for icon-only buttons. */
  variant?: "accent" | "regular" | "clear";
  bezel?: number;
  refraction?: number;
}

/** A glass pill that squashes on press and bounces back on release. */
export declare function GlassButton(el: HTMLButtonElement, props?: GlassButtonProps): GlassHandle;

export interface GlassSliderProps {
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  /** Accessible name. */
  label?: string;
  /** Returns aria-valuetext, e.g. v => v + "%". */
  format?(value: number): string;
  onChange?(value: number): void;
}

/** A recessed groove with a droplet thumb that stretches, swells and bounces. Builds its own markup inside `el`. */
export declare function GlassSlider(el: HTMLElement, props?: GlassSliderProps): { el: HTMLElement; readonly value: number; setValue(v: number): void };

/** Mounts `[data-liquid-field]`, `[data-glass-box]`, `[data-liquid-toolbar]`, `[data-liquid-glass]` and `[data-liquid-button]` under `root`. Runs once on load. */
export declare function mountAll(root?: ParentNode): void;

/** True where SVG refraction inside backdrop-filter renders (Chromium). */
export declare function canRefract(): boolean;
