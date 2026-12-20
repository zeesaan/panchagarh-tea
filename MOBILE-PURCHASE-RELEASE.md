# Mobile purchase optimization — release v1

## Scope
This frontend-only release is based on `panchagarh-website-updated.zip` (the previous bilingual hero and product media release). It adds shared `assets/mobile-purchase-v1.css` and `assets/mobile-purchase-v1.js`, referenced by both homepages and all eight product detail pages. No admin, Worker, database, checkout API, payment, or deployment configuration is replaced. Existing prices, coupons, delivery policies, invoice snapshots and order submission remain authoritative.

## Features
- At widths up to 767 CSS pixels, replace the floating order icon with a fixed bottom order bar that reflects the existing product price and availability. On unavailable product pages, the action leads to the tea collection in the same language. If a verified price is not available, the bar shows “Price at checkout” rather than a hardcoded number.
- Full-height, scrollable mobile checkout, large inputs, phone keyboard, autocomplete, quantity stepper (1–20 existing 500g packs), product and city selection before contact fields, early subtotal/estimated total, and a collapsible coupon field. Existing final totals and backend quote checks are unchanged. The early total uses existing calculations and is shown as estimated only after a city is selected.
- Better visibility of validation and confirmation, invoice and tracking controls retained, continue-shopping action, focus management, safe-area spacing. Quantity controls and the collapsible coupon also work on desktop; original desktop modal field order and floating order trigger remain.
- Turnstile markup requests flexible widget size; the existing site key and validation flow are retained.

## Deploy
1. Apply `panchagarh-mobile-purchase.patch` from the website repository root (after the previous media release). `git apply --check /path/to/panchagarh-mobile-purchase.patch` then `git apply /path/to/panchagarh-mobile-purchase.patch`. If local changes conflict, merge instead of forcing application. Alternatively, extract the full ZIP and copy only the changed HTML files and two new assets into the current project. Preserve newer production changes.
2. Review `git diff`, commit and push using your normal deployment process. No admin deployment or migration is required for this release.
3. Purge relevant HTML URLs from CDN cache if stale: `/`, `/index.html`, `/bn/`, `/bn/index.html`, and product pages in both languages. New assets have unique versioned filenames.
4. Check `curl -I https://panchagarhtea.com/assets/mobile-purchase-v1.css` and `curl -I https://panchagarhtea.com/assets/mobile-purchase-v1.js` for HTTP 200. Confirm root and Bangla HTML reference both files.

## Production acceptance tests
- Test at 320, 375, 390 and 430 CSS pixels on Android Chrome and iOS Safari, including keyboard, rotation, safe-area and viewport behavior. Test desktop too.
- Scroll the homepage and product pages; verify the fixed buy button, live price and unavailable-product navigation. Verify no overlapping buttons, footer links or announcement banners.
- Open checkout; select product, quantity and city. Verify the estimate and final order summary match, including free delivery and coupons. Change quantity after applying a coupon; ensure it requires reapplication. Check price failure, validation errors and keyboard navigation.
- Check live Turnstile widget rendering and submit an authorized test order in a staging environment; verify confirmed totals, duplicate prevention, invoice, tracking, and payment options. This release does not add payment gateway functionality or alter existing static availability rules.

## Verification / limitations
Offline Chromium tests used actual HTML and JS with external network blocked and mocked product/settings/quote responses: all 10 pages passed the relevant checks at 375px, including four full available-product checkout UI flows and six unavailable-product UI checks. Additional 320px checkout layout (direct touchscreen tap) and desktop checks passed. A locator-based automated tap at 320px encountered a hit-testing issue in the offline harness; direct coordinate tap opened the modal and no horizontal overflow was detected. Verify this on physical devices. Checkout success was simulated; actual order submission, live Turnstile, live backend, physical mobile devices and production deployment were not tested. No orders were placed.
