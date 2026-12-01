import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Ruler, ShoppingBag, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { PageTransition } from '@/shared/components/motion/PageTransition';
import { AnimatedDiscountBadge } from '@/shared/components/motion/AnimatedDiscountBadge';
import { ProductGallery } from '@/features/storefront/components/ProductGallery';
import { VariantPicker } from '@/features/storefront/components/VariantPicker';
import { TierOfferBanner } from '@/features/storefront/components/TierOfferBanner';
import { useProduct } from '@/features/storefront/api/useProduct';
import { useTiers } from '@/features/storefront/api/useTiers';
import { useCartStore } from '@/features/cart/cartStore';
import { calculateCart } from '@/shared/pricing/calculateCart';
import { resolveTiers } from '@/shared/pricing/tiers';
import { useDir } from '@/shared/hooks/useDir';
import { useSeo } from '@/shared/hooks/useSeo';
import { JsonLd } from '@/shared/components/seo/JsonLd';
import { buildProductJsonLd } from '@/shared/seo/seoUtils';
import { formatEGP } from '@/lib/format';
import { trackPixelEvent } from '@/lib/analytics';
import { trackStorefrontEvent } from '@/lib/storefrontTracker';
import { Button } from '@/shared/components/ui/Button';
import { Dialog } from '@/shared/components/ui/Dialog';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { PriceTag } from '@/shared/components/ui/PriceTag';
import { QuantityStepper } from '@/shared/components/ui/QuantityStepper';
import { Skeleton } from '@/shared/components/ui/Skeleton';

