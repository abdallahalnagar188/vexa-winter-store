import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Copy, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageTransition } from '@/shared/components/motion/PageTransition';
import { CheckoutSteps } from './CheckoutSteps';
import { Button } from '@/shared/components/ui/Button';
import { usePublicSettings } from '@/features/storefront/api/usePublicSettings';
import { formatEGP } from '@/lib/format';
import { useDir } from '@/shared/hooks/useDir';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';

export function OrderConfirmationPage() {
  const { ref } = useParams();
  const { state } = useLocation() as { state?: { total_cod?: number } };
  const { t } = useTranslation();
  const { lang } = useDir();
  useDocumentTitle(t('confirmation.title'), { noIndex: true });

  const [copied, setCopied] = useState(false);
  const { data: settings } = usePublicSettings();
  const digits = (settings?.whatsappNumber || '').replace(/\D/g, '');

  const handleCopy = async () => {
    if (!ref) return;
    await navigator.clipboard.writeText(ref);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappUrl = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(`تأكيد طلب رقم: ${ref ?? ''}`)}`
    : null;

  const trackUrl = ref ? `/track?ref=${encodeURIComponent(ref)}` : '/track';

  return (
    <PageTransition className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-12">
      <CheckoutSteps current="complete" />
      <div className="border border-[#1C1C1C] p-6 text-center text-[#1C1C1C] sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center bg-[#1C1C1C] text-white">
          <CheckCircle2 className="h-8 w-8" strokeWidth={1.5} />
        </div>

        <h1 className="mt-5 text-2xl font-black sm:text-3xl">{t('confirmation.title')}</h1>
        <p className="mt-2 text-sm text-[#1C1C1C]/75">{t('confirmation.subtitle')}</p>

        <div className="mt-6 rounded-none border border-[#1C1C1C]/15 bg-[#F5F5F5] p-4">
          <p className="text-xs font-bold text-[#1C1C1C]/70">{t('confirmation.refLabel')}</p>
          <div className="mt-1 flex items-center justify-center gap-3">
            <span className="font-display text-2xl font-black tracking-wider">{ref}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex cursor-pointer items-center gap-1 rounded-none bg-[#1C1C1C] px-2.5 py-1 text-xs font-extrabold text-white"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copied ? t('confirmation.copied') : t('confirmation.copyRef')}</span>
            </button>
          </div>
          {state?.total_cod !== undefined && (
            <p className="mt-3 border-t border-[#1C1C1C]/15 pt-3 text-sm font-bold">
              {t('confirmation.totalCod')}:{' '}
              <span className="font-display text-lg font-black">
                {formatEGP(state.total_cod, lang)}
              </span>
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3">
          {whatsappUrl && (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="primary" size="lg" className="w-full">
                <MessageCircle className="h-5 w-5" />
                <span>{t('confirmation.whatsappBtn')}</span>
              </Button>
            </a>
          )}
          <Link to={trackUrl}>
            <Button variant="secondary" size="lg" className="w-full">
              {t('confirmation.trackBtn')}
            </Button>
          </Link>
          <Link to="/shop">
            <Button variant="outline" size="md" className="w-full">
              {t('confirmation.continueBtn')}
            </Button>
          </Link>
        </div>
      </div>
    </PageTransition>
  );
}
