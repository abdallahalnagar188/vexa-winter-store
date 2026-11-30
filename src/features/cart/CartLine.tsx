import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { CartItem } from '@/shared/types/domain';
import type { PricedLineOutput } from '@/shared/pricing/calculateCart';
import { useDir } from '@/shared/hooks/useDir';
import { formatEGP } from '@/lib/format';
import { QuantityStepper } from '@/shared/components/ui/QuantityStepper';

interface CartLineProps {
  item: CartItem;
  pricedLine?: PricedLineOutput;
  maxStock?: number;
  isStale?: boolean;
  onQuantityChange: (qty: number) => void;
  onRemove: () => void;
  onNavigate?: () => void;
  /** Compact layout for the slide-over drawer. */
  compact?: boolean;
}

export function CartLine({
  item,
  pricedLine,
  maxStock = 10,
  isStale,
  onQuantityChange,
  onRemove,
  onNavigate,
  compact = false,
}: CartLineProps) {
  const { t } = useTranslation();
  const { lang } = useDir();
  const title =
    lang === 'ar' ? item.snapshot.titleAr : item.snapshot.titleEn || item.snapshot.titleAr;
  const productPath = `/product/${item.snapshot.slug}`;

  const thumb = item.snapshot.imageUrl ? (
    <img
      src={item.snapshot.imageUrl}
      alt={`${title} - ${item.snapshot.colorName}`}
      className="h-20 w-16 rounded-[12px] bg-[#F5F5F5] object-cover"
    />
  ) : (
    <div className="flex h-20 w-16 items-center justify-center rounded-[12px] bg-[#F5F5F5] text-[11px] font-bold text-[#1C1C1C]/45">
      أثر
    </div>
  );

  return (
    <div className="flex items-center gap-3 border-b border-[#E5E5E5] py-4 text-[#1C1C1C] sm:gap-4">
      <button
        type="button"
        onClick={onRemove}
        aria-label={t('cart.remove')}
        title={t('cart.remove')}
        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center text-[#1C1C1C]/40 transition-colors hover:text-[#1C1C1C]"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>

      <Link to={productPath} onClick={onNavigate} className="shrink-0">
        {thumb}
      </Link>

      <div className="min-w-0 flex-1">
        <Link
          to={productPath}
          onClick={onNavigate}
          className="block text-[13px] font-semibold leading-snug hover:opacity-60 sm:text-sm"
        >
          {title}
        </Link>
        <p className="mt-0.5 text-xs text-[#1C1C1C]/60">
          {item.snapshot.colorName} • {item.snapshot.size}
        </p>
        {isStale && (
          <p className="mt-1 text-xs font-bold text-[#B3261E]">{t('product.outOfStock')}</p>
        )}

        {compact && (
          <div className="mt-2 flex items-center justify-between gap-2">
            <QuantityStepper
              value={item.quantity}
              max={Math.min(10, Math.max(1, maxStock))}
              onChange={onQuantityChange}
              disabled={isStale}
            />
            {pricedLine && (
              <span className="text-sm font-bold tabular-nums">
                {formatEGP(pricedLine.lineTotal, lang)}
              </span>
            )}
          </div>
        )}
      </div>

      {!compact && (
        <>
          <div className="hidden w-24 shrink-0 text-center text-sm tabular-nums sm:block">
            {pricedLine && (
              <>
                {pricedLine.lineDiscount > 0 && (
                  <span className="block text-xs text-[#1C1C1C]/45 line-through">
                    {formatEGP(pricedLine.unitPrice, lang)}
                  </span>
                )}
                {formatEGP(pricedLine.lineTotal / Math.max(1, item.quantity), lang)}
              </>
            )}
          </div>

          <div className="shrink-0">
            <QuantityStepper
              value={item.quantity}
              max={Math.min(10, Math.max(1, maxStock))}
              onChange={onQuantityChange}
              disabled={isStale}
            />
          </div>

          {pricedLine && (
            <div className="w-24 shrink-0 text-end text-sm font-bold tabular-nums sm:w-28">
              {pricedLine.lineDiscount > 0 && (
                <span className="block text-xs font-normal text-[#1C1C1C]/45 line-through">
                  {formatEGP(pricedLine.lineOriginal, lang)}
                </span>
              )}
              {formatEGP(pricedLine.lineTotal, lang)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
