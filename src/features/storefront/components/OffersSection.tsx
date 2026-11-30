import { Link } from 'react-router-dom';
import { useDir } from '@/shared/hooks/useDir';
import { Carousel } from '@/shared/components/ui/Carousel';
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
  const { lang } = useDir();
  const isAr = lang === 'ar';

  if (cards.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-7 border-t border-[#1C1C1C] pt-7">
        <h2 className="text-3xl font-black tracking-tight text-[#1C1C1C] sm:text-5xl">
          {isAr ? 'عروضنا' : 'Our offers'}
        </h2>
      </div>

      {tiers.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {tiers.map((tier) => (
            <span
              key={tier.minQty}
              className="rounded-none border border-[#1C1C1C]/15 bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-bold text-[#1C1C1C]"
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
              className="group relative block aspect-4/5 overflow-hidden rounded-none border border-[#1C1C1C]/12 bg-[#F5F5F5] shadow-xs transition-all duration-300 hover:border-[#1C1C1C]/30 hover:shadow-lg"
            >
              <img
                src={card.cover_image_url}
                alt={title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 text-center sm:p-6">
                {subtitle && (
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">
                    {subtitle}
                  </p>
                )}
                <h3 className="text-xl font-black leading-tight text-white sm:text-2xl">
                  {title}
                </h3>
              </div>
            </Link>
          );
        })}
      </Carousel>
    </section>
  );
}
