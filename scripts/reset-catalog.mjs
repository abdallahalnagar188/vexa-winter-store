/**
 * Wipes the catalogue, the orders and the Storage bucket, then seeds the three
 * winter hoodies, their variants/images and the homepage banners.
 *
 * Usage:
 *   SUPABASE_SERVICE_ROLE_KEY=... node scripts/reset-catalog.mjs --assets <dir> [--dry-run]
 *
 * Needs the service_role key: every write here is behind an is_admin() RLS policy.
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import process from 'node:process';
import {
  COLORS,
  SIZES,
  STOCK_PER_VARIANT,
  CATEGORY_SLUG,
  PRODUCTS,
  HERO_SLIDES,
  CATEGORY_CARDS,
} from './catalog-data.mjs';

const argv = process.argv.slice(2);
const DRY = argv.includes('--dry-run');
const ASSETS = (() => {
  const i = argv.indexOf('--assets');
  if (i === -1 || !argv[i + 1]) throw new Error('pass --assets <dir>');
  return argv[i + 1];
})();

const URL = process.env.VITE_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL) throw new Error('VITE_SUPABASE_URL missing');
if (!KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY missing');

const BUCKET = 'products';
const db = createClient(URL, KEY, { auth: { persistSession: false } });

const log = (...a) => console.log(...a);
const step = (s) => log(`\n── ${s}`);
function check(label, { error }) {
  if (error) throw new Error(`${label}: ${error.message}`);
  log(`   ok  ${label}`);
}

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
const publicUrl = (path) => db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

/** Recursively collect every object key in the bucket. */
async function listAll(prefix = '') {
  const out = [];
  const { data, error } = await db.storage.from(BUCKET).list(prefix, { limit: 1000 });
  if (error) throw new Error(`list ${prefix || '/'}: ${error.message}`);
  for (const entry of data ?? []) {
    const full = prefix ? `${prefix}/${entry.name}` : entry.name;
    // Supabase reports folders as rows with a null id.
    if (entry.id === null) out.push(...(await listAll(full)));
    else out.push(full);
  }
  return out;
}

async function upload(localFile, destPath) {
  const abs = join(ASSETS, localFile);
  if (!existsSync(abs)) throw new Error(`asset missing: ${abs}`);
  const body = readFileSync(abs);
  const contentType = MIME[extname(localFile).toLowerCase()] ?? 'application/octet-stream';
  if (DRY) {
    log(`   (dry) upload ${localFile} -> ${destPath} (${body.length} B)`);
    return publicUrl(destPath);
  }
  const { error } = await db.storage
    .from(BUCKET)
    .upload(destPath, body, { contentType, upsert: true });
  if (error) throw new Error(`upload ${destPath}: ${error.message}`);
  log(`   ok  ${destPath}`);
  return publicUrl(destPath);
}

/** The 0002 migration is DDL, which the service_role key cannot run over REST.
 *  Probe for the column so the seed still works before it has been applied. */
async function hasColumn(table, column) {
  const { error } = await db.from(table).select(column).limit(1);
  return !error;
}

