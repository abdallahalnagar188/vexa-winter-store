/**
 * Catalog definition for scripts/reset-catalog.mjs.
 *
 * Colours are sampled from the supplied product photography, so the swatches in
 * the storefront and the admin dashboard match the real garments.
 */

export const COLORS = {
  black: { name: 'أسود', hex: '#141414' },
  grey: { name: 'رمادي', hex: '#C6C5CB' },
  charcoal: { name: 'رمادي غامق', hex: '#45444A' },
  navy: { name: 'كحلي', hex: '#1B2340' },
  burgundy: { name: 'نبيتي', hex: '#5E1526' },
  beige: { name: 'بيج', hex: '#DCC8B8' },
  olive: { name: 'زيتي', hex: '#4F5240' },
  pine: { name: 'أخضر غامق', hex: '#2E4A48' },
  brown: { name: 'بني', hex: '#4A3630' },
};

export const SIZES = ['M', 'L', 'XL', '2XL'];
export const STOCK_PER_VARIANT = 15;

/** category slug every product lands in */
export const CATEGORY_SLUG = 'hoodies';

export const PRODUCTS = [
  {
    slug: 'classic-hoodie',
    title_ar: 'هودي عادي',
    title_en: 'Classic Hoodie',
    description_ar:
      'هودي قطن ثقيل بقصة كلاسيكية مريحة، بغطاء رأس مبطن وجيب كنغر أمامي. خامة دافئة تناسب الشتاء المصري، متوفر بأربع مقاسات ومجموعة ألوان أساسية.',
    description_en:
      'Heavyweight cotton hoodie in a classic relaxed cut, with a lined hood and front kangaroo pocket.',
    base_price: 680,
    compare_at_price: 880,
    // Only colours we have photography for — see the note at the bottom.
    colors: ['black', 'grey'],
    images: [
      { file: '10.jpg', color: 'black', primary: true },
      { file: '1.jpg', color: 'grey' },
    ],
  },
  {
    slug: 'box-fit-hoodie',
    title_ar: 'هودي بوكس فيت',
    title_en: 'Box Fit Hoodie',
    description_ar:
      'هودي بوكس فيت بقصة واسعة من الأكتاف وغطاء رأس مبطن وجيب كنغر أمامي، بخامة قطن ثقيل. تشكيلة ألوان كاملة وأربع مقاسات.',
    description_en:
      'Box fit pullover hoodie with a dropped shoulder, lined hood and heavyweight cotton body.',
    base_price: 720,
    compare_at_price: 920,
    colors: ['grey', 'burgundy', 'brown'],
    images: [
      { file: '15.jpg', color: 'grey', primary: true },
      { file: '13.jpg', color: 'burgundy' },
      { file: '14.jpg', color: 'brown' },
    ],
  },
  {
    slug: 'box-fit-double-zip-hoodie',
    title_ar: 'هودي بوكس فيت دابل سوسته',
    title_en: 'Box Fit Double Zip Hoodie',
    description_ar:
      'هودي بوكس فيت بدابل سوسته تفتح من أعلى ومن أسفل، بقصة واسعة وخامة قطن ثقيل. الأثقل والأدفأ في المجموعة.',
    description_en:
      'Box fit hoodie with a two-way double zip, oversized cut and the heaviest cotton in the range.',
    base_price: 800,
    compare_at_price: 1000,
    colors: ['black', 'grey', 'burgundy', 'brown', 'pine'],
    images: [
      { file: '7.webp', color: 'black', primary: true },
      { file: '6.jpg', color: 'grey' },
      { file: '11.webp', color: 'burgundy' },
      { file: '5.jpg', color: 'pine' },
      { file: '8.jpg', color: 'brown' },
    ],
  },
];

/** Full-bleed homepage banner slides — landscape shots only. */
export const HERO_SLIDES = [
  {
    file: '2.jpg',
    badge_ar: 'مجموعة شتاء 2026',
    badge_en: 'WINTER 2026',
    title_ar: 'هوديز بوكس فيت',
    title_en: 'BOX FIT HOODIES',
    subtitle_ar: 'قطن ثقيل بقصة واسعة — تسع ألوان.',
    subtitle_en: 'Heavyweight cotton, oversized cut — nine colours.',
    primary_cta_ar: 'تسوق المجموعة',
    primary_cta_en: 'Shop Collection',
    primary_cta_link: '/shop',
  },
  {
    file: '3.jpg',
    badge_ar: 'كل الألوان متوفرة',
    badge_en: 'EVERY COLOUR IN STOCK',
    title_ar: 'اختار لونك',
    title_en: 'PICK YOUR COLOUR',
    subtitle_ar: 'مقاسات M و L و XL و 2XL.',
    subtitle_en: 'Sizes M, L, XL and 2XL.',
    primary_cta_ar: 'اطلب الآن',
    primary_cta_en: 'Shop Now',
    primary_cta_link: '/shop',
  },
];

/** "عروضنا" category cards — portrait crops. */
export const CATEGORY_CARDS = [
  {
    file: '9.jpg',
    title_ar: 'هودي عادي',
    title_en: 'Classic Hoodie',
    subtitle_ar: 'من 680 ج.م',
    subtitle_en: 'FROM 680 EGP',
  },
  {
    file: '11.webp',
    title_ar: 'هودي بوكس فيت',
    title_en: 'Box Fit Hoodie',
    subtitle_ar: 'من 720 ج.م',
    subtitle_en: 'FROM 720 EGP',
  },
  {
    file: '7.webp',
    title_ar: 'دابل سوسته',
    title_en: 'Double Zip',
    subtitle_ar: 'من 800 ج.م',
    subtitle_en: 'FROM 800 EGP',
  },
];

/**
 * Every colour listed on a product must have a photograph in that product's
 * `images`. A colour without one is removed from the catalogue rather than
 * shown with another colour's photo — the storefront falls back to
 * ColorOnlyPlaceholder, which is a safety net, not a substitute for a shoot.
 *
 * Colours dropped for lack of photography, ready to restore once shot:
 *   classic-hoodie            navy, brown, pine
 *   box-fit-hoodie            black, charcoal, navy, beige, olive, pine
 *   box-fit-double-zip-hoodie navy, beige, olive
 *
 * Note box-fit has no black: there is no black pullover shot, only a black
 * zip one, which belongs to the double-zip product.
 */
