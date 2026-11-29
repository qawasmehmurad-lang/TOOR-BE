# TOOR BE — SHEIN-Inspired Shopping Experience

## Purpose
Redesign the TOOR BE storefront experience using the high-conversion, image-led shopping patterns common to large fashion marketplaces such as SHEIN, while keeping TOOR BE's own brand, content, assets, Jordanian-market rules, and business workflows. This is a design reference, not a pixel-for-pixel copy.

## Non-negotiable product constraints
- Preserve the existing React + Vite + TypeScript application and Supabase integration.
- Preserve current authentication, roles, merchant/admin/courier dashboards, catalog, variants, cart, checkout, coupons, orders, tracking, ads, and existing data contracts.
- Do not change database schema, payment behavior, commissions, approval rules, or production environment as part of a visual redesign.
- Arabic RTL is the primary experience; maintain English/LTR support.
- Mobile-first responsive layout; desktop should expand naturally rather than merely stretch a phone layout.
- Keep Jordanian context and JOD currency.
- No copied SHEIN logo, brand marks, proprietary text, or product photography. Use TOOR BE branding and licensed/original imagery.

## Brand system
- Metallic gold: #D4AF37; highlight gold: #FFF0A6; deep gold: #9B741C.
- White: #FFFFFF; near-black: #080808; light gray: #EDEDED.
- Product photography should sit on clean, neutral backgrounds. Gold is reserved for key actions, premium emphasis, selected states, and promotional accents; avoid turning every surface gold.
- Typography must support Arabic cleanly with clear hierarchy and comfortable mobile reading.

## Storefront experience
1. Compact utility/announcement strip for delivery, promotions, or campaign messages.
2. Sticky header with TOOR BE identity, search, account, wishlist, and cart entry points.
3. Prominent search experience with suggestions and recent searches where supported.
4. Large campaign hero/banner area with clear CTA and carousel controls.
5. Horizontally scrollable category shortcuts with image/icon treatments.
6. Promotional campaign tiles and curated collections.
7. Product discovery sections: New arrivals, Best sellers, Trending, Top rated, and category-based picks.
8. Dense but breathable two-column mobile product grid; richer multi-column desktop grid.
9. Product cards with large images, wishlist control, concise title, JOD price, discount treatment, rating/review count when available, and clear stock/sale labels.
10. Bottom mobile navigation for Home, Categories, Trends, Cart, and Account; preserve existing navigation semantics.

## Product detail
- Large swipeable image gallery with thumbnails/dots and predictable image crop behavior.
- Product name, rating, price, discount, and seller/store information.
- Clear size/color/variant selectors with selected state and availability.
- Quantity, stock, delivery/returns information, and prominent add-to-cart CTA.
- Related products and recently viewed products.
- Do not reveal coupon-only discounted pricing until a valid coupon is applied, in line with current business rules.

## Shopping flows
- Cart: clear product rows, variant details, quantity controls, remove/save actions, coupon entry, delivery summary, and order total.
- Checkout: minimal sequential steps, Jordan address/location details, COD as the launch payment method, and clear order confirmation.
- Account: buyer-facing orders, tracking, wishlist, addresses, and profile; merchant tools remain separate and role-aware.

## Merchant/admin/courier areas
- Retain existing dashboard capabilities and role gating.
- Use a consistent polished dashboard system: soft warm-gray backgrounds, white cards, gold accents, readable tables/lists, clear status chips, and mobile-friendly navigation.
- Visual work must not weaken admin-only controls or merchant approval rules.

## Accessibility and quality
- Strong text contrast, large touch targets, visible focus states, keyboard access, reduced-motion support, semantic controls, and meaningful image alt text.
- Test Arabic RTL and English LTR.
- Test at narrow mobile, large mobile/tablet, and desktop widths.
- Every visible button must have a real action; do not add decorative non-functional controls.

## Implementation sequence
1. Audit the current main branch and existing Plasmic integration before changing components.
2. Map existing screens/components and data dependencies; identify which areas are safe to restyle without touching business logic.
3. Establish shared design tokens and reusable UI primitives.
4. Redesign storefront shell and home discovery first.
5. Redesign product cards and product details.
6. Redesign categories, trends, cart, checkout, and account.
7. Apply a consistent visual layer to role-based dashboards without changing permissions or workflows.
8. Run TypeScript build, lint, RTL/LTR checks, responsive visual checks, and regression checks for existing flows.
9. Keep all work on this design branch until reviewed and explicitly approved; do not merge into main or deploy automatically.

## Reference workflow
Craft Anything can study the public storefront as a visual reference in Clean room mode and build against a separate copy/branch of TOOR BE. Its current README describes it as early alpha and says builds require a local coding agent (Claude Code is the primary verified builder). It is a desktop workflow, not a mobile browser editor. Plasmic remains the visual editing surface for the existing project where appropriate.
