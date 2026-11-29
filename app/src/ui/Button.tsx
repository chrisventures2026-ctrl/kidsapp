import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './ui.css';

export type ButtonVariant = 'go' | 'blue' | 'amber' | 'plain' | 'ghost' | 'danger' | 'ink';
export type ButtonSize = 'xl' | 'lg' | 'md' | 'sm';

const VARIANT: Record<ButtonVariant, string> = {
  go: 'bg-green text-ink border-ink shadow-[0_4px_0_var(--color-ink)]',
  blue: 'bg-blue text-white border-ink shadow-[0_4px_0_var(--color-ink)]',
  amber: 'bg-amber text-ink border-ink shadow-[0_4px_0_var(--color-ink)]',
  plain: 'bg-sheet text-ink border-ink shadow-[0_3px_0_var(--color-ink)]',
  ink: 'bg-ink text-white border-ink shadow-[0_3px_0_rgba(24,24,27,.35)]',
  ghost: 'bg-transparent text-ink border-ink shadow-none',
  danger: 'bg-sheet text-coral-t border-coral-t shadow-[0_3px_0_var(--color-coral-t)]',
};

/**
 * Child screens use md/lg/xl. Their height and text follow the division (index.css --pip-tap / --pip-btn-font):
 * Sprouts ≥ 64 px, Builders ≥ 56 px, Labs ≥ 44 px. sm (52 px) is for grown-up screens only.
 */
const SIZE: Record<ButtonSize, string> = {
  xl: 'min-h-[calc(var(--pip-tap,64px)+16px)] px-10 text-[length:calc(var(--pip-btn-font,21px)+9px)] gap-3',
  lg: 'min-h-[var(--pip-tap,64px)] px-8 text-[length:calc(var(--pip-btn-font,21px)+4px)] gap-3',
  md: 'min-h-[var(--pip-tap,64px)] px-6 text-[length:var(--pip-btn-font,21px)] gap-2.5',
  sm: 'min-h-[52px] px-4 text-[18px] gap-2',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  block?: boolean;
}

/** Big pill button with an ink outline and a sketch shadow that presses down. */
export function Button({ variant = 'plain', size = 'lg', icon, block, className = '', children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={`pip-press inline-flex select-none items-center justify-center rounded-full border-[2.5px] font-display font-semibold leading-none whitespace-nowrap disabled:cursor-default disabled:opacity-45 ${VARIANT[variant]} ${SIZE[size]} ${block ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {icon != null && <span aria-hidden="true" className="inline-flex shrink-0 items-center">{icon}</span>}
      {children}
    </button>
  );
}

/** Round icon-only button (needs an aria-label). */
export function IconButton({ size = 64, className = '', children, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { size?: number }) {
  return (
    <button
      type={type}
      className={`pip-press inline-flex shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-sheet shadow-[0_3px_0_var(--color-ink)] ${className}`}
      style={{ width: size, height: size }}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LockIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-ink, #18181B)" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="3" fill="var(--color-sheet, #fff)" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function HomeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--color-ink, #18181B)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" fill="var(--color-sheet, #fff)" />
      <path d="M10 20v-5h4v5" />
    </svg>
  );
}

export default Button;
