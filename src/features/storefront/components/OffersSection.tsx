import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDir } from '@/shared/hooks/useDir';
import { Carousel } from '@/shared/components/ui/Carousel';
import { cn } from '@/shared/components/ui/cn';
import { describeTier, type PricingTier } from '@/shared/pricing/tiers';
import type { HomepageCategoryCard } from '@/shared/types/domain';

interface OffersSectionProps {
  cards: HomepageCategoryCard[];
  tiers: PricingTier[];
}

/**
 * "عروضنا" — a swipeable row of category cards, each a lifestyle image with the
 * category name laid over it. The automatic bundle tiers ride along in the
 * header so the store's main offer mechanic stays on the homepage.
 */
export function OffersSection({ cards, tiers }: OffersSectionProps) {
  const { t } = useTranslation();
  const { lang, isRtl } = useDir();
  const isAr = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  if (cards.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1.5 flex items-center gap-2.5">
            <span className="h-[2px] w-5 bg-[#FF6B1A]" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#132238]/70">
              {isAr ? 'مجموعة شتاء 2026' : 'WINTER 2026 COLLECTION'}
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-[#132238] sm:text-4xl">
            {isAr ? 'عروضنا' : 'Our Offers'}
          </h2>
        </div>

        <Link
          to="/shop"
          className="group inline-flex items-center gap-1.5 text-sm font-extrabold text-[#132238] hover:text-[#FF6B1A]"
        >
          <span>{t('home.viewAll')}</span>
          <ArrowIcon
            className={cn(
              'h-4 w-4 transition-transform duration-200',
              isRtl ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1',
            )}
          />
        </Link>
      </div>

      {tiers.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {tiers.map((tier) => (
            <span
              key={tier.minQty}
              className="rounded-[2px] border border-[#132238]/15 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-bold text-[#132238]"
            >
              {describeTier(tier, lang)}
            </span>
          ))}
        </div>
      )}

      <Carousel
        ariaLabel={isAr ? 'عروضنا' : 'Our offers'}
        slideClassName="w-[76%] sm:w-[46%] lg:w-[31.5%]"
      >
        {cards.map((card) => {
          const title = isAr ? card.title_ar : card.title_en || card.title_ar;
          const subtitle = isAr ? card.subtitle_ar : card.subtitle_en || card.subtitle_ar;

          return (
            <Link
              key={card.id}
              to={`/shop?category=${card.category_slug}`}
              className="group relative block aspect-4/5 overflow-hidden rounded-[2px] border border-[#132238]/12 bg-[#ECE9E0] shadow-xs transition-all duration-300 hover:border-[#132238]/30 hover:shadow-lg"
            >
              <img
                src={card.cover_image_url}
                alt={title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#070B12]/90 via-[#070B12]/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                {subtitle && (
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[#FF6B1A] sm:text-xs">
                    {subtitle}
                  </p>
                )}
                <div className="flex items-end justify-between gap-3">
                  <h3 className="text-xl font-black leading-tight text-[#F4F2EC] sm:text-2xl">
                    {title}
                  </h3>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-[#FF6B1A] text-white transition-transform duration-200 group-hover:scale-110">
                    <ArrowIcon className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </Carousel>
    </section>
  );
}
