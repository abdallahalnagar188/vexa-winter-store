import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import type { ProductImage } from '@/shared/types/domain';
import { cn } from '@/shared/components/ui/cn';
import { ColorOnlyPlaceholder } from './ColorOnlyPlaceholder';

interface ProductGalleryProps {
  images: ProductImage[];
  title: string;
  /** Active color name from VariantPicker — filters images to those tagged for this color */
  selectedColor?: string | null;
  /** Swatch for the active color, used when it has no photograph of its own. */
  selectedColorHex?: string | null;
}

export function ProductGallery({
  images,
  title,
  selectedColor,
  selectedColorHex,
}: ProductGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  // Images for the selected color: the ones tagged for it, else the untagged
  // ones (null = shown for every color). A color with neither has no
  // photography of its own — we must not fall back to another color's photo.
  const colorSpecific = selectedColor
    ? images.filter((img) => img.color_name === selectedColor)
    : [];
  const untagged = images.filter((img) => img.color_name === null);
  const hasNoPhotoForColor =
    Boolean(selectedColor) && colorSpecific.length === 0 && untagged.length === 0;

  const filteredImages = !selectedColor
    ? images
    : colorSpecific.length > 0
      ? colorSpecific
      : untagged;

  // Reset active index when filtered set changes (color switch)
  const [prevColor, setPrevColor] = useState(selectedColor);
  if (prevColor !== selectedColor) {
    setPrevColor(selectedColor);
    // reset to 0 on next render via derived index
  }
  const safeIdx = Math.min(activeIdx, filteredImages.length - 1);
  const current = filteredImages[safeIdx]?.url ?? filteredImages[0]?.url;

  const mainAlt = selectedColor ? `${title} - ${selectedColor}` : title;

  return (
    <div className="flex flex-col gap-3">
      {/* Main image with seamless studio surface and crossfade on color switch */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-none border border-[#1C1C1C]/10 bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#F3F2EE_65%,#EAE6DC_100%)] shadow-md">
        <AnimatePresence mode="wait">
          {hasNoPhotoForColor ? (
            <motion.div
              key={`no-photo-${selectedColor}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              <ColorOnlyPlaceholder
                colorName={selectedColor ?? ''}
                colorHex={selectedColorHex}
                variant="gallery"
              />
            </motion.div>
          ) : current ? (
            <motion.img
              key={current}
              src={current}
              alt={mainAlt}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display font-bold text-[#1C1C1C]/50">
              أثر
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Thumbnail strip */}
      {filteredImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
          {filteredImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                'h-20 w-16 shrink-0 cursor-pointer overflow-hidden rounded-none border-2 bg-[#F3F2EE] transition-all',
                idx === safeIdx
                  ? 'border-[#1C1C1C] ring-2 ring-[#1C1C1C]/40'
                  : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img
                src={img.url}
                alt={`${title} ${idx + 1}`}
                className="h-full w-full object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
