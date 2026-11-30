import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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
  const { lang, isRtl } = useDir();
  const isAr = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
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
  const subtitle = isAr ? hero.subtitle_ar : hero.subtitle_en || hero.subtitle_ar;
  const cta = isAr ? hero.primary_cta_ar : hero.primary_cta_en || hero.primary_cta_ar;

  return (
    <section
      className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-4/5 w-full overflow-hidden rounded-[2px] bg-[#0C1626] sm:aspect-16/9 lg:aspect-[2.4/1]">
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

        {/* Readability scrim — stronger on the text side */}
        <div
          className={cn(
            'pointer-events-none absolute inset-0',
            isRtl
              ? 'bg-linear-to-l from-[#070B12]/85 via-[#070B12]/40 to-transparent'
              : 'bg-linear-to-r from-[#070B12]/85 via-[#070B12]/40 to-transparent',
          )}
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#070B12]/70 via-transparent to-transparent" />

        <div className="absolute inset-0 flex items-center">
          <motion.div
            key={`${hero.id}-copy`}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
            className="max-w-xl px-6 sm:px-10 lg:px-14"
          >
            {badge && (
              <div className="mb-3 flex items-center gap-2.5">
                <span className="h-[2px] w-6 bg-[#FF6B1A]" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-white/85 sm:text-xs">
                  {badge}
                </span>
              </div>
            )}

            <h1 className="text-3xl font-black leading-[1.15] text-white sm:text-5xl lg:text-6xl">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80 sm:mt-4 sm:text-base">
                {subtitle}
              </p>
            )}

            <Link
              to={sanitizeSafeUrl(hero.primary_cta_link, '/shop')}
              className="group mt-6 inline-flex min-h-12 items-center gap-2.5 rounded-[2px] bg-[#FF6B1A] px-7 text-sm font-extrabold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#E85A0C] sm:mt-8"
            >
              <span>{cta}</span>
              <ArrowIcon
                className={cn(
                  'h-4 w-4 transition-transform duration-200',
                  isRtl ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1',
                )}
              />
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
                  i === safeIdx ? 'w-7 bg-[#FF6B1A]' : 'w-1.5 bg-white/55 hover:bg-white/80',
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
