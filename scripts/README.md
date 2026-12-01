# scripts

## `reset-catalog.mjs`

Wipes the catalogue, the orders and the `products` Storage bucket, then seeds the
three winter hoodies, their variants and images, and the homepage banners.

Run `supabase/migrations/0002_compare_price_and_order_color.sql` first — the seed
writes `products.compare_at_price`.

```bash
set -a && . ./.env && set +a
SUPABASE_SERVICE_ROLE_KEY=<service_role key> \
  node scripts/reset-catalog.mjs --assets ./scripts/assets --dry-run
```

Drop `--dry-run` to write. **This deletes every product and every order.**

The service_role key bypasses RLS — keep it out of the repo and out of `.env`
(which Vite inlines into the client bundle). Pass it inline, as above.

* `catalog-data.mjs` — product / colour / banner definitions. Colour hexes are
  sampled from the photography in `assets/`, so storefront and dashboard
  swatches match the real garments.
* `assets/` — the source photography, kept here so the seed is reproducible.
