# CanPlus – unified Partners & Contact Us experience

One in-site experience, **no standalone `/partners` or `/contact-us` pages**. The existing
hamburger (☰) in the live canplus.io header opens a slide-out sidebar; **Partners** and **Contact Us**
expand into nested items and render their content in the main area of the same page (no reload).

## Files
| File | Purpose |
|---|---|
| `assets/css/canplus-sidebar.css` | Styles, all namespaced `cp-` (site.css has global `label`, `.cta`, `.section`… rules) |
| `assets/js/canplus-sidebar.js` | Component-based vanilla JS (no build step): `SidebarNavigation`, `ExpandableMenu`, `PartnersOverview`, `SalesPartnership`, `TechnologyPartnership`, `ContentPartnership`, `PartnerEnquiryForm`, `ContactOverview`, `BookDemo`, `ProductEnquiry`, `TechnicalEnquiry`, `GeneralEnquiry`, `ContactForm` (`ReusableForm`), `FAQAccordion`, plus a small hash router |
| `demo.html` | Snapshot of the live homepage with the module added, for review |

## Integrating into canplus.io
Add two tags to the existing pages (header, footer, homepage and routes are untouched):
```html
<link rel="stylesheet" href="/assets/css/canplus-sidebar.css"/>
<script src="/assets/js/canplus-sidebar.js"></script>
```
The script reuses the existing `[data-full-menu]` button (and shows it at every width), hides the old
`.full-mobile` panel, and swaps the homepage `#routeOutlet` for the Partners / Contact view while one is active.
Links to `/partners` and `/contact` in the header are routed into the new views.

## Routes (hash based, back/forward supported)
`#/partners`, `#/partners/sales|technology|content`, `#/contact`, `#/contact/demo|product|technical|general`

## Forms
Five reusable forms POST `FormData` to the existing `/forms/submit.php` (`Accept: application/json`, honeypot `website`,
page `_t` token, `form_type` = `partner_enquiry | demo_request | product_enquiry | technical_enquiry | general_enquiry`).
Success is shown **only** when the endpoint returns `{ok:true}`; otherwise an error with `mailto:info@canplus.io` is shown and nothing is faked.

**Needs the CanPlus web team:** accept the new `form_type` values / field names in `submit.php`.

## Content notes
* Ecosystem: AWS, Canvas, Regional System Integrators and EdTech Networks were supplied in the brief and are **not stated as partners on the live site**; shown as text only, no logos, no endorsement implied. Regional partners shown are those on the live homepage.
* "AI Module Builder" is called **AI Course Builder** on the live site; that name is used.
* No "enterprise support" statement exists on the live site, so none is made.
