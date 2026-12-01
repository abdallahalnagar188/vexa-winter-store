import { cn } from '@/shared/components/ui/cn';

interface ColorOnlyPlaceholderProps {
  colorName: string;
  colorHex?: string | null;
  /** 'card' is the compact catalogue tile, 'gallery' the product page panel. */
  variant?: 'card' | 'gallery';
  className?: string;
}

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Shown when a colour has no photograph of its own. Showing the product's
 * primary image instead would put, say, a grey hoodie behind the word "بيج",
 * so this renders the colour itself and says plainly that the photo is missing.
 */
export function ColorOnlyPlaceholder({
  colorName,
  colorHex,
  variant = 'gallery',
  className,
}: ColorOnlyPlaceholderProps) {
  const hex = (colorHex ?? '').trim();
  const safeHex = HEX_RE.test(hex) ? hex : '#D4D4D4';
  const isCard = variant === 'card';

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col items-center justify-center gap-3 bg-[#F5F5F5] text-center',
        isCard ? 'gap-2 px-3' : 'gap-3.5 px-6',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'rounded-full border border-black/15 shadow-[inset_0_2px_6px_rgba(255,255,255,0.45),0_1px_3px_rgba(0,0,0,0.12)]',
          isCard ? 'h-12 w-12' : 'h-24 w-24',
        )}
        style={{ backgroundColor: safeHex }}
      />
      <div className="space-y-0.5">
        <p
          className={cn('font-bold leading-tight text-[#1C1C1C]', isCard ? 'text-xs' : 'text-base')}
        >
          {colorName}
        </p>
        <p className={cn('leading-snug text-[#1C1C1C]/55', isCard ? 'text-[10px]' : 'text-xs')}>
          صورة هذا اللون غير متاحة حالياً
        </p>
      </div>
    </div>
  );
}
