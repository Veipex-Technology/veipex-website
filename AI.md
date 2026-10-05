# VEIPEX Website: AI Engineering Guide

This document is the operational guide for an AI agent working on this repository.
Read it before changing code. It describes the real architecture, data boundaries,
Frappe contracts, route conventions, and validation workflow.

## Project Summary

VEIPEX is a bilingual (`en` / `ar`) Next.js 16 website for enterprise technology
distribution. It uses:

- Next.js App Router and Server Components by default.
- Client Components only for interactive state, forms, modals, accordions, filters,
  carousels, and browser APIs.
- Frappe/ERPNext REST API as the primary content and submission backend.
- Server-only API credentials. Never expose ERPNext keys in client code or
  `NEXT_PUBLIC_*` variables.
- CSS Modules and shared UI primitives.
- Poppins for English and Cairo for Arabic.
- API-driven content with localized fallback data when appropriate.

## Commands

```bash
npm install
npm run dev
npx tsc --noEmit
npm run build
npm start
```

There is currently no test script. TypeScript and the production build are the
minimum validation gates after a change.

## Runtime and Routing

The application uses locale-prefixed routes:

```text
/en
/ar
```

`proxy.ts` detects the locale from the `NEXT_LOCALE` cookie or
`Accept-Language`, then redirects unprefixed browser routes such as `/blog` to
`/en/blog` or `/ar/blog`. API routes are excluded from this proxy.

The locale layout at `app/[lang]/layout.tsx` owns:

- Header and desktop/mobile navigation.
- Footer.
- Global direction (`ltr` / `rtl`).
- Google fonts.
- Dictionary loading.
- Floating WhatsApp button.

Use `localizedPath(locale, path)` for internal links. Do not concatenate locale
paths manually unless the route is a server redirect or metadata canonical.

## Route Map

Important page routes:

```text
/[lang]                         Home
/[lang]/about-us                About page
/[lang]/request-demo            Demo/lead form
/[lang]/products                Product overview redirect
/[lang]/products/...            Product hierarchy/detail routes
/[lang]/technologies            Technology catalogue
/[lang]/services                Services page
/[lang]/partners                Partner logo page
/[lang]/blog                    Paginated blog listing
/[lang]/blog/[slug]             Blog detail
/[lang]/events                  Event hub
/[lang]/events/[event-slug]     Event detail/registration
/[lang]/faq                    Searchable/categorized FAQ
/[lang]/career                 Job listing/filter page
/[lang]/career/[job-slug]       Job detail/application page
/[lang]/contact-us             Presence/contact form
```

`app/[lang]/[...rest]/page.tsx` is the localized not-found catch-all. A new
dynamic route can conflict with another sibling dynamic route if the parameter
names differ at the same segment. For example, do not keep both
`products/[slug]` and `products/[product-slug]` at the same level.

## Directory Ownership

```text
app/[lang]/             Server page routes and route metadata
app/api/                 Next Route Handlers; server-only integration boundary
components/ui/           Shared visual primitives
components/forms/        Interactive form components and modal forms
components/home/         Home page sections
components/about/        About page sections
components/layout/      Header, mega menu, footer, navigation
lib/data/                Server-only data adapters and domain mapping
lib/erpnext/             Frappe HTTP client, localization, file URL handling
lib/i18n/                Locale config, dictionaries, direction helpers
lib/content/             Fallback content and MenuNode definitions
```

## Frappe/ERPNext Integration

The shared REST client is `lib/erpnext/client.ts`.

It reads these server-only variables:

```env
ERPNEXT_URL=https://your-site.frappe.cloud
ERPNEXT_API_KEY=
ERPNEXT_API_SECRET=
ERPNEXT_SITE_NAME=
ERPNEXT_IMAGE_URL=http://v16.localhost:8001
```

Authentication is:

```text
Authorization: token API_KEY:API_SECRET
```

Available helpers:

- `getList()` for raw DocType lists.
- `getLocalizedList()` for lists with `<field>` / `<field>_ar` localization.
- `getDoc()` for a single document and child tables.
- `createDoc()` for REST POST creation.
- `updateDoc()` for REST PUT updates.
- `uploadFile()` for Frappe file uploads.
- `callMethod()` for whitelisted `/api/method/...` calls.
- `erpFileUrl()` for converting `/files/...` into the configured Frappe origin.

