import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/lib/supabase';
import { normalizeEgPhone } from '@/shared/validation/phone';
import type { TrackedOrder } from '@/shared/types/domain';
import { ORDER_STATUS_META } from '@/shared/constants/orderStatus';
import { TRACKING_STEPS } from '@/shared/constants/transitions';
import { formatDate, formatEGP } from '@/lib/format';
import { useDir } from '@/shared/hooks/useDir';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { PageTransition } from '@/shared/components/motion/PageTransition';
import { Input } from '@/shared/components/ui/Input';
import { Button } from '@/shared/components/ui/Button';
import { cn } from '@/shared/components/ui/cn';

export function TrackOrderPage() {
  const { t } = useTranslation();
  const { lang } = useDir();
  useDocumentTitle(t('track.title'), { noIndex: true });
  const [searchParams] = useSearchParams();
  const urlRef = searchParams.get('ref') ?? '';

  const [refInput, setRefInput] = useState(urlRef);
  const [phoneInput, setPhoneInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  useEffect(() => {
    if (urlRef) {
      setRefInput(urlRef);
    }
  }, [urlRef]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotFound(false);
    setOrder(null);
    try {
      const { data, error } = await supabase.rpc('track_order', {
        p_ref: refInput.trim(),
        p_phone: normalizeEgPhone(phoneInput),
      });
      if (error || !data) {
        setNotFound(true);
      } else {
        setOrder(data as unknown as TrackedOrder);
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const activeIdx = order ? TRACKING_STEPS.indexOf(order.status) : -1;

  return (
    <PageTransition className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="rounded-none border border-[#1C1C1C]/12 bg-[#FFFFFF] p-6 text-[#1C1C1C] shadow-xl sm:p-8">
        <h1 className="text-2xl font-black">{t('track.title')}</h1>
        <p className="mt-1 text-sm text-[#1C1C1C]/75">{t('track.subtitle')}</p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input
            label={t('confirmation.refLabel')}
            placeholder={t('track.refPlaceholder')}
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            dir="ltr"
            required
          />
          <Input
            label={t('checkout.phone')}
            placeholder={t('track.phonePlaceholder')}
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            inputMode="tel"
            dir="ltr"
            required
          />
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" size="lg" loading={loading} className="w-full">
              <Search className="h-4 w-4" />
              <span>{t('track.submit')}</span>
            </Button>
          </div>
        </form>

        {notFound && (
          <p className="mt-5 rounded-none border border-rose-300 bg-rose-100 p-3 text-center text-sm font-bold text-rose-800">
            {t('track.notFound')}
          </p>
        )}

        {order && (
          <div className="mt-6 space-y-5 border-t border-[#1C1C1C]/12 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-display text-lg font-extrabold">{order.order_ref}</p>
                <p className="text-xs text-[#1C1C1C]/70">
                  {formatDate(order.created_at, lang)} • {order.governorate}
                </p>
              </div>
              <span
                className={cn(
                  'rounded-none border px-3 py-1 text-xs font-extrabold',
                  ORDER_STATUS_META[order.status].badgeClass,
                )}
              >
                {lang === 'ar'
                  ? ORDER_STATUS_META[order.status].labelAr
                  : ORDER_STATUS_META[order.status].labelEn}
              </span>
            </div>

            {order.status !== 'cancelled' && order.status !== 'returned' && (
              <div className="grid grid-cols-4 gap-2">
                {TRACKING_STEPS.map((step, idx) => {
                  const done = activeIdx >= idx;
                  return (
                    <div key={step} className="flex flex-col items-center gap-1.5 text-center">
                      <div
                        className={cn(
                          'flex h-8 w-8 items-center justify-center rounded-none border-2',
                          done
                            ? 'border-[#1C1C1C] bg-[#1C1C1C] text-white'
                            : 'border-[#1C1C1C]/20 bg-[#F5F5F5] text-[#1C1C1C]/40',
                        )}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <span className="text-[11px] font-bold">
                        {lang === 'ar'
                          ? ORDER_STATUS_META[step].labelAr
                          : ORDER_STATUS_META[step].labelEn}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 rounded-none border border-[#1C1C1C]/12 bg-[#F5F5F5] p-4">
              <div className="space-y-1.5">
                <p className="text-xs font-extrabold">{t('track.items')}</p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm font-semibold">
                    <span>
                      {item.quantity} × {item.title} ({item.size} / {item.color})
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 border-t border-[#1C1C1C]/15 pt-3 text-xs font-bold">
                <p className="text-[11px] font-black uppercase tracking-wide text-[#1C1C1C]/70">
                  {t('track.breakdownTitle')}
                </p>
                <div className="flex justify-between">
                  <span>{t('track.subtotal')}</span>
                  <span className="font-display tabular-nums">
                    {formatEGP(order.subtotal ?? order.total_cod, lang)}
                  </span>
                </div>
                {(order.bundle_discount ?? 0) > 0 && (
                  <div className="flex justify-between text-[#1C1C1C]">
                    <span>{t('track.bundleDiscount')}</span>
                    <span className="font-display tabular-nums">
                      -{formatEGP(order.bundle_discount, lang)}
                    </span>
                  </div>
                )}
                {(order.coupon_discount ?? 0) > 0 && (
                  <div className="flex justify-between text-[#1F7A4D]">
                    <span>
                      {t('track.couponDiscount', { code: order.coupon_code ?? 'PROMO' })}
                    </span>
                    <span className="font-display tabular-nums">
                      -{formatEGP(order.coupon_discount, lang)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{t('track.shippingFee')}</span>
                  <span className="font-display tabular-nums">
                    {(order.shipping_fee ?? 0) === 0
                      ? t('checkout.free')
                      : formatEGP(order.shipping_fee, lang)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between border-t border-[#1C1C1C]/20 pt-2.5 text-base font-black">
                <span>{t('checkout.totalCod')}</span>
                <span className="font-display text-lg tabular-nums">
                  {formatEGP(order.total_cod, lang)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
