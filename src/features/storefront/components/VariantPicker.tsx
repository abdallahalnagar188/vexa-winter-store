import { useTranslation } from 'react-i18next';
import type { ProductVariant } from '@/shared/types/domain';
import { cn } from '@/shared/components/ui/cn';

interface VariantPickerProps {
  variants: ProductVariant[];
  selectedColor: string | null;
  selectedSize: string | null;
  onSelectColor: (color: string) => void;
  onSelectSize: (size: string) => void;
}

export function VariantPicker({
  variants,
  selectedColor,
  selectedSize,
  onSelectColor,
  onSelectSize,
}: VariantPickerProps) {
  const { t } = useTranslation();

  const activeVariants = variants.filter((v) => v.is_active);

  const uniqueColors = Array.from(
    new Map(
      activeVariants.map((v) => [
        v.color_name,
        { name: v.color_name, hex: v.color_hex ?? '#1C1C1C' },
      ]),
    ).values(),
  );

  const uniqueSizes = Array.from(new Set(activeVariants.map((v) => v.size)));

  const sizeStock = (size: string): number => {
    const normSize = size.trim().toLowerCase();
    const normColor = selectedColor?.trim().toLowerCase();
    const match = activeVariants.find(
      (v) =>
        v.size.trim().toLowerCase() === normSize &&
        (!normColor || v.color_name.trim().toLowerCase() === normColor),
    );
    return match ? match.stock : 0;
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-bold text-[#1C1C1C]">{t('product.selectColor')}</span>
          {selectedColor && <span className="font-semibold text-[#1C1C1C]/75">{selectedColor}</span>}
        </div>
        <div className="flex flex-wrap gap-2.5">
          {uniqueColors.map((color) => {
            const active = selectedColor === color.name;
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => onSelectColor(color.name)}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-none border px-3.5 text-sm font-bold transition-all',
                  active
                    ? 'border-[#1C1C1C] bg-[#1C1C1C] text-[#FFFFFF] shadow-sm'
                    : 'border-[#1C1C1C]/20 bg-[#FFFFFF] text-[#1C1C1C] hover:border-[#1C1C1C]',
                )}
              >
                <span
                  className="h-4 w-4 rounded-none border border-black/20"
                  style={{ backgroundColor: color.hex }}
                />
                <span>{color.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-2 text-sm font-bold text-[#1C1C1C]">{t('product.selectSize')}</div>
        <div className="flex flex-wrap gap-2">
          {uniqueSizes.map((size) => {
            const stock = sizeStock(size);
            const disabled = stock <= 0;
            const active = selectedSize === size && !disabled;
            return (
              <button
                key={size}
                type="button"
                disabled={disabled}
                onClick={() => onSelectSize(size)}
                className={cn(
                  'min-h-11 min-w-13 rounded-none border px-3.5 font-display text-sm font-bold transition-all',
                  disabled
                    ? 'cursor-not-allowed border-[#1C1C1C]/12 bg-[#F5F5F5]/60 text-[#1C1C1C]/35 line-through'
                    : active
                      ? 'cursor-pointer border-[#1C1C1C] bg-[#1C1C1C] text-white shadow-sm'
                      : 'cursor-pointer border-[#1C1C1C]/20 bg-[#FFFFFF] text-[#1C1C1C] hover:border-[#1C1C1C]',
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