`getLocalizedList()` requests `fields=["*"]`, then picks the requested fields
after applying Arabic localization. It is server-only and must never be imported
by a Client Component.

GET requests are cached for five minutes by default and tagged with `erpnext`
plus the adapter's tags. POST/PUT requests use `no-store`.

When Frappe is unconfigured or unavailable, content adapters generally return
fallback content. Do not silently fallback for user submissions unless that
behavior is explicitly intended; a failed submission should return a safe error.

## API Route Conventions

API handlers live under `app/api/**/route.ts` and should:

1. Parse and validate input at the route boundary.
2. Call a server-only `lib/data` adapter.
3. Return normalized JSON to the client.
4. Hide ERPNext/Buzz internals from the browser.
5. Use `apiError(label, error, publicMessage)` for upstream failures.

Existing important handlers:

```text
/api/Book-Demo             Demo options and Demo Form submission
/api/contact               Contact form -> Frappe Lead placeholder
/api/job-openings          Open Job Opening list and filters
/api/job-applications      Job Applicant creation and private resume upload
/api/lead-capture          Lead capture + PDF placeholder response
/api/phone-codes           External phone-code proxy
/api/FAQS                  FAQ API
/api/Products              Product catalogue API
/api/Services              Services API
/api/technology            Technology catalogue API
```

## Important Frappe Schemas

### Demo Form

The parent DocType is `Demo Form`. Current fields include:

```text
full_name
phone_number
email_addrees
country
company_name              required
message
custom_is_partner         optional checkbox; sent only for partner intent
interstedin                Table MultiSelect
interested_in_technology   Table MultiSelect
interested_in_services     Table MultiSelect
```

Table MultiSelect values must be child row objects, never plain string arrays.
Current child Link mappings are:

```json
{
  "interstedin": [{ "interested_in_products": "Desk phone" }],
  "interested_in_technology": [
    { "interested_in_technology": "Cloud Collaboration" }
  ],
  "interested_in_services": [{ "interested_in_services": "Mobile Application" }]
}
```

The Request Demo client uses persistent hidden inputs for multi-select values.
This is important because the visible checkbox menu is conditionally mounted;
without hidden inputs, closed multi-select menus disappear from `FormData`.

### Job Opening

The exported Job Opening fields are:

```text
job_title          Data
designation        Link
status             Select: Open / Closed
posted_on          Datetime
closes_on          Date
company            Link
department         Link
employment_type    Link
location           Link -> Branch
publish            Check
route              Data
description        Text Editor
```

Do not invent `published_on`, `responsibilities`, `requirements`, or `benefits`
fields for this DocType. The current detail page uses the rich `description`
field.

`job_title` on the `Job Applicant` DocType is a Link to the Job Opening record.
When submitting an application, send the Job Opening record `name`, not the
visible job title.

### Job Applicant

The exported application fields include:

```text
applicant_name
email_id
phone_number
job_title          Link -> Job Opening
designation        Link
country            Link
status             Select: Open, Replied, Shortlisted, Rejected, Hold, Accepted
resume_link
cover_letter       optional Text
resume_attachment  Attach
notes
```

The existing `/api/job-applications` handler validates PDF/DOC/DOCX resumes up
to 5 MB, creates `Job Applicant`, uploads the file privately, then updates
`resume_attachment`.

### Blog Post / custom_blog

Blog data is loaded by `lib/data/blogs.ts`. Relevant fields include:

```text
name
title
route
blogger
published_on
blog_category
blog_intro
meta_description
meta_image
cover_image
content
content_md
content_html
is_event
event_date
event_location
can_register
```

Blog routes normalize Frappe routes by removing leading `/` and a `blog/`
prefix. The listing and detail page must use the same normalized slug.

When `is_event` and `can_register` are true, the Blog Detail page renders the
event registration block. Registration posts to `/api/blog/register`, which
calls the custom Blog method `custom_blog.api.register_for_event` server-side.

## Product Hierarchy

The product navigation is a depth-three tree:

```text
Products / Product Category
  -> Items / Product Item
    -> Sub Item List / clickable leaf
```

