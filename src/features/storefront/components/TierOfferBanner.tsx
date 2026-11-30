import { Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { describeTier, type PricingTier } from '@/shared/pricing/tiers';
import { useDir } from '@/shared/hooks/useDir';
import { AnimatedDiscountBadge } from '@/shared/components/motion/AnimatedDiscountBadge';

interface TierOfferBannerProps {
  tiers: PricingTier[];
  activeMinQty?: number | null;
}

export function TierOfferBanner({ tiers, activeMinQty }: TierOfferBannerProps) {
  const { t } = useTranslation();
  const { lang } = useDir();

  if (tiers.length === 0) return null;

  return (
    <div className="rounded-none border border-[#1C1C1C]/15 bg-[#F5F5F5] p-4 text-[#1C1C1C]">
      <div className="flex items-center gap-2 text-sm font-extrabold">
        <Tag className="h-4 w-4 text-[#1C1C1C]" />
        <span>{t('offers.bannerTitle')}</span>
      </div>
      <p className="mt-1 text-xs text-[#1C1C1C]/75">{t('offers.bannerSub')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {tiers.map((tier) => {
          const isActive = activeMinQty === tier.minQty;
          return isActive ? (
            <AnimatedDiscountBadge key={tier.minQty} className="px-3 py-1 font-bold">
              {describeTier(tier, lang)}
            </AnimatedDiscountBadge>
          ) : (
            <span
              key={tier.minQty}
              className="inline-flex items-center rounded-none border border-[#1C1C1C]/20 bg-[#FFFFFF] px-3 py-1 text-xs font-bold text-[#1C1C1C]"
            >
              {describeTier(tier, lang)}
            </span>
          );
        })}
      </div>
    </div>
  );
}
