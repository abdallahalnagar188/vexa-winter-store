import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDir } from '@/shared/hooks/useDir';
import { cn } from './cn';

interface CarouselProps {
  children: ReactNode;
  /** Tailwind classes controlling each slide's width (applied to every child wrapper). */
  slideClassName?: string;
  className?: string;
  trackClassName?: string;
  showArrows?: boolean;
  showDots?: boolean;
  ariaLabel?: string;
}

/**
 * Scroll-snap carousel used across the homepage (offers + testimonials).
 * Native horizontal scrolling keeps touch/trackpad behaviour correct and works
 * in RTL without transform math; arrows and dots just drive scrollLeft.
 */
export function Carousel({
  children,
  slideClassName = 'w-[78%] sm:w-[48%] lg:w-[32%]',
  className,
  trackClassName,
  showArrows = true,
  showDots = true,
  ariaLabel,
}: CarouselProps) {
  const { isRtl } = useDir();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [slideCount, setSlideCount] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const slides = Array.isArray(children) ? children.flat() : [children];

  const syncState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const items = Array.from(track.children) as HTMLElement[];
    setSlideCount(items.length);
    if (items.length === 0) return;

    // Nearest slide to the track's leading edge, measured in the document's own
    // direction so this works for both LTR and RTL.
    const trackBox = track.getBoundingClientRect();
    const edge = isRtl ? trackBox.right : trackBox.left;
    let nearest = 0;
    let nearestDist = Infinity;
    items.forEach((item, idx) => {
      const box = item.getBoundingClientRect();
      const itemEdge = isRtl ? box.right : box.left;
      const dist = Math.abs(itemEdge - edge);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = idx;
      }
    });
    setActiveIdx(nearest);

    const maxScroll = track.scrollWidth - track.clientWidth;
    const progress = Math.abs(track.scrollLeft);
    setHasOverflow(maxScroll > 4);
    setAtStart(progress <= 2);
    setAtEnd(progress >= maxScroll - 2);
  }, [isRtl]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    syncState();

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncState);
    };

    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncState);
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncState);
    };
  }, [syncState, slides.length]);

  const scrollToIndex = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const item = track.children[idx] as HTMLElement | undefined;
    if (!item) return;

    // offsetLeft can't be used here: in RTL the browser reports scrollLeft as a
    // negative offset from the right edge, so scroll by the measured distance
    // between the track's leading edge and the target slide's instead.
    const trackBox = track.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    const delta = isRtl ? itemBox.right - trackBox.right : itemBox.left - trackBox.left;

    track.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const step = (dir: 1 | -1) => {
    const next = Math.min(Math.max(activeIdx + dir, 0), Math.max(slides.length - 1, 0));
    scrollToIndex(next);
  };

  const prevDisabled = atStart;
  const nextDisabled = atEnd;

  return (
    <div className={cn('relative', className)}>
      <div
        ref={trackRef}
        role="region"
        aria-label={ariaLabel}
        className={cn(
          'carousel-track flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 sm:gap-6',
          trackClassName,
        )}
      >
        {slides.map((slide, idx) => (
          <div key={idx} className={cn('shrink-0 snap-start', slideClassName)}>
            {slide}
          </div>
        ))}
      </div>

      {showArrows && hasOverflow && (
        <>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => step(-1)}
            disabled={prevDisabled}
            className={cn(
              'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[#132238]/15 bg-[#FFFFFF]/95 text-[#132238] shadow-md transition-all hover:border-[#FF6B1A] hover:text-[#FF6B1A] disabled:pointer-events-none disabled:opacity-0 sm:flex',
              isRtl ? 'right-0 translate-x-1/2' : 'left-0 -translate-x-1/2',
            )}
          >
            {isRtl ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => step(1)}
            disabled={nextDisabled}
            className={cn(
              'absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[#132238]/15 bg-[#FFFFFF]/95 text-[#132238] shadow-md transition-all hover:border-[#FF6B1A] hover:text-[#FF6B1A] disabled:pointer-events-none disabled:opacity-0 sm:flex',
              isRtl ? 'left-0 -translate-x-1/2' : 'right-0 translate-x-1/2',
            )}
          >
            {isRtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>
        </>
      )}

      {showDots && hasOverflow && (
        <div className="mt-5 flex items-center justify-center gap-2">
          {Array.from({ length: slideCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              aria-current={idx === activeIdx}
              onClick={() => scrollToIndex(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                idx === activeIdx
                  ? 'w-6 bg-[#FF6B1A]'
                  : 'w-1.5 bg-[#132238]/25 hover:bg-[#132238]/45',
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
