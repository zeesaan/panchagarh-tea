# Panchagarh Tea — bilingual hero & product photos

## Release contents
- Storefront: redesigned responsive homepage in English and Bangla, original brand palette and tea garden image, live price and existing order action retained. When a Premium Black Tea photo is uploaded, it also appears beside the hero text. Product cards, detail pages and related-product images in both languages use uploaded images; original images remain fallbacks.
- Admin: Settings > Homepage Hero lets an administrator publish custom English/Bangla headings, description, CTA and a shared background image. Uncheck Publish custom hero to use website defaults. Products > Edit Product provides photo preview, upload, and remove controls, independent of price and stock. Create new products first, then use Edit Product to upload their photo.
- Upload accepts JPEG, PNG or WebP input up to 10 MiB; browser resizes product images to a maximum 1400px and hero images to 1920px, converts to JPEG (max 1 MiB). Transparency is flattened to white. Server checks encoding, size and JPEG start/end signatures and serves image/jpeg with nosniff and sandbox CSP. This is basic file validation, not a comprehensive image scanner. No external image service or DB migration is required for the supplied implementation.
- MongoDB: product `photoData` and `photoVersion` fields; one `settings` document with `_id: homepage-hero`. Raw image data is excluded from both admin and public product list responses and the hero settings response. Existing product metadata remains unchanged. Image routes retrieve image bytes separately. Only authenticated administrators may write or remove images or hero settings. Existing images remain in the repository. Each upload replaces the previous uploaded photo; there is no version history or automatic backup.

## Important backend compatibility warning
The supplied `admin-main/src/index.js` is not necessarily the current production Worker. It lacks several routes expected by the newer admin dashboard, including SEO, CRM, review and sales settings, and its existing product price PUT route does not implement the dashboard's stock update. Its order logic differs from newer dashboard/storefront features. These are pre-existing mismatches, not repaired by this change. Do NOT overwrite a newer live Worker with this archive. Use `panchagarh-admin-media.patch` to merge the specific additions into the actual deployed Worker source, preserving newer routes. Review product-list projections in the actual backend to exclude `photoData`. The ZIP is the updated supplied snapshot, not a complete deployable Cloudflare project: no package manifest, wrangler configuration, or production secrets were provided. Use the existing deployment project and bindings; no secrets were added.

## New API contracts
| Method | Route | Purpose |
|---|---|---|
| GET | /api/public/hero | Published hero fields and optional photoVersion, or disabled flag |
| GET | /api/public/hero/photo | Published hero background JPEG |
| GET | /api/admin/hero | Authenticated hero editor settings |
| PUT | /api/admin/hero | Authenticated hero settings + optional JPEG base64 `photo`, or `removePhoto: true` |
| PUT | /api/products/:id/photo | Authenticated `{photo: base64JPEG}` |
| DELETE | /api/products/:id/photo | Authenticated removal of uploaded photo |
| GET | /api/public/products/:id/photo | Product JPEG |

## Deployment order
1. Back up your actual Worker, MongoDB and both repositories. Create separate development branches. Compare the supplied Worker against the live source; merge only media changes. No credentials or customer data are needed in this package.
2. Deploy the merged Worker to staging with existing MongoDB and auth bindings. Confirm existing routes still function; check `GET /api/public/hero` returns a disabled configuration until published. Test unauthenticated PUT/DELETE requests return 401/403. Use staging API origin in the admin and storefront if testing on a separate Worker hostname.
3. Deploy the updated admin dashboard and storefront to staging. The new JS/CSS are included under `assets/`; no Dockerfile or GitHub workflow change is needed. Existing HTML URLs remain intact.
4. Open admin Products > Edit Product > Product Photo, select a photo, click Upload Photo, and confirm the success message. Reload English and Bangla homepage and detail pages. Replace and remove it and verify fallback. Check a photo change does not alter stock, sold count or prices. If a product has no photo, storefront continues using the original image.
5. Settings > Homepage Hero: edit English and Bangla, optionally upload a background, check Publish custom hero, then Save Hero. Reload both homepages. Unpublish to verify original defaults. Uploaded custom background is shared across languages. A disabled custom hero's image is not served publicly; its existing preview may be unavailable until published.
6. Test mobile layouts, checkout, coupons, delivery, out-of-stock behavior, Turnstile, order tracking, invoice, SEO, CRM, analytics and review functionality against the actual staging environment. Ensure any live Content-Security-Policy permits the configured API image origin. Only promote when those checks pass. Keep previous release for rollback.

## Testing status
Automated API tests execute the supplied Worker in a mocked MongoDB environment; the storefront media tests exercise a mocked DOM and inspect wiring in all 10 shop pages. Existing delivery-settings unit tests also run. All modified inline JavaScript was syntax checked. No real DB, actual Cloudflare deployment, real order, or live backend credentials were used. A browser smoke test could not complete because the environment blocked local browser navigation; visual/mobile and full end-to-end testing remain required. The supplied legacy storefront test file matches no current checkout function signatures, so its runner pass is not evidence of checkout regression coverage. Existing order/price functions were deliberately not rewritten. Product list mapping still relies on existing exact product names; newly created categories do not automatically create a storefront page. Hero and product photos update when the website loads/refreshes its existing product data, not by push notification. The primary hero remains Premium Black Tea. No fake product images are shipped.
