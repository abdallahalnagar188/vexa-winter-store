import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useDir } from '@/shared/hooks/useDir';
import { sanitizeSafeUrl } from '@/shared/validation/url';
import { cn } from '@/shared/components/ui/cn';
import type { HomepageHero } from '@/shared/types/domain';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SLIDE_DURATION_MS = 6000;

const FALLBACK: HomepageHero = {
  id: 'fallback',
  badge_ar: 'مجموعة شتاء 2026 — مصر',
  badge_en: 'WINTER 2026 COLLECTION — EGYPT',
  title_ar: 'دفء الشتاء بأناقة عصرية',
  title_en: 'Modern Winter Essentials',
  subtitle_ar: 'خامات قطنية وصوفية ثقيلة مصممة للشتاء المصري.',
  subtitle_en: 'Heavyweight Egyptian cottons built for the local winter.',
  primary_cta_ar: 'تسوق المجموعة الآن',
  primary_cta_en: 'Shop Collection',
  primary_cta_link: '/shop',
  secondary_cta_ar: 'تتبع طلبك',
  secondary_cta_en: 'Track Order',
  secondary_cta_link: '/track',
  // Wide flat-lay placeholder in the campaign-banner style. Replace it with the
  // brand's own shot from the admin homepage CMS (Hero -> صورة البانر).
  hero_image_url:
    'https://images.unsplash.com/photo-1548768041-2fceab4c0b85?auto=format&fit=crop&w=2400&q=80',
  floating_tag_title_ar: '',
  floating_tag_title_en: '',
  floating_tag_badge_ar: '',
  floating_tag_badge_en: '',
  stat_1_value: '',
  stat_1_label_ar: '',
  stat_1_label_en: '',
  stat_2_value: '',
  stat_2_label_ar: '',
  stat_2_label_en: '',
  stat_3_value: '',
  stat_3_label_ar: '',
  stat_3_label_en: '',
  display_order: 0,
  is_active: true,
  updated_at: '',
};

interface HomeBannerProps {
  heroes?: HomepageHero[];
}

/**
 * Full-bleed campaign banner — the first thing on the homepage.
 * One wide image per slide with the headline and CTA laid over it.
 */
export function HomeBanner({ heroes = [] }: HomeBannerProps) {
  const { lang } = useDir();
  const isAr = lang === 'ar';
  const prefersReducedMotion = Boolean(useReducedMotion());

  const slides = heroes.length > 0 ? heroes : [FALLBACK];
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const safeIdx = idx % slides.length;
  const hero = slides[safeIdx] ?? FALLBACK;

  useEffect(() => {
    if (slides.length <= 1 || paused || prefersReducedMotion) return;
    const id = window.setInterval(
      () => setIdx((prev) => (prev + 1) % slides.length),
      SLIDE_DURATION_MS,
    );
    return () => window.clearInterval(id);
  }, [slides.length, paused, prefersReducedMotion]);

  const badge = isAr ? hero.badge_ar : hero.badge_en || hero.badge_ar;
  const title = isAr ? hero.title_ar : hero.title_en || hero.title_ar;
  const cta = isAr ? hero.primary_cta_ar : hero.primary_cta_en || hero.primary_cta_ar;

  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-[12px] bg-[#000000] sm:aspect-16/9 lg:aspect-[2.4/1]">
        <AnimatePresence mode="sync">
          <motion.img
            key={hero.id}
            src={hero.hero_image_url || FALLBACK.hero_image_url}
            alt={title}
            fetchPriority="high"
            decoding="async"
            initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.9, ease: EASE }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Just enough shade for the lettering to hold on any photo */}
        <div className="pointer-events-none absolute inset-0 bg-black/25" />

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            key={`${hero.id}-copy`}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
            className="px-6 text-center sm:px-10"
          >
            {badge && (
              <p className="banner-graffiti mb-1 text-base font-black uppercase italic leading-none sm:mb-2 sm:text-2xl lg:text-3xl">
                {badge}
              </p>
            )}

            <h1 className="banner-graffiti text-4xl font-black uppercase italic leading-[0.92] sm:text-6xl lg:text-8xl">
              {title}
            </h1>

            <Link
              to={sanitizeSafeUrl(hero.primary_cta_link, '/shop')}
              className="mt-6 inline-flex min-h-11 items-center bg-white px-8 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1C1C1C] transition-colors hover:bg-[#1C1C1C] hover:text-white sm:mt-8"
            >
              {cta}
            </Link>
          </motion.div>
        </div>

        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                aria-current={i === safeIdx}
                onClick={() => setIdx(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === safeIdx ? 'w-7 bg-[#1C1C1C]' : 'w-1.5 bg-white/55 hover:bg-white/80',
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
