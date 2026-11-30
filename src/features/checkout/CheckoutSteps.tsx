import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDir } from '@/shared/hooks/useDir';
import { cn } from '@/shared/components/ui/cn';

export type CheckoutStep = 'cart' | 'checkout' | 'complete';

const ORDER: CheckoutStep[] = ['cart', 'checkout', 'complete'];

const LABELS: Record<CheckoutStep, { ar: string; en: string; to?: string }> = {
  cart: { ar: 'سلة التسوق', en: 'Shopping Cart', to: '/cart' },
  checkout: { ar: 'إتمام الطلب', en: 'Checkout', to: '/checkout' },
  complete: { ar: 'تم الطلب', en: 'Order Complete' },
};

/**
 * The three-stage progress line shown above the cart, checkout and
 * confirmation pages. Steps already passed stay clickable.
 */
export function CheckoutSteps({ current }: { current: CheckoutStep }) {
  const { lang, isRtl } = useDir();
  const isAr = lang === 'ar';
  const Chevron = isRtl ? ChevronLeft : ChevronRight;
  const currentIdx = ORDER.indexOf(current);

  return (
    <nav
      aria-label={isAr ? 'خطوات الطلب' : 'Checkout steps'}
      className="mb-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:mb-10 sm:gap-x-5"
    >
      {ORDER.map((step, idx) => {
        const label = isAr ? LABELS[step].ar : LABELS[step].en;
        const isCurrent = step === current;
        const isPast = idx < currentIdx;
        const to = LABELS[step].to;

        const text = (
          <span
            className={cn(
              'text-[13px] font-bold tracking-wide sm:text-base',
              isCurrent
                ? 'text-[#1C1C1C] underline decoration-2 underline-offset-[6px]'
                : isPast
                  ? 'text-[#1C1C1C]/70 hover:text-[#1C1C1C]'
                  : 'text-[#1C1C1C]/35',
            )}
          >
            {label}
          </span>
        );

        return (
          <span key={step} className="inline-flex items-center gap-3 sm:gap-5">
            {isPast && to ? <Link to={to}>{text}</Link> : text}
            {idx < ORDER.length - 1 && (
              <Chevron className="h-4 w-4 shrink-0 text-[#1C1C1C]/30" aria-hidden="true" />
            )}
          </span>
        );
      })}
    </nav>
  );
}
