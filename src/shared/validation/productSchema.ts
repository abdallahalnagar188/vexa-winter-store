import { z } from 'zod';

export const productSchema = z
  .object({
    title_ar: z.string().trim().min(2, 'مطلوب').max(120),
    title_en: z.string().trim().max(120).optional().nullable(),
    slug: z
      .string()
      .trim()
      .min(2, 'مطلوب')
      .regex(/^[a-z0-9-]+$/, 'حروف إنجليزية صغيرة وأرقام وشرطة فقط'),
    category_id: z.string().uuid().optional().nullable(),
    description_ar: z.string().trim().max(2000).optional().nullable(),
    description_en: z.string().trim().max(2000).optional().nullable(),
    base_price: z.number().int().min(1, 'السعر يجب أن يكون أكبر من 0'),
    compare_at_price: z.number().int().positive('السعر قبل الخصم يجب أن يكون أكبر من 0').nullable(),
    is_new: z.boolean(),
    is_active: z.boolean(),
  })
  .refine((v) => v.compare_at_price === null || v.compare_at_price > v.base_price, {
    message: 'السعر قبل الخصم يجب أن يكون أكبر من السعر الحالي',
    path: ['compare_at_price'],
  });

export type ProductFormValues = z.infer<typeof productSchema>;
