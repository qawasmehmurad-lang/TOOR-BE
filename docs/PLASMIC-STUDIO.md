# TOOR BE Plasmic component library

This branch adds a reusable visual component library for the TOOR BE Plasmic project.

## Component groups

- Store shell: `TOORBEPage`, `TOORBEHeader`, `TOORBESection`, `TOORBEHeroBanner`
- Storefront: `TOORBECategoryTile`, `TOORBEProductCard`, `TOORBEProductGrid`, `TOORBEAdBanner`, `TOORBECouponCard`, `TOORBEImage`
- Navigation and actions: `TOORBEButton`, `TOORBEIconButton`, `TOORBEBottomNavigation`, `TOORBEMenuItem`, `TOORBESearchBar`
- Account and checkout: `TOORBEProfileCard`, `TOORBEFormField`, `TOORBECartSummary`, `TOORBEOrderCard`, `TOORBETrackingSteps`, `TOORBEStatusBadge`
- Admin / merchant / courier dashboards: `TOORBEDashboard`, `TOORBERoleDashboardTemplate`, `TOORBEDashboardSidebar`, `TOORBEStatCard`
- Shared states and overlays: `TOORBEPanel`, `TOORBEEmptyState`, `TOORBENoticeCard`, `TOORBEDialog`

## Page layout templates

- `TOORBEHomePageTemplate`: home page regions for header, hero, categories, promotions, products and footer.
- `TOORBEListingPageTemplate`: categories, trends, favorites and search page layout.
- `TOORBEAccountPageTemplate`: profile and account sections.
- `TOORBECartPageTemplate`: cart items and order summary layout.
- `TOORBERoleDashboardTemplate`: admin, merchant or courier dashboard layout.

The templates expose named Plasmic slots so the user can compose and edit the inner page structure in Studio. The visual code components expose editable text, image, color, choice, numeric and event-handler props. Components with slots allow Plasmic elements to be inserted inside them.

## Runtime integration

The library is registered from `src/plasmic-init.ts`. The application routes are preserved; `/plasmic-host` remains the Plasmic canvas host and `/plasmic-preview` renders the Plasmic Homepage when environment variables are configured.

Set these Vercel Preview environment variables (do not put the token in Git):
- `VITE_PLASMIC_PROJECT_ID`
- `VITE_PLASMIC_TOKEN`

Use the existing Plasmic project ID and its public API token. Never commit `.env.local` or expose its contents.

## Important scope note

These are visual design building blocks and page templates. They do not yet replace the production React page rendering or automatically wire every existing checkout, Supabase, merchant, courier and admin action into Plasmic. Those behaviors must be connected through explicit event-handler props and tested before replacing any production page.