export function ProductPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const { lang } = useDir();
  const productQuery = useProduct(slug);
  const tiersQuery = useTiers();

  const addToCart = useCartStore((s) => s.add);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const cartItems = useCartStore((s) => s.items);

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [pickerError, setPickerError] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const flashTimerRef = useRef<number | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const product = productQuery.data;
  const title = product
    ? lang === 'ar'
      ? product.title_ar
      : product.title_en || product.title_ar
    : t('nav.shop');
  const description = product
    ? lang === 'ar'
      ? product.description_ar
      : product.description_en || product.description_ar
    : undefined;
  const primaryImageUrl = product
    ? (product.product_images.find((img) => img.is_primary)?.url ??
      product.product_images[0]?.url ??
      null)
    : null;
  const hasActiveStock = product
    ? product.product_variants.some((v) => v.is_active && v.stock > 0)
    : false;
  const categoryName = product?.category
    ? lang === 'ar'
      ? product.category.name_ar
      : product.category.name_en || product.category.name_ar
    : null;

  useSeo({
    title,
    description: description || undefined,
    canonicalPath: slug ? `/product/${slug}` : undefined,
    ogImage: primaryImageUrl,
    ogType: product ? 'product' : 'website',
    noIndex: !productQuery.isLoading && !product ? true : undefined,
  });

  useEffect(() => {
    if (!product) return;
    trackPixelEvent('ViewContent', {
      content_ids: [product.id],
      content_name: product.title_en || product.title_ar,
      value: product.base_price,
      currency: 'EGP',
    });
    trackStorefrontEvent('product_view', {
      path: `/product/${product.slug}`,
      productId: product.id,
    });
    const firstAvailable = product.product_variants.find((v) => v.is_active && v.stock > 0);
    if (firstAvailable) {
      setSelectedColor((prev) => prev ?? firstAvailable.color_name);
    }
  }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const selectedVariant = useMemo(() => {
    if (!product || !selectedColor || !selectedSize) return null;
    const normColor = selectedColor.trim().toLowerCase();
    const normSize = selectedSize.trim().toLowerCase();
    return (
      product.product_variants.find(
        (v) =>
          v.color_name.trim().toLowerCase() === normColor &&
          v.size.trim().toLowerCase() === normSize,
      ) ?? null
    );
  }, [product, selectedColor, selectedSize]);

  // Swatch for the active colour — the gallery needs it when that colour has
  // no photograph, so it can show the colour instead of another colour's photo.
  const selectedColorHex = useMemo(() => {
    if (!product || !selectedColor) return null;
    const norm = selectedColor.trim().toLowerCase();
    return (
      product.product_variants.find((v) => v.color_name.trim().toLowerCase() === norm)?.color_hex ??
      null
    );
  }, [product, selectedColor]);

  const productTiers = useMemo(
    () => (product ? resolveTiers(product.id, tiersQuery.data ?? []) : []),
    [product, tiersQuery.data],
  );

  const productCartItems = useMemo(
    () => (product ? cartItems.filter((i) => i.productId === product.id) : []),
    [cartItems, product],
  );

  // Strictly reflect ONLY the locally selected quantity (never inCartQty + qty)
  const localPriced = useMemo(() => {
    if (!product) return null;
    return calculateCart({
      lines: [
        {
          lineKey: '__local__',
          variantId: selectedVariant?.id ?? 'local-current',
          productId: product.id,
          unitPrice: product.base_price,
          quantity: qty,
        },
      ],
      tiers: tiersQuery.data ?? [],
      shippingFee: null,
      freeShippingThreshold: 0,
    });
  }, [product, selectedVariant?.id, qty, tiersQuery.data]);

  const localGroup = product && localPriced ? localPriced.groups[product.id] : undefined;

  // Strictly reflect ONLY what is actually in the cart right now for this product
  const inCartPriced = useMemo(() => {
    if (!product || productCartItems.length === 0) return null;
    return calculateCart({
      lines: productCartItems.map((i) => ({
        lineKey: i.cartItemKey,
        variantId: i.variantId,
        productId: product.id,
        unitPrice: product.base_price,
        quantity: i.quantity,
      })),
      tiers: tiersQuery.data ?? [],
      shippingFee: null,
      freeShippingThreshold: 0,
    });
  }, [product, productCartItems, tiersQuery.data]);

  const inCartGroup = product && inCartPriced ? inCartPriced.groups[product.id] : undefined;
  const inCartQty = inCartGroup?.totalQty ?? 0;
  const cartNextHint = inCartGroup?.nextTierHint ?? null;

  const handleAdd = () => {
    if (!product) return;
    if (!selectedColor || !selectedSize || !selectedVariant || selectedVariant.stock <= 0) {
      setPickerError(true);
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setPickerError(false);
    const colorImages = product.product_images.filter(
      (img) => img.color_name === selectedVariant.color_name || img.color_name === null,
    );
    const primaryColorImg = colorImages.find((img) => img.is_primary) ?? colorImages[0];
    addToCart(
      {
        variantId: selectedVariant.id,
        productId: product.id,
        quantity: qty,
        snapshot: {
          titleAr: product.title_ar,
          titleEn: product.title_en,
          size: selectedVariant.size,
          colorName: selectedVariant.color_name,
          colorHex: selectedVariant.color_hex,
          imageUrl: primaryColorImg?.url ?? null,
          slug: product.slug,
        },
      },
      selectedVariant.stock,
    );
    trackPixelEvent('AddToCart', {
      content_ids: [product.id],
      value: product.base_price * qty,
      currency: 'EGP',
    });
    trackStorefrontEvent('add_to_cart', {
      path: `/product/${product.slug}`,
      productId: product.id,
    });
    setQty(1);
    setSelectedSize(null);
    setAddedFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setAddedFlash(false), 1300);

    toast.success(
      t('product.addedVariantToast', {
        title,
        color: selectedVariant.color_name,
        size: selectedVariant.size,
      }),
      {
        action: {
          label: t('cart.viewCart'),
          onClick: () => openDrawer(),
        },
      },
    );
  };

  if (productQuery.isLoading) {
    return (
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
        <Skeleton className="aspect-4/5 w-full rounded-none" />
        <Skeleton className="h-96 w-full rounded-none" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <EmptyState headingLevel="h1" title={t('catalog.noProducts')} />
      </div>
    );
  }

  const maxOrderQty = selectedVariant ? Math.min(10, Math.max(1, selectedVariant.stock)) : 10;
  const productJsonLd = buildProductJsonLd({
    slug: product.slug,
    name: title,
    description: description || title,
    images: product.product_images.map((img) => img.url),
    sku: selectedVariant?.sku || product.product_variants[0]?.sku || product.slug,
    priceEgp: product.base_price,
    inStock: hasActiveStock,
    homeLabel: t('nav.home'),
    categoryName,
    categorySlug: product.category?.slug ?? null,
  });

  return (
    <PageTransition className="mx-auto max-w-6xl px-4 pb-28 pt-8 sm:px-6 lg:pb-12">
      <JsonLd id="product-schema" data={productJsonLd} />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <ProductGallery
            images={product.product_images}
            title={title}
            selectedColor={selectedColor}
            selectedColorHex={selectedColorHex}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-5 rounded-none border border-[#1C1C1C]/12 bg-[#FFFFFF] p-5 text-[#1C1C1C] shadow-xl sm:p-7 lg:col-span-6">
          <div>
            {product.is_new && (
              <span className="mb-2 inline-block rounded-none bg-[#1C1C1C] px-3 py-0.5 text-xs font-extrabold text-[#FFFFFF]">
                {t('catalog.newTag')}
              </span>
            )}
            <h1 className="text-2xl font-black sm:text-3xl">{title}</h1>
            <div className="mt-3">
              <PriceTag
                price={product.base_price}
                originalPrice={product.compare_at_price ?? undefined}
                size="lg"
              />
            </div>
          </div>

          <TierOfferBanner
            tiers={productTiers}
            activeMinQty={
              inCartGroup?.appliedTier?.minQty ?? localGroup?.appliedTier?.minQty ?? null
            }
          />

          <div ref={pickerRef} className="space-y-4">
            <VariantPicker
              variants={product.product_variants}
              selectedColor={selectedColor}
              selectedSize={selectedSize}
              onSelectColor={(c) => {
                setSelectedColor(c);
                setPickerError(false);
                setQty(1);
                if (selectedSize) {
                  const stillAvailable = product.product_variants.some(
                    (v) =>
                      v.is_active &&
                      v.stock > 0 &&
                      v.color_name.trim().toLowerCase() === c.trim().toLowerCase() &&
                      v.size.trim().toLowerCase() === selectedSize.trim().toLowerCase(),
                  );
                  if (!stillAvailable) {
                    setSelectedSize(null);
                  }
                }
              }}
              onSelectSize={(s) => {
                setSelectedSize(s);
                setPickerError(false);
                setQty(1);
              }}
            />

            {pickerError && (
              <p className="rounded-none bg-rose-100 px-3 py-2 text-xs font-bold text-rose-800">
                {t('product.pickVariantError')}
              </p>
            )}

            {selectedVariant && (
              <div className="text-xs font-bold">
                {selectedVariant.stock <= 0 ? (
                  <span className="text-rose-700">{t('product.outOfStock')}</span>
                ) : selectedVariant.stock <= 3 ? (
                  <span className="text-[#1C1C1C]">
                    {t('product.onlyLeft', { count: selectedVariant.stock })}
                  </span>
                ) : (
                  <span className="text-[#1C1C1C]">{t('product.inStock')}</span>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1C1C1C]/12 pt-4">
            <div>
              <span className="mb-1.5 block text-xs font-bold text-[#1C1C1C]/75">
                {t('product.quantity')}
              </span>
              <QuantityStepper value={qty} max={maxOrderQty} onChange={setQty} />
            </div>

            <button
              type="button"
              onClick={() => setSizeGuideOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#1C1C1C] underline"
            >
              <Ruler className="h-4 w-4 text-[#1C1C1C]" />
              <span>{t('product.sizeGuide')}</span>
            </button>
          </div>

          {localGroup && (
            <div className="rounded-none border border-[#1C1C1C]/12 bg-[#F5F5F5] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#1C1C1C]/75">
                <span>{t('product.selectedSubtotal')}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <PriceTag
                  price={localGroup.groupTotal}
                  originalPrice={
                    localGroup.groupDiscount > 0 ? localGroup.groupOriginal : undefined
                  }
                  size="lg"
                />
                {localGroup.groupDiscount > 0 && (
                  <AnimatedDiscountBadge>
                    {t('offers.youSave', {
                      amount: formatEGP(localGroup.groupDiscount, lang),
                    })}
                  </AnimatedDiscountBadge>
                )}
              </div>
            </div>
          )}

          <Button
            variant={addedFlash ? 'secondary' : 'primary'}
            size="lg"
            onClick={handleAdd}
            className="hidden w-full lg:inline-flex"
          >
            {addedFlash ? (
              <Check className="h-5 w-5 text-[#1C1C1C]" />
            ) : (
              <ShoppingBag className="h-5 w-5" />
            )}
            <span>{addedFlash ? t('product.addedBtn') : t('product.addToCart')}</span>
          </Button>

          {inCartQty > 0 && inCartGroup && (
            <div className="space-y-2 rounded-none border border-[#1C1C1C]/20 bg-[#FFFFFF] p-3.5 text-xs text-[#1C1C1C]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 font-extrabold text-[#1C1C1C]">
                  <Check className="h-4 w-4 shrink-0 text-[#1C1C1C]" />
                  <span>
                    {inCartGroup.groupDiscount > 0
                      ? t('product.inCartStatusSaved', {
                          count: inCartQty,
                          total: formatEGP(inCartGroup.groupTotal, lang),
                          saved: formatEGP(inCartGroup.groupDiscount, lang),
                        })
                      : t('product.inCartStatus', {
                          count: inCartQty,
                          total: formatEGP(inCartGroup.groupTotal, lang),
                        })}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openDrawer}
                  className="shrink-0 bg-white"
                >
                  {t('cart.viewCart')}
                </Button>
              </div>

              {cartNextHint && (
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1C1C1C]">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {cartNextHint.type === 'percent'
                      ? cartNextHint.addQty === 1
                        ? t('offers.addOneMoreAnyPct', { val: cartNextHint.value })
                        : t('offers.addMorePct', {
                            qty: cartNextHint.addQty,
                            val: cartNextHint.value,
                          })
                      : cartNextHint.addQty === 1
                        ? t('offers.addOneMoreAnyFixed', { val: cartNextHint.value })
                        : t('offers.addMoreFixed', {
                            qty: cartNextHint.addQty,
                            val: cartNextHint.value,
                          })}
                  </span>
                </div>
              )}
            </div>
          )}

          {description && (
            <div className="border-t border-[#1C1C1C]/12 pt-4">
              <h2 className="mb-1.5 text-sm font-extrabold">{t('product.description')}</h2>
              <p className="text-sm leading-relaxed text-[#1C1C1C]/80">{description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Sticky mobile Add to Cart bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#1C1C1C]/15 bg-[#FFFFFF]/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-[#1C1C1C]/70">{title}</p>
            <PriceTag
              price={localGroup?.groupTotal ?? product.base_price * qty}
              originalPrice={
                localGroup && localGroup.groupDiscount > 0 ? localGroup.groupOriginal : undefined
              }
              size="sm"
            />
          </div>
          <Button
            variant={addedFlash ? 'secondary' : 'primary'}
            size="md"
            onClick={handleAdd}
            className="shrink-0"
          >
            {addedFlash ? (
              <Check className="h-4 w-4 text-[#1C1C1C]" />
            ) : (
              <ShoppingBag className="h-4 w-4" />
            )}
            <span>{addedFlash ? t('product.addedBtn') : t('product.addToCart')}</span>
          </Button>
        </div>
      </div>

      <Dialog
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title={t('product.sizeGuide')}
      >
        <div className="overflow-x-auto text-sm">
          <table className="w-full border-collapse text-center">
            <thead>
              <tr className="border-b border-[#1C1C1C]/20 font-extrabold">
                <th className="p-2">Size</th>
                <th className="p-2">Chest (cm)</th>
                <th className="p-2">Length (cm)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C1C1C]/10 font-display">
              <tr>
                <td className="p-2 font-bold">S</td>
                <td>56</td>
                <td>68</td>
              </tr>
              <tr>
                <td className="p-2 font-bold">M</td>
                <td>59</td>
                <td>71</td>
              </tr>
              <tr>
                <td className="p-2 font-bold">L</td>
                <td>62</td>
                <td>74</td>
              </tr>
              <tr>
                <td className="p-2 font-bold">XL</td>
                <td>65</td>
                <td>77</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Dialog>
    </PageTransition>
  );
}
