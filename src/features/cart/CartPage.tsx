import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartStore } from './cartStore';
import { useCartPricing } from './useCartPricing';
import { CartLine } from './CartLine';
import { CouponBox } from './CouponBox';
import { PriceSummary } from './PriceSummary';
import { CheckoutSteps } from '@/features/checkout/CheckoutSteps';
import { PageTransition } from '@/shared/components/motion/PageTransition';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { Button } from '@/shared/components/ui/Button';
import { useDir } from '@/shared/hooks/useDir';
import { formatEGP } from '@/lib/format';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

export function CartPage() {
  const { t } = useTranslation();
  const { lang } = useDir();
  const isAr = lang === 'ar';
  useDocumentTitle(t('cart.title'), { noIndex: true });
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const { items, priced, variantMap, staleVariantIds, freeShippingThreshold } =
    useCartPricing(null);

  const hint = priced.nextTierHint;

  return (
    <PageTransition className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <CheckoutSteps current="cart" />

      {items.length === 0 ? (
        <EmptyState
          title={t('cart.emptyTitle')}
          description={t('cart.emptySub')}
          action={
            <Link to="/shop">
              <Button variant="primary" size="lg">
                {t('cart.shopNow')}
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            {/* Column headings, like neo's cart table */}
            <div className="hidden items-center gap-4 border-b-2 border-[#1C1C1C] pb-3 text-[11px] font-bold uppercase tracking-widest text-[#1C1C1C] sm:flex">
              <span className="w-7 shrink-0" />
              <span className="w-16 shrink-0" />
              <span className="flex-1">{isAr ? 'المنتج' : 'Product'}</span>
              <span className="w-24 shrink-0 text-center">{isAr ? 'السعر' : 'Price'}</span>
              <span className="w-[108px] shrink-0 text-center">{isAr ? 'الكمية' : 'Quantity'}</span>
              <span className="w-24 shrink-0 text-end sm:w-28">{isAr ? 'الإجمالي' : 'Subtotal'}</span>
            </div>

            {items.map((item) => {
              const pricedLine = priced.lines.find(
                (l) => l.lineKey === item.cartItemKey || l.variantId === item.variantId,
              );
              const maxStock = variantMap.get(item.variantId)?.variant.stock ?? 10;
              return (
                <CartLine
                  key={item.cartItemKey}
                  item={item}
                  pricedLine={pricedLine}
                  maxStock={maxStock}
                  isStale={staleVariantIds.includes(item.variantId)}
                  onQuantityChange={(qty) => setQuantity(item.cartItemKey, qty, maxStock)}
                  onRemove={() => remove(item.cartItemKey)}
                />
              );
            })}

            {hint && (
              <p className="mt-4 bg-[#F5F5F5] px-4 py-3 text-xs font-bold text-[#1C1C1C]">
                {hint.type === 'percent'
                  ? t('offers.addMorePct', { qty: hint.addQty, val: hint.value })
                  : t('offers.addMoreFixed', {
                      qty: hint.addQty,
                      val: formatEGP(hint.value, lang),
                    })}
              </p>
            )}

            <div className="mt-6">
              <CouponBox subtotalAfterBundle={priced.subtotalAfterBundle} />
            </div>
          </div>

          {/* Totals box */}
          <div className="h-fit border border-[#1C1C1C] p-5 text-[#1C1C1C] lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="mb-4 border-b border-[#E5E5E5] pb-3 text-sm font-bold uppercase tracking-widest">
              {isAr ? 'إجمالي السلة' : 'Cart Totals'}
            </h2>
            <PriceSummary priced={priced} freeShippingThreshold={freeShippingThreshold} />
            <Link to="/checkout" className="mt-5 block">
              <Button variant="primary" size="lg" className="w-full">
                {isAr ? 'إتمام الطلب' : 'Proceed to Checkout'}
              </Button>
            </Link>
            <Link
              to="/shop"
              className="mt-3 block text-center text-xs font-bold text-[#1C1C1C]/70 underline-offset-4 hover:text-[#1C1C1C] hover:underline"
            >
              {t('cart.continueShopping')}
            </Link>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
