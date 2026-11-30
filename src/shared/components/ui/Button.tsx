import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from './cn';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'outlineLight' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

// Flat, square, uppercase — no lift, no shadow, no rounding.
const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-[#1C1C1C] text-white hover:bg-[#000000] font-bold tracking-wide uppercase',
  secondary: 'bg-[#1C1C1C] text-white hover:bg-[#000000] font-bold tracking-wide uppercase',
  outline:
    'border border-[#1C1C1C] bg-transparent text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white font-bold tracking-wide uppercase',
  outlineLight:
    'border border-white/70 bg-transparent text-white hover:bg-white hover:text-[#1C1C1C] font-bold tracking-wide uppercase',
  ghost: 'bg-transparent text-inherit hover:text-[#1C1C1C] font-semibold underline-offset-4 hover:underline',
  danger: 'bg-[#B3261E] text-white hover:bg-[#8C1D18] font-bold tracking-wide uppercase',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-4 text-[11px] rounded-none',
  md: 'min-h-11 px-6 text-[13px] rounded-none',
  lg: 'min-h-12 px-8 text-sm rounded-none',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
