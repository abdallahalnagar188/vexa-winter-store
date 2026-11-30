import { Quote, Star } from 'lucide-react';
import { useDir } from '@/shared/hooks/useDir';
import { Carousel } from '@/shared/components/ui/Carousel';
import { cn } from '@/shared/components/ui/cn';
import type { HomepageTestimonial } from '@/shared/types/domain';

interface TestimonialsSectionProps {
  testimonials: HomepageTestimonial[];
}

/**
 * "آراء عملائنا" — swipeable wall of real customer reviews (photo or video),
 * managed from the admin homepage CMS.
 */
export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const { lang } = useDir();
  const isAr = lang === 'ar';

  if (testimonials.length === 0) return null;

  return (
    <section className="border-t border-[#132238]/10 bg-[#ECE9E0] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black tracking-tight text-[#132238] sm:text-4xl">
            {isAr ? 'آراء عملائنا عن أثر' : "What Our Customers Say About أثر"}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#132238]/70 sm:text-base">
            {isAr
              ? 'آراء حقيقية من عملائنا بعد ما استلموا أوردراتهم 🤍'
              : 'Real feedback from customers after their orders arrived 🤍'}
          </p>
        </div>

        <Carousel
          ariaLabel={isAr ? 'آراء العملاء' : 'Customer reviews'}
          slideClassName="w-[72%] sm:w-[44%] lg:w-[23.5%]"
        >
          {testimonials.map((item) => {
            const quote = isAr ? item.quote_ar : item.quote_en || item.quote_ar;

            return (
              <figure
                key={item.id}
                className="flex h-full flex-col overflow-hidden rounded-[2px] border border-[#132238]/12 bg-[#FFFFFF] shadow-xs transition-shadow duration-300 hover:shadow-lg"
              >
                <div className="relative aspect-4/5 w-full bg-[#132238]/5">
                  {item.media_type === 'video' ? (
                    <video
                      src={item.media_url}
                      poster={item.poster_url || undefined}
                      controls
                      playsInline
                      preload="none"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.media_url}
                      alt={item.customer_name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                <figcaption className="flex flex-1 flex-col gap-2 p-4">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          'h-3.5 w-3.5',
                          i < item.rating
                            ? 'fill-[#FF6B1A] text-[#FF6B1A]'
                            : 'text-[#132238]/20',
                        )}
                      />
                    ))}
                  </div>

                  {quote && (
                    <blockquote className="relative flex-1 text-sm leading-relaxed text-[#132238]/85">
                      <Quote className="mb-1 h-3.5 w-3.5 text-[#FF6B1A]" />
                      {quote}
                    </blockquote>
                  )}

                  <div className="mt-1 border-t border-[#132238]/10 pt-2">
                    <p className="text-sm font-extrabold text-[#132238]">{item.customer_name}</p>
                    {item.handle && (
                      <p className="text-xs text-[#132238]/55">{item.handle}</p>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}
