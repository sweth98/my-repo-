# CanPlus – Partners & Contact Us pages

Static, dependency-free pages for `https://canplus.io`:

| Route | File |
|---|---|
| `/partners` | `partners/index.html` |
| `/contact-us` | `contact-us/index.html` |

Shared assets: `assets/css/pages.css`, `assets/js/pages.js`, plus the CanPlus logo and
world map copied from the live site (`assets/media/canplus-logo.png`, `assets/images/world-map.svg`).
Copy the `site/` folder contents to the web root; all links are root-relative and point at existing canplus.io routes.

## Forms – integration status
Both forms POST (FormData) to the **existing** `/forms/submit.php` endpoint, the same one the live site uses, and
only show success when it returns `{"ok":true}`. Any other result shows an error and nothing is reported as sent.
- `form_type`: `partner_enquiry` / `contact_enquiry`; the honeypot field is `website` (the partner form's optional
  site field is therefore named `organisation_website`).
- **Needs confirming by the CanPlus web team:** (1) `submit.php` must accept/route these new `form_type` values and the
  extra fields (`partnership_type`, `about_organisation`, `collaboration`, `interest`); (2) the live endpoint issues a
  signed `_t` token on server-rendered pages. These pages are static, so `pages.js` reads one from `/consultation`.
  Render `_t` server-side instead if possible.
- Opened locally (no endpoint) the forms correctly display the error state.

## Navigation / sidebar
- Top nav follows the proposal. **Partners** is a dropdown: Partner Program, Become a Partner, then the three
  partnership types (Sales / Technology / Content), which jump to their cards on `/partners` (`#sales`, `#technology`, `#content`).
- The **sidebar** (☰ Menu button; permanent at >=1280px) has the full site menu plus two expanded sections:
  **Partners** (Partner Program and its contents: Why partner, Partnership opportunities, How partnerships work, Our partner
  ecosystem, Who can partner; then Become a Partner > enquiry form and a dropdown of Sales / Technology / Content Partnership) and
  **Contact Us** (Contact Us and its contents: How can we help you, Contact form, What happens next, Product discovery; Book a Demo;
  Request a Consultation). Links work from either page and the section being read is highlighted.
- Sections are only hidden for the scroll animation while JS runs, and are shown automatically if the browser never reports scrolling.

## Preselection
`/partners?type=sales|technology|content|other#enquiry` and every partnership CTA preselect the Partnership Type.
`/contact-us?topic=ai|platform|partnership|…` preselects "I Am Interested In".

## Content notes / things to review
- Header follows the navigation proposal PDF; "Why CanPlus" → `/customers`, "Help Center" → `/resources/docs`
  (no dedicated pages exist yet). Partners is a direct link, per the brief.
- Footer uses only existing links and the company line from the live site; no contact details were invented.
- Regional partners show name and region only; no descriptions, logos, terms or statistics were invented.
- Product descriptions in the Contact page grid are taken verbatim from the live site navigation.
- The live homepage nav ("Platform / AI / Marketplace / Security / Customers") differs from the proposal; swap
  the shared header into the rest of the site when the proposal is adopted.

Preview locally: `python3 -m http.server -d site` (forms will show the error state without the endpoint).
