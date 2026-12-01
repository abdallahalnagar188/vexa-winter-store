import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ProductWithDetails } from '@/shared/types/domain';
import { resolveTiers, type PricingTier } from '@/shared/pricing/tiers';
import { useDir } from '@/shared/hooks/useDir';
import { formatEGP } from '@/lib/format';
import { AnimatedProductCard } from '@/shared/components/motion/AnimatedProductCard';
import { cn } from '@/shared/components/ui/cn';
import { ColorOnlyPlaceholder } from './ColorOnlyPlaceholder';

interface ProductCardProps {
  product: ProductWithDetails;
  tiers: PricingTier[];
}

const FALLBACK_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 533"><rect width="400" height="533" fill="#F5F5F5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#1C1C1C" font-family="sans-serif" font-size="22" font-weight="bold">أثر</text></svg>',
  );

export function ProductCard({ product, tiers }: ProductCardProps) {
  const { t } = useTranslation();
  const { lang } = useDir();
  const isAr = lang === 'ar';

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [hoveredColor, setHoveredColor] = useState<string | null>(null);

  const colorImageMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const img of product.product_images) {
      if (img.color_name && !map.has(img.color_name)) map.set(img.color_name, img.url);
    }
    return map;
  }, [product.product_images]);

  const colors = useMemo(
    () =>
      Array.from(
        new Map(
          product.product_variants.map((v) => [
            v.color_name,
            { name: v.color_name, hex: v.color_hex ?? '#1C1C1C' },
          ]),
        ).values(),
      ),
    [product.product_variants],
  );

  const activeColorName =
    hoveredColor ??
    selectedColor ??
    product.product_variants.find((v) => v.is_active && v.stock > 0)?.color_name ??
    colors[0]?.name ??
    null;

  const colorImg = activeColorName ? colorImageMap.get(activeColorName) : undefined;

  // A colour the shoot never covered must not borrow another colour's photo —
  // only an untagged image is a legitimate stand-in for every colour.
  const untaggedImg = product.product_images.find((img) => img.color_name === null)?.url;
  const showColorPlaceholder = Boolean(activeColorName) && !colorImg && untaggedImg === undefined;

  const baseImg =
    colorImg ??
    product.product_images.find((img) => img.is_primary)?.url ??
    product.product_images[0]?.url ??
    FALLBACK_IMG;

  const secondaryImg = !hoveredColor && !selectedColor ? product.product_images[1]?.url : undefined;

  const totalStock = product.product_variants.reduce((acc, v) => acc + v.stock, 0);
  const isSoldOut = totalStock <= 0;

  const lowestTier = resolveTiers(product.id, tiers)[0];
  const title = isAr ? product.title_ar : product.title_en || product.title_ar;

  // The bundle tier wins when one exists; otherwise the badge reflects the
  // product's own markdown (compare_at_price -> base_price).
  const comparePct =
    product.compare_at_price !== null && product.compare_at_price > product.base_price
      ? Math.round(
          ((product.compare_at_price - product.base_price) / product.compare_at_price) * 100,
        )
      : null;

  const discountLabel = isSoldOut
    ? null
    : lowestTier
      ? lowestTier.type === 'percent'
        ? `-${lowestTier.value}%`
        : isAr
          ? `-${lowestTier.value} ج.م`
          : `-${lowestTier.value} EGP`
      : comparePct !== null
        ? `-${comparePct}%`
        : null;

  return (
    <AnimatedProductCard>
      <div className="group flex h-full flex-col text-[#1C1C1C]">
        <Link to={`/product/${product.slug}`} className="block">
          <div className="relative aspect-3/4 overflow-hidden rounded-[12px] bg-[#F5F5F5]">
            {showColorPlaceholder ? (
              <ColorOnlyPlaceholder
                colorName={activeColorName ?? ''}
                colorHex={colors.find((c) => c.name === activeColorName)?.hex}
                variant="card"
              />
            ) : (
              <img
                src={baseImg}
                alt={activeColorName ? `${title} - ${activeColorName}` : title}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  if (e.currentTarget.src !== FALLBACK_IMG) e.currentTarget.src = FALLBACK_IMG;
                }}
                className={cn(
                  'h-full w-full object-cover transition-opacity duration-500 ease-out',
                  secondaryImg && 'group-hover:opacity-0',
                )}
              />
            )}

            {secondaryImg && (
              <img
                src={secondaryImg}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
              />
            )}

            {/* Discount tag, top-start — neo puts its -36% here */}
            {discountLabel && (
              <span className="absolute start-2.5 top-2.5 z-10 bg-[#1C1C1C] px-2 py-1 text-[11px] font-bold text-white tabular-nums">
                {discountLabel}
              </span>
            )}

            {product.is_new && !discountLabel && !isSoldOut && (
              <span className="absolute start-2.5 top-2.5 z-10 bg-[#1C1C1C] px-2 py-1 text-[11px] font-bold text-white">
                {t('catalog.newTag')}
              </span>
            )}

            {isSoldOut && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/65">
                <span className="bg-[#1C1C1C] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white">
                  {t('catalog.soldOut')}
                </span>
              </div>
            )}
          </div>
        </Link>

        {/* Centred caption block */}
        <div className="flex flex-1 flex-col items-center pt-3.5 text-center">
          {colors.length > 0 && (
            <div className="mb-2.5 flex items-center justify-center gap-1.5">
              {colors.slice(0, 6).map((c) => {
                const isActive = (hoveredColor ?? activeColorName) === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    title={c.name}
                    aria-label={c.name}
                    onMouseEnter={() => setHoveredColor(c.name)}
                    onMouseLeave={() => setHoveredColor(null)}
                    onClick={() => setSelectedColor(c.name)}
                    className={cn(
                      'h-3.5 w-3.5 cursor-pointer rounded-full border transition-colors',
                      isActive ? 'border-[#1C1C1C]' : 'border-black/15 hover:border-black/40',
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                );
              })}
            </div>
          )}

          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="text-[13px] font-semibold leading-snug text-[#1C1C1C] hover:opacity-60 sm:text-sm">
              {title}
            </h3>
          </Link>

          <div className="mt-1.5 flex flex-wrap items-baseline justify-center gap-2">
            <span className="text-[13px] font-bold text-[#1C1C1C] tabular-nums sm:text-sm">
              {formatEGP(product.base_price, lang)}
            </span>
            {product.compare_at_price !== null && product.compare_at_price > product.base_price && (
              <span className="text-[11px] font-medium text-[#1C1C1C]/45 line-through tabular-nums sm:text-xs">
                {formatEGP(product.compare_at_price, lang)}
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className={cn(
              'mt-3 inline-flex min-h-9 w-full items-center justify-center bg-[#1C1C1C] px-4 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-black',
              isSoldOut && 'pointer-events-none opacity-40',
            )}
          >
            {isAr ? 'اختر الخيارات' : 'Select options'}
          </Link>
        </div>
      </div>
    </AnimatedProductCard>
  );
}
