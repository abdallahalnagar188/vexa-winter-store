/**
 * Fills products.compare_at_price from catalog-data.mjs.
 * Run after supabase/migrations/0002_compare_price_and_order_color.sql.
 *
 *   SUPABASE_SERVICE_ROLE_KEY=... node scripts/set-compare-prices.mjs
 */
import { createClient } from '@supabase/supabase-js';
import process from 'node:process';
import { PRODUCTS } from './catalog-data.mjs';

const URL = process.env.VITE_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !KEY) throw new Error('VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required');

const db = createClient(URL, KEY, { auth: { persistSession: false } });

for (const p of PRODUCTS) {
  const { error } = await db
    .from('products')
    .update({ compare_at_price: p.compare_at_price })
    .eq('slug', p.slug);
  if (error) {
    console.error(`FAILED ${p.slug}: ${error.message}`);
    process.exit(1);
  }
  console.log(`ok  ${p.slug}  ${p.base_price} (was ${p.compare_at_price})`);
}

const { data } = await db.from('products').select('slug, base_price, compare_at_price');
console.table(data);