async function main() {
  log(DRY ? '*** DRY RUN — nothing will be written ***' : '*** LIVE RUN ***');
  log(`project: ${URL}`);

  const hasComparePrice = await hasColumn('products', 'compare_at_price');
  log(`migration 0002 applied: ${hasComparePrice ? 'yes' : 'NO — compare_at_price will be skipped'}`);

  // ---------- 0. what is there now ----------
  step('current state');
  for (const table of ['products', 'product_variants', 'product_images', 'orders', 'order_items']) {
    const { count, error } = await db.from(table).select('*', { count: 'exact', head: true });
    log(`   ${table}: ${error ? `ERROR ${error.message}` : count}`);
  }
  const existingFiles = await listAll();
  log(`   storage objects: ${existingFiles.length}`);

  // ---------- 1. clear orders ----------
  step('clearing orders');
  if (!DRY) {
    check('order_status_history', await db.from('order_status_history').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
    check('order_items', await db.from('order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
    check('orders', await db.from('orders').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
    check('storefront_events', await db.from('storefront_events').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
  } else log('   (dry) would delete all orders, items, history, events');

  // ---------- 2. clear catalogue ----------
  step('clearing catalogue');
  if (!DRY) {
    check('discount_tiers (per-product)', await db.from('discount_tiers').delete().not('product_id', 'is', null));
    check('product_images', await db.from('product_images').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
    check('product_variants', await db.from('product_variants').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
    check('products', await db.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
  } else log('   (dry) would delete all products, variants, images');

  // ---------- 3. empty the bucket ----------
  step(`clearing storage bucket "${BUCKET}" (${existingFiles.length} objects)`);
  if (existingFiles.length > 0) {
    if (!DRY) {
      for (let i = 0; i < existingFiles.length; i += 100) {
        const batch = existingFiles.slice(i, i + 100);
        const { error } = await db.storage.from(BUCKET).remove(batch);
        if (error) throw new Error(`remove: ${error.message}`);
        log(`   ok  removed ${batch.length}`);
      }
    } else log(`   (dry) would remove:\n     ${existingFiles.join('\n     ')}`);
  } else log('   bucket already empty');

  // ---------- 4. category ----------
  step('category');
  const { data: cat, error: catErr } = await db
    .from('categories')
    .select('id')
    .eq('slug', CATEGORY_SLUG)
    .maybeSingle();
  if (catErr) throw new Error(`category: ${catErr.message}`);
  let categoryId = cat?.id ?? null;
  if (!categoryId && !DRY) {
    const { data, error } = await db
      .from('categories')
      .insert({ slug: CATEGORY_SLUG, name_ar: 'هوديز', name_en: 'Hoodies', sort_order: 1 })
      .select('id')
      .single();
    if (error) throw new Error(`create category: ${error.message}`);
    categoryId = data.id;
  }
  log(`   ${CATEGORY_SLUG} -> ${categoryId}`);

  // ---------- 5. products ----------
  for (const p of PRODUCTS) {
    step(`product: ${p.title_ar} (${p.base_price} / was ${p.compare_at_price})`);

    let productId = null;
    if (!DRY) {
      const { data, error } = await db
        .from('products')
        .insert({
          slug: p.slug,
          category_id: categoryId,
          title_ar: p.title_ar,
          title_en: p.title_en,
          description_ar: p.description_ar,
          description_en: p.description_en,
          base_price: p.base_price,
          ...(hasComparePrice ? { compare_at_price: p.compare_at_price } : {}),
          is_new: true,
          is_active: true,
          is_archived: false,
        })
        .select('id')
        .single();
      if (error) throw new Error(`insert ${p.slug}: ${error.message}`);
      productId = data.id;
    }
    log(`   id ${productId ?? '(dry)'}`);

    // images — upload then record, colour-tagged
    const rows = [];
    let sort = 0;
    for (const img of p.images) {
      const colorKey = img.color;
      const color = colorKey ? COLORS[colorKey] : null;
      if (colorKey && !color) throw new Error(`unknown colour key ${colorKey}`);
      const dest = `products/${p.slug}/${String(sort).padStart(2, '0')}-${colorKey ?? 'all'}${extname(img.file)}`;
      const url = await upload(img.file, dest);
      rows.push({
        product_id: productId,
        url,
        storage_path: dest,
        sort_order: sort,
        is_primary: Boolean(img.primary),
        color_name: color?.name ?? null,
        color_hex: color?.hex ?? null,
      });
      sort += 1;
    }
    if (!DRY) check(`images (${rows.length})`, await db.from('product_images').insert(rows));
    else log(`   (dry) ${rows.length} image rows`);

    // variants — every colour x every size
    const variants = [];
    for (const key of p.colors) {
      const c = COLORS[key];
      if (!c) throw new Error(`unknown colour key ${key}`);
      for (const size of SIZES) {
        variants.push({
          product_id: productId,
          size,
          color_name: c.name,
          color_hex: c.hex,
          sku: `${p.slug.toUpperCase().replace(/-/g, '')}-${key.toUpperCase()}-${size}`,
          stock: STOCK_PER_VARIANT,
          is_active: true,
        });
      }
    }
    if (!DRY) check(`variants (${variants.length})`, await db.from('product_variants').insert(variants));
    else log(`   (dry) ${variants.length} variants (${p.colors.length} colours x ${SIZES.length} sizes)`);
  }

  // ---------- 6. homepage banners ----------
  step('homepage hero banners');
  if (!DRY) check('clear heroes', await db.from('homepage_hero').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
  const heroRows = [];
  for (const [i, h] of HERO_SLIDES.entries()) {
    const url = await upload(h.file, `homepage/hero-${i + 1}${extname(h.file)}`);
    heroRows.push({
      badge_ar: h.badge_ar, badge_en: h.badge_en,
      title_ar: h.title_ar, title_en: h.title_en,
      subtitle_ar: h.subtitle_ar, subtitle_en: h.subtitle_en,
      primary_cta_ar: h.primary_cta_ar, primary_cta_en: h.primary_cta_en,
      primary_cta_link: h.primary_cta_link,
      secondary_cta_ar: 'تتبع طلبك', secondary_cta_en: 'Track Order', secondary_cta_link: '/track',
      hero_image_url: url,
      floating_tag_title_ar: '', floating_tag_title_en: '',
      floating_tag_badge_ar: '', floating_tag_badge_en: '',
      stat_1_value: '', stat_1_label_ar: '', stat_1_label_en: '',
      stat_2_value: '', stat_2_label_ar: '', stat_2_label_en: '',
      stat_3_value: '', stat_3_label_ar: '', stat_3_label_en: '',
      display_order: i,
      is_active: true,
    });
  }
  if (!DRY) check(`heroes (${heroRows.length})`, await db.from('homepage_hero').insert(heroRows));

  step('homepage category cards');
  if (!DRY) check('clear cards', await db.from('homepage_category_cards').delete().neq('id', '00000000-0000-0000-0000-000000000000'));
  const cardRows = [];
  for (const [i, c] of CATEGORY_CARDS.entries()) {
    const url = await upload(c.file, `homepage/card-${i + 1}${extname(c.file)}`);
    cardRows.push({
      category_slug: CATEGORY_SLUG,
      title_ar: c.title_ar, title_en: c.title_en,
      subtitle_ar: c.subtitle_ar, subtitle_en: c.subtitle_en,
      cover_image_url: url,
      display_order: i,
      is_active: true,
    });
  }
  if (!DRY) check(`cards (${cardRows.length})`, await db.from('homepage_category_cards').insert(cardRows));

  // ---------- 7. verify ----------
  step('final state');
  for (const table of ['products', 'product_variants', 'product_images', 'orders', 'homepage_hero', 'homepage_category_cards']) {
    const { count, error } = await db.from(table).select('*', { count: 'exact', head: true });
    log(`   ${table}: ${error ? `ERROR ${error.message}` : count}`);
  }
  log(`   storage objects: ${(await listAll()).length}`);
  if (!hasComparePrice) {
    log('\nSTILL PENDING: run supabase/migrations/0002_compare_price_and_order_color.sql,');
    log('then `node scripts/set-compare-prices.mjs` to fill the struck-through prices.');
  }
  log('\ndone.');
}

main().catch((e) => {
  console.error('\nFAILED:', e.message);
  process.exit(1);
});
