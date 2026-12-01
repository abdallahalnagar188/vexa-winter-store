import { cn } from '@/shared/components/ui/cn';

interface ColorSwatchProps {
  name: string;
  hex?: string | null;
  /** Hide the colour name and render the dot only. */
  dotOnly?: boolean;
  className?: string;
}

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

/** A colour without a usable hex still gets a dot — a hatched one, so it reads
 *  as "no colour set" instead of silently disappearing into the background. */
function normalizeHex(hex?: string | null): string | null {
  const clean = (hex ?? '').trim();
  return HEX_RE.test(clean) ? clean : null;
}

export function ColorSwatch({ name, hex, dotOnly = false, className }: ColorSwatchProps) {
  const safeHex = normalizeHex(hex);
  const label = name?.trim() || 'بدون لون';

  return (
    <span
      className={cn('inline-flex min-w-0 items-center gap-1.5 align-middle', className)}
      title={safeHex ? `${label} — ${safeHex}` : `${label} — لون غير محدد`}
    >
      <span
        aria-hidden="true"
        className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/25 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.45)]"
        style={
          safeHex
            ? { backgroundColor: safeHex }
            : {
                backgroundImage: 'repeating-linear-gradient(45deg,#D4D4D4 0 3px,#FFFFFF 3px 6px)',
              }
        }
      />
      {!dotOnly && <span className="truncate font-semibold">{label}</span>}
    </span>
  );
}