The menu is built from ERPNext records in `lib/data/products.ts` and rendered
by `components/layout/header/MegaMenu.tsx` and `MobileNav.tsx`.

Canonical product paths are:

```text
/products/[category-slug]/[item-slug]/[sub-item-list-slug]
/products/[category-slug]/[item-slug]/[sub-item-list-slug]/[sub-item-slug]
```

Do not reintroduce a conflicting one-segment dynamic route under `/products`.

## Localization

Locales are defined in `lib/i18n/config.ts`:

```ts
locales = ["en", "ar"];
```

Dictionary files:

```text
lib/i18n/dictionaries/en.json
lib/i18n/dictionaries/ar.json
```

When adding visible UI copy:

1. Add the key to both dictionaries.
2. Load it through `getDictionary(locale)` in the Server Component.
3. Pass only the needed copy into Client Components.
4. Respect RTL through logical CSS properties (`margin-inline`,
   `inset-inline-start`, etc.).

Never hardcode English-only user-facing text in a new page or form.

## Shared UI Rules

- Use `Card` for repeated content cards.
- Use `Accordion` for FAQ-like disclosure content.
- Use `Pagination` for paginated listings.
- Use `TextField`, `PhoneField`, `SelectField`, `MultiSelectField`, and
  `TextareaField` for forms.
- Use `Modal` for focus-trapped dialogs.
- Use `Button` for actions and `ButtonLink` for navigation.
- Use `Reveal` for existing page reveal animations.
- Use `erpFileUrl()` for Frappe attachment paths.
- Use `unoptimizedImage` for local/private Frappe image hosts when Next image
  optimization cannot reach the host.

Card behavior notes:

- If `href` exists, the whole card is clickable.
- `learnMoreLabel` is a visual affordance inside the link, not the only target.
- `imageFit="contain"` is appropriate for logos.
- `logoOnly` removes the card body for partner logo tiles.
- `imageAspect="wide"` is used for compact featured banners.

## Forms and Validation

Client forms should:

- Use shared field components.
- Validate required fields before network calls.
- Show errors beside the relevant field when possible.
- Disable/indicate loading on submit.
- Replace the form with a success state after a successful response.
- Keep the API route as the final validation boundary.

For multipart forms, use `request.formData()` and preserve repeated values with
`form.getAll()`. Do not use `form.get()` for multi-select fields.

Phone numbers should preserve a user-entered international number beginning with
`+`; otherwise prepend the selected country dial code.

## Adding a New API-Driven Page

Recommended sequence:

1. Confirm the Frappe DocType and exact fieldnames.
2. Add or update a server-only adapter in `lib/data`.
3. Normalize API records into a UI-friendly type.
4. Add the localized route under `app/[lang]`.
5. Add English and Arabic dictionary keys.
6. Compose existing UI primitives before creating new ones.
7. Add loading, empty, not-found, and upstream-error behavior.
8. Run TypeScript and production build validation.

Do not import server-only modules into Client Components. Client Components
should call local `/api/...` handlers when they need runtime data or submission.

## Known Integration Caveats

- Frappe credentials can be invalid or point at the wrong site. 401 errors are
  authentication/configuration problems, not frontend rendering problems.
- Missing DocTypes return 404. Some adapters intentionally fallback; check the
  adapter before assuming a page is broken.
- Frappe Link fields require existing linked records. Table MultiSelect values
  must use child row objects with the correct Link field name.
- `Blog Post` availability depends on the Frappe site containing that DocType.
- Partner, custom Blog, Buzz, and other custom DocTypes must exist on the same
  configured Frappe site and be readable by the API user.
- The current `package.json` has no test runner. Build and TypeScript checks are
  the available automated validation.

## Safe Change Checklist

Before finishing a change, verify:

- [ ] Existing user edits were preserved.
- [ ] No secrets were added to source or `NEXT_PUBLIC_*` variables.
- [ ] API fieldnames match the Frappe export, including casing.
- [ ] Server-only imports stay server-side.
- [ ] English and Arabic copy exists for visible UI text.
- [ ] Loading, empty, error, and success states are handled.
- [ ] Dynamic route parameter names do not conflict with sibling routes.
- [ ] `npx tsc --noEmit` passes.
- [ ] `npm run build` passes.
