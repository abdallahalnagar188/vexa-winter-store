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

### Settings this script does NOT manage

Set in the database, not by the seed — re-running `reset-catalog.mjs` leaves
them alone:

| | |
|---|---|
| Shipping | 80 EGP flat across all 27 governorates |
| Free shipping | `free_shipping_threshold` = 1300, so any two items qualify |
| Bundle tiers | none — the discount is each product's `compare_at_price` |
| Categories | `hoodies` only; `pants` is deactivated, not deleted |

### Which photo belongs to which product

`box-fit-hoodie` is the **pullover** (no zip); `box-fit-double-zip-hoodie`
carries the zip photography. Keep that split when adding photos, or the
storefront will show a zip garment under the no-zip product.
