import type { ReactNode } from 'react';
import { cn } from './cn';

type BadgeVariant = 'accent' | 'primary' | 'beige' | 'muted';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const styles: Record<BadgeVariant, string> = {
  accent: 'bg-[#1C1C1C] text-white font-extrabold',
  primary: 'bg-[#1C1C1C] text-[#FFFFFF] font-bold',
  beige: 'bg-[#F5F5F5] text-[#1C1C1C] font-bold',
  muted: 'bg-[#1C1C1C]/10 text-[#1C1C1C] font-semibold',
};

export function Badge({ children, variant = 'accent', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-none px-2.5 py-0.5 text-[11px] tracking-wide',
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
