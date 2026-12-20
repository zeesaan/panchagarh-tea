# Marketing visibility update

- Existing static HTML/CSS/JavaScript and English/Bangla pages retained.
- New shared assets: delivery-announcement-v5.js and delivery-announcement-v3.css. Old assets retained for rollback compatibility.
- Verified delivery offer promoted above navigation, homepage hero, eligible product cards, checkout and buying/pricing guides. Admin announcement remains separate when needed.
- Hero black tea price uses the existing validated product API; no fixed promotional price is introduced.
- Dhaka City option explicitly says free only when the base rate is zero. Minimum-order promotions display the threshold after discounts. Non-Dhaka charges and existing quote/invoice/order APIs unchanged.
- Updated pricing/delivery FAQ and homepage descriptions. Mobile floating order button has a text label.
- Existing images, stock rules, backend, deployment files and product prices retained. No new bundles or tracking services configured.

## Validation and deployment
Static HTML/JavaScript/JSON-LD checks and mocked delivery policy tests performed. Chromium navigation was blocked by the execution environment, so visual and end-to-end checkout testing were not completed. No live orders submitted. Before production deployment, preview on staging with real settings, check English and Bangla mobile/desktop layouts, confirm coupons and delivery charges for Dhaka City and outside Dhaka, and test a controlled order. For unrestricted free Dhaka delivery, ensure admin public settings return dhakaCity=0. Deploy via the existing workflow after approval; preserve the original ZIP for rollback.
