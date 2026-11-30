import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PageTransition } from '@/shared/components/motion/PageTransition';
import { StaggerGrid } from '@/shared/components/motion/StaggerGrid';
import { HomeBanner } from '@/features/storefront/components/HomeBanner';
import { OffersSection } from '@/features/storefront/components/OffersSection';
import { TestimonialsSection } from '@/features/storefront/components/TestimonialsSection';
import { ProductCard } from '@/features/storefront/components/ProductCard';
import { useProducts } from '@/features/storefront/api/useProducts';
import { useTiers } from '@/features/storefront/api/useTiers';
import { useHomepageContent } from '@/features/storefront/api/useHomepageContent';
import { useDir } from '@/shared/hooks/useDir';
import { useSeo } from '@/shared/hooks/useSeo';
import { JsonLd } from '@/shared/components/seo/JsonLd';
import { buildHomeJsonLd } from '@/shared/seo/seoUtils';
import { Skeleton } from '@/shared/components/ui/Skeleton';
import { Button } from '@/shared/components/ui/Button';

/**
 * Homepage layout:
 *   1. Full-bleed campaign banner
 *   2. "عروضنا" — category offers carousel
 *   3. "الأكثر مبيعاً" — 8-product grid
 *   4. "آراء عملائنا" — customer reviews carousel
 */
export function HomePage() {
  const { t } = useTranslation();
  const { lang } = useDir();
  const isAr = lang === 'ar';

  useSeo({
    title: isAr ? 'أثر | أزياء شتوية عصرية - مصر' : 'أثر | Modern Winter Essentials - Egypt',
    description: isAr
      ? 'خامات قطنية وصوفية ثقيلة 480gsm مصممة للشتاء المصري. اشتري أكثر ووفر حتى 15% تلقائياً مع الدفع عند الاستلام لجميع المحافظات.'
      : 'Heavyweight 480gsm Egyptian winter streetwear. Unlock automatic bundle discounts up to 15% with Cash on Delivery across all 27 governorates.',
    canonicalPath: '/',
  });

  const cmsQuery = useHomepageContent();
  const productsQuery = useProducts({ sort: 'newest', limit: 8 });
  const tiersQuery = useTiers();

  const globalTiers = (tiersQuery.data ?? []).filter((tier) => tier.productId === null);
  const categoryCards = cmsQuery.data?.categoryCards ?? [];
  const testimonials = cmsQuery.data?.testimonials ?? [];

  return (
    <PageTransition>
      <JsonLd id="home-schema" data={buildHomeJsonLd()} />

      {/* 1 — Campaign banner */}
      <HomeBanner heroes={cmsQuery.data?.heroes} />

      {/* 2 — Our offers */}
      <OffersSection cards={categoryCards} tiers={globalTiers} />

      {/* 3 — Popular products */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-1.5 flex items-center gap-2.5">
              <span className="h-[2px] w-5 bg-[#FF6B1A]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#132238]/70">
                {isAr ? 'الأكثر طلباً هذا الشهر' : 'MOST ORDERED THIS MONTH'}
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tight text-[#132238] sm:text-4xl">
              {isAr ? 'الأكثر مبيعاً' : 'Popular Products'}
            </h2>
          </div>

          <Link to="/shop">
            <Button variant="primary" size="sm">
              {t('home.viewAll')}
            </Button>
          </Link>
        </div>

        {productsQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-3/4 w-full rounded-[2px]" />
            ))}
          </div>
        ) : productsQuery.isError ? (
          <div className="rounded-sm border border-[#132238]/12 bg-[#FFFFFF] p-6 text-center text-[#132238] shadow-xs">
            <p className="font-bold">{t('checkout.errors.generic')}</p>
            <Button variant="secondary" className="mt-3" onClick={() => productsQuery.refetch()}>
              {t('catalog.retry')}
            </Button>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
            {(productsQuery.data ?? []).map((product) => (
              <ProductCard key={product.id} product={product} tiers={tiersQuery.data ?? []} />
            ))}
          </StaggerGrid>
        )}
      </section>

      {/* 4 — Customer reviews */}
      <TestimonialsSection testimonials={testimonials} />
    </PageTransition>
  );
}
