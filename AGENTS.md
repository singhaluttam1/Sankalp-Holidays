# AGENTS.md --- Sankalp Holidays 2.0

This is the project-level source of truth for Codex and other coding
agents. Read it before changing code. Follow the agreed product scope
and architecture. Do not introduce unapproved features, dependencies, or
technologies.

## 1. Product overview

**Product:** Sankalp Holidays 2.0\
**Business:** Sankalp Holidays\
**Existing domain:** `sankalpholidays.com`\
**Purpose:** A premium public travel website and secure admin dashboard
for a real travel business. The primary conversion is a customer enquiry
that the business team follows up through its existing channels.

The existing site is an older PHP website. This is a modern rebuild. The
company already has its domain, logo, and hosting arrangements. The new
application must be deployable independently and later connect to the
existing domain.

## 2. Agreed decisions --- do not change without approval

-   Architecture: **modular monolith**, not microservices.
-   Framework: **Next.js**.
-   Language: **TypeScript**.
-   Styling: **Tailwind CSS**.
-   UI primitives: **shadcn/ui**.
-   Backend: Next.js Route Handlers/API in the same application.
-   Database: **MongoDB**.
-   ODM: **Mongoose**.
-   Authentication: Auth.js Credentials against MongoDB `admin_users`; use
    the approved JWT session configuration and hashed passwords.
-   Media: Cloudinary or a storage adapter supporting an
    alternative/self-hosted object store; provider is not yet finalized.
-   Hosting: same codebase must support **Vercel** and the company's own
    Linux server.
-   Git/GitHub for version control.
-   No online booking or payment engine in the first release.
-   The site generates enquiries through forms and displayed contact
    channels.
-   Package pricing can be indicative and shown as "Starting from".
-   Office address is plain text. **No Google Maps or map embeds.**
-   Use the existing logo when supplied; preserve its proportions and do
    not redesign it without approval.
-   Do not silently replace the stack with PostgreSQL, Prisma, a
    separate Express service, or microservices.

## 3. Business offerings

The site must support: - Domestic tours across North, South, East, West,
and North East India. - International trips. - Pilgrimage tours,
including 12 Jyotirlinga, Char Dham, Kailash Mansarovar, and other
religious tours. - North East tours. - Group tours. - Custom travel
enquiries.

Do not fabricate package details, itineraries, hotel names, departure
dates, prices, awards, customer counts, company history, or business
claims. Use information supplied or approved by the business.

## 4. Public site map

Required pages/sections: - Home - Domestic Tours - International Tours -
Pilgrimage Tours - North East Tours - Group Tours - Destination detail
pages - Package detail pages - Testimonials (dedicated standalone
page) - About Us - Contact Us

Navigation must be clear and responsive on mobile, tablet, and desktop.

### Homepage sections

1.  Hero with high-quality travel imagery/video, concise headline, short
    company introduction, and clear Plan a Trip / Explore Tours actions.
2.  Popular destinations.
3.  Featured packages.
4.  Domestic, international, pilgrimage, North East, and group tour
    categories.
5.  Why choose Sankalp Holidays.
6.  Customer testimonials.
7.  Travel gallery.
8.  Offers/promotions.
9.  Footer with logo, short company introduction, plain-text office
    address, phone, email, social links, policy links, and copyright.

Do not invent trust claims or display fake reviews/ratings.

### Destination and category pages

-   Display relevant destinations and packages.
-   Include useful introductory content where available.
-   Support pagination or load more for larger result sets.
-   Add filters only when supported by real data.
-   Use stable, human-readable slugs.
-   Provide useful empty states.

### Package detail pages

Support: - Package name, category, destination association. - Cover
image and additional images. - Description and highlights. - Duration,
starting location, ending location. - Starting price and price note. -
Day-wise itinerary. - Accommodation/hotel information when supplied. -
Transportation information when supplied. - Inclusions and exclusions. -
Departure dates if applicable. - Approved package-specific reviews. -
Related packages. - Prominent enquiry CTA.

Omit optional sections when data is unavailable rather than inventing
content.

### Testimonials page

-   Aggregate approved testimonials from all packages.
-   Allow featured testimonials to appear first.
-   Support pagination/load more.
-   Show customer name, review, rating, package context, and travel date
    when approved for public display.
-   Show a **Verified Traveller** badge only after explicit admin
    verification.
-   Never expose private contact information or moderation notes.
-   Google Places reviews/photos may appear in a separate live section
    after the owner-approved API integration is configured. Keep them
    distinct from admin-moderated testimonials, show available author
    attribution and item-level Google Maps source links, do not persist
    Places content, and do not label it Verified Traveller. Places API
    currently returns up to five reviews and ten photos per place.

## 5. Enquiry system --- primary conversion

No online booking, payment, reservation, or customer account flow in the
first release.

### Form fields

-   Full name
-   Mobile number
-   Email
-   Destination
-   Package (pre-populated when launched from a package page)
-   Preferred travel date
-   Number of travellers
-   Adults
-   Children
-   Optional budget
-   Additional requirements/message

Validate on the server as well as the client. Trim and normalize input
and return clear validation feedback.

### Enquiry workflow

1.  Visitor submits form.
2.  Server validates and sanitizes data.
3.  Enquiry is saved in MongoDB.
4.  Admin notification is attempted.
5.  Visitor receives a clear success/failure state.
6.  Enquiry appears in admin dashboard.
7.  Staff update status and add internal notes.

Statuses: - `new` - `contacted` - `follow_up_required` - `converted` -
`closed`

Notification failure must not lose a successfully persisted enquiry.
Keep notification delivery behind an adapter/service. Do not add
WhatsApp API.

Enquiry contact details are private. Never expose them through public
APIs, public page props, client logs, or analytics. Restrict access to
authorized admin roles.

## 6. Reviews and traveller verification

Reviews are package-specific and moderated.

Submission fields: - Customer name - Optional photo - Private contact
information for follow-up/verification - Package - Travel date - Rating
(1--5) - Review text

Rules: - Every new review starts as `pending` and is hidden publicly. -
Admin can approve, reject, hide, or feature a review. - Admin can
separately verify whether the customer actually travelled through
Sankalp Holidays. - **Approved Review** and **Verified Traveller** are
separate concepts and states. - Approval allows content to display;
verification confirms the actual trip against business records. - Only
show Verified Traveller badge after explicit admin confirmation. - Never
mark test/seed/unverified reviews as verified. - Admin may add internal
moderation notes and remove inappropriate content. - Approved
package-specific reviews appear on the relevant package page. -
Testimonials page aggregates approved reviews. - Public responses must
exclude private contact details, internal notes, and verification
evidence.

## 7. Admin dashboard

Provide a protected `/admin` area. Every admin page and admin API must
enforce authentication and authorization on the server.

Initial release may use one administrator, but design authorization to
allow future roles: - `super_admin` - `admin` - `content_manager` -
`enquiry_manager` - `reviewer`

Apply least privilege. Content managers should not automatically access
private enquiry contact details. Reviewers should not automatically
manage users or site-wide settings.

### Dashboard metrics

-   Total packages
-   Total destinations
-   Total enquiries
-   New/pending enquiries
-   Total reviews
-   Pending reviews
-   Recent activity

Use persisted data, not fake static metrics, except clearly labelled
development fixtures.

### Admin modules

**Packages** - Create, view, edit, archive. - Publish/unpublish and
feature/unfeature. - Manage descriptions, slugs, categories,
destinations, duration, locations, price, price note, images, itinerary,
accommodation, transport, inclusions, exclusions, departure dates, and
SEO fields. - Archive rather than hard-delete packages referenced by
enquiries/reviews.

**Destinations** - Create, view, edit, publish/unpublish. - Manage name,
slug, region/category, description, images, SEO. - Associate
destinations with packages.

**Enquiries** - List/detail/search/filter. - Update status. - Add
internal notes. - Restrict private data to authorized staff. - Preserve
useful status-change history.

**Reviews** - List/filter by moderation state. - Approve, reject, hide,
feature. - Separately verify/revoke traveller verification with audit
trail. - Add internal notes. - Never expose private details publicly.

**Gallery** - Manage gallery items, publication state, alt text, and
optional package/destination associations.

**Offers** - Create/edit offers and validity dates. - Control
active/inactive state. - Public pages show only eligible published
offers.

**Blog** - Create/edit/publish/unpublish/archive posts. - Manage title,
slug, content, cover image, byline if supplied, publication date, and
SEO metadata.

**Site settings** - Manage company name, logo, approved phone/email,
plain-text office address, social links, footer, and approved site-wide
content. - Avoid hard-coding contact details in multiple components. -
Restrict changes to authorized roles.

**Audit logs** - Record important admin actions: publication, enquiry
status changes, review moderation/verification, settings changes. -
Include actor, action, target, timestamp, and appropriate metadata. -
Never log passwords, tokens, or unnecessary sensitive data.

## 8. Explicitly out of scope

Do not implement, scaffold, or add dependencies for these unless the
project owner explicitly approves a scope change:

-   AI travel assistant/chatbot
-   WhatsApp chatbot or WhatsApp API
-   Google Maps location maps or map embeds. The owner has separately
    approved live Google Places review/photo display under the
    Testimonials rules above.
-   Multi-language support
-   Online flight or hotel booking
-   Online booking/reservation engine
-   Online payment gateway
-   Customer login/account portal
-   Automated booking confirmation engine
-   Microservices

Do not add unrelated features simply because they are common on travel
websites.

## 9. Architecture and code organization

One Next.js application contains public pages, admin dashboard, API,
application services, and database access.

Suggested structure (adapt to the actual repository; do not force a
broad refactor just to match this tree):

``` text
src/
  app/
    (public)/
    admin/
    api/v1/
  modules/
    auth/
    packages/
    destinations/
    enquiries/
    reviews/
    testimonials/
    gallery/
    offers/
    blog/
    settings/
    dashboard/
  components/
    ui/
    layout/
    shared/
  lib/
    db/
    auth/
    validation/
    media/
    notifications/
    logging/
    seo/
    errors/
  models/
  types/
```

Preferred request flow:

`Next.js Route Handler → Input validation → Application/service layer → Repository/data access → Mongoose model → MongoDB`

-   Route handlers stay thin.
-   Business workflows belong in services.
-   Keep database queries in repositories/data-access functions where
    useful.
-   Mongoose models define schemas, indexes, and persistence
    constraints.
-   Keep domain logic out of React components.
-   Avoid circular dependencies and cross-module database access.
-   Reuse shared validation, errors, auth, authorization, logging,
    media, and notification utilities.

### REST API convention

Use base path `/api/v1`. Follow the approved API Design document for
full payloads, response formats, errors, pagination, and admin endpoint
definitions.

Public endpoint set: - `GET /api/v1/site` - `GET /api/v1/destinations` -
`GET /api/v1/destinations/:slug` - `GET /api/v1/packages` -
`GET /api/v1/packages/:slug` -
`GET /api/v1/packages/:packageId/reviews` - `GET /api/v1/testimonials` -
`GET /api/v1/google-reviews/photos?name=...` -
`GET /api/v1/offers` - `GET /api/v1/blog` - `GET /api/v1/blog/:slug` -
`POST /api/v1/enquiries` - `POST /api/v1/reviews`

Admin endpoint groups cover dashboard metrics, enquiries, review
moderation/verification, package CRUD/archive/publish, destination
management, offers, blog, settings, and audit logs.

Maintain an OpenAPI/Swagger contract as the API grows. Update it
whenever endpoint paths, payloads, or response contracts change. Do not
create inconsistent competing API conventions.

## 10. MongoDB data design

Agreed collections: - `admin_users` - `destinations` - `packages` -
`enquiries` - `reviews` - `gallery_items` - `offers` - `blog_posts` -
`site_settings` - `admin_audit_logs`

Rules: - Use MongoDB ObjectIds. - A destination can have many packages;
packages may reference multiple destinations through `destinationIds`. -
Embed a package's bounded itinerary array in the package document. -
Keep enquiries and reviews in separate collections because they grow
independently and need separate moderation/operational queries. -
Gallery items may optionally reference packages or destinations. - Audit
logs reference the admin user. - Use Mongoose timestamps consistently. -
Store dates as BSON dates; handle API dates consistently as UTC. -
Enforce unique slugs where required. - Select one INR representation
(integer paise or Decimal128) before implementing price persistence; do
not mix formats.

Create indexes based on query patterns: - Unique slugs for packages,
destinations, and blog posts. - Package publication state, category,
destination association, featured state, and relevant sort fields. -
Enquiry status and creation date. - Review status, package reference,
featured state, and creation date. - Blog publication state/date. -
Relevant admin lookup fields.

Use pagination for growing lists. Avoid unbounded queries/embedded
arrays. Use `.lean()` for read-only queries where appropriate, select
only required fields, and populate selectively. Validate ObjectIds
before querying. Do not hard-delete packages linked to
enquiries/reviews. Enforce visibility rules in server-side queries, not
only the UI.

## 11. Authentication and security

-   Protect every admin page and admin API.
-   Enforce authorization server-side for every privileged action.
-   Hiding a button or route in the UI is not authorization.
-   Use secure session/password handling according to the selected
    Auth.js configuration.
-   Keep secrets in environment variables or hosting secret managers;
    never commit `.env` or credentials.
-   Validate and sanitize untrusted input.
-   Prevent mass assignment by explicitly mapping allowed fields.
-   Rate-limit public enquiry and review submissions.
-   Apply CSRF protections appropriate to the authentication approach.
-   Configure secure cookies in production.
-   Do not leak stack traces, database errors, secrets, or private
    customer data.
-   Keep private review contacts and enquiry details out of public
    responses.
-   Validate uploaded file type and size.
-   Log security events without passwords, tokens, or sensitive
    payloads.

## 12. Media handling

Final media provider is pending. Keep uploads behind a storage
adapter/service so the provider can change without rewriting business
modules.

Support: - Package cover and gallery images - Destination images -
Optional customer photos - Gallery items

Store asset identifiers and required metadata. Support alt text.
Validate type and size. Do not store large binaries in MongoDB. Use
responsive image sizes and modern formats where practical. Do not assume
local filesystem uploads persist on Vercel. The chosen provider must
also work with self-hosting.

## 13. Notifications

Keep admin notifications behind a provider adapter. Persist the enquiry
before sending notification. Notification failure must not lose the
enquiry; log failures safely and provide an operational way to identify
them. No WhatsApp API integration.

## 14. UI/UX and brand

The desired experience is premium, modern, trustworthy, and
travel-focused---not a generic template.

-   Use the existing logo when provided; preserve proportions and clear
    space.
-   Derive restrained palette and typography from the actual logo once
    available.
-   Use high-quality, relevant destination photography.
-   Use modern typography, consistent spacing, clear hierarchy, clean
    cards, and prominent enquiry CTAs.
-   Use restrained motion; avoid distracting animations.
-   Design mobile-first.
-   Use semantic HTML, accessible labels, keyboard navigation, visible
    focus states, and adequate contrast.
-   Provide loading, empty, success, and error states.
-   Avoid visual clutter and excessive decorative effects.
-   Do not use fake customer photos, reviews, ratings, or unapproved
    claims.
-   Do not invent brand colours before reviewing the logo if it has not
    been supplied.

## 15. SEO and performance

-   Make public destination, package, category, testimonial, and blog
    pages crawlable.
-   Add unique titles, descriptions, canonical URLs, and social
    metadata.
-   Generate sitemap and robots directives appropriately.
-   Use readable stable slugs.
-   Add structured data only when accurate and supported by real
    content.
-   Optimize images, fonts, JavaScript, and server rendering.
-   Prefer server components for read-heavy public pages; avoid
    unnecessary client components.
-   Cache public content only where safe and revalidate after admin
    publishing changes.
-   Never cache private admin/customer data in a public or shared cache.
-   Measure performance and accessibility.

## 16. Deployment

The same application must support both deployment paths.

**Vercel** - Deploy the Next.js application. - Configure MongoDB and
service credentials as environment variables. - MongoDB is a separate
service reachable securely by the deployed app. - Do not rely on local
persistent disk for media. - Check runtime compatibility of
dependencies.

**Company Linux server** - Run the same application build. - Use Nginx
as reverse proxy. - Use PM2 or Docker according to the deployment
decision. - Configure HTTPS, process recovery, environment variables,
log rotation, monitoring, and backups. - Back up MongoDB and media
according to an operational plan.

Maintain `.env.example` with placeholder values only. Expected
configuration may include `MONGODB_URI`, Auth.js secret/provider
settings, public application URL, `GOOGLE_PLACES_API_KEY`,
`GOOGLE_PLACE_ID`, media credentials, and email/notification
credentials. Use consistent variable names. Never commit real
credentials.

## 17. Quality and test requirements

Before considering a feature complete: - TypeScript type-check passes. -
Lint passes. - Relevant unit/integration tests pass. - Admin access and
role restrictions are tested. - Validation and error states are
tested. - Database indexes/query behaviour are reviewed. - Responsive
layouts are checked. - Keyboard and basic accessibility behaviour are
checked. - No private customer data is exposed publicly. - No
out-of-scope feature was introduced.

Important scenarios: - Unauthenticated users cannot access admin
pages/APIs. - Roles cannot perform actions outside their permissions. -
Unpublished packages, destinations, and blog posts are not public. -
Package enquiry form pre-populates the correct package. - Invalid
enquiry submissions are rejected safely. - Valid enquiries persist even
if notification fails. - Pending/rejected reviews are not public. -
Approved reviews display without private contact details. - Verified
Traveller badge appears only after explicit admin verification. -
Archived packages remain referentially valid for existing
enquiries/reviews. - Pagination respects filters and permissions.

## 18. Coding agent workflow rules

1.  Inspect the repository, package scripts, existing architecture, and
    relevant files before editing.
2.  Treat this file and the approved PRD, system design, database
    design, and API design as the baseline.
3.  Make focused, reviewable changes; do not rewrite unrelated modules.
4.  Do not invent product requirements. Ask the project owner when a
    material decision is missing.
5.  Do not add out-of-scope features or dependencies.
6.  Keep UI, route handlers, services, and persistence responsibilities
    separate.
7.  Use TypeScript properly; avoid `any` and unjustified type
    suppressions.
8.  Validate all untrusted input on the server.
9.  Check every public serializer/API response for private data leaks.
10. Keep status values and roles centralized and consistent.
11. Handle errors deliberately; do not silently swallow exceptions.
12. Check whether the existing stack solves a problem before adding a
    dependency.
13. Do not commit secrets, `.env` files, build output, or uploaded
    assets.
14. Update docs and OpenAPI when schemas, endpoints, env vars,
    workflows, or deployment behaviour change.
15. Run appropriate lint, type-check, tests, and build after changes;
    report results accurately.
16. Never claim completion without verification. State what changed,
    what was tested, and known limitations.
17. Use clearly labelled development placeholders only; do not publish
    fabricated business content.
18. Include responsive and accessible behaviour in every user-facing
    feature.
19. Use descriptive commit messages if asked to commit.
20. If the repository differs from this guide, explain the discrepancy
    before a large structural change.

## 19. Suggested implementation order

1.  Inspect repository and establish Next.js, TypeScript, Tailwind, and
    shadcn foundation.
2.  Configure environment validation, MongoDB connection lifecycle,
    Mongoose conventions, errors, and logging.
3.  Define domain types, validation schemas, API response conventions,
    models, and indexes.
4.  Implement authentication, admin protection, and role/permission
    checks.
5.  Implement destinations and packages: public listing/detail and admin
    CRUD/publish/archive.
6.  Implement enquiry submission and admin enquiry management.
7.  Implement review submission, moderation, verification, package
    review display, and Testimonials page.
8.  Implement gallery, offers, blog, and site settings.
9.  Build and polish public pages and responsive navigation using
    managed content.
10. Add SEO, sitemap, caching/revalidation, and performance
    improvements.
11. Add audit logs, notifications, monitoring, backup guidance, and
    deployment configuration.
12. Complete security, accessibility, integration, and end-to-end checks
    before launch.

Adjust sequencing only when dependencies require it; do not skip
foundational security, data modelling, or validation.

## 20. Existing project documentation

The following detailed companion documents have already been prepared: -
Product Requirements Document (PRD) - Modular Monolithic System Design -
MongoDB Database Design - REST API Design

Use them for detailed field definitions, payload examples, workflows,
deployment notes, and acceptance criteria. This `AGENTS.md` is the
persistent high-level instruction file for coding agents; it does not
replace those specifications.

## 21. Definition of done

A task is complete only when it: - Meets the requested acceptance
criteria and agreed scope. - Follows the modular-monolith architecture
and agreed stack. - Validates and persists data correctly. - Enforces
authentication/authorization where applicable. - Protects private
information. - Handles loading, empty, success, and error states. - Is
responsive and accessible. - Has relevant lint, type-check, tests, and
build checks run. - Includes relevant documentation/OpenAPI updates. -
Reports assumptions, limitations, and follow-up decisions.

**Guiding principle:** Build Sankalp Holidays 2.0 as a reliable,
polished enquiry-generation platform for a real travel business. Keep it
modular, secure, maintainable, and faithful to the agreed scope. Do not
turn it into a booking marketplace or add features the business has not
requested.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 22. Persistent project context and handoffs

Use this file to preserve the project's current implementation context so work can continue across chats and contributors without depending on conversation history.

1. At the start of a task, read this file and the relevant companion design documents. Use the current code as the source of truth for what is implemented; distinguish it from planned work.
2. After completing a substantial feature, refactor, or architecture, data, API, security, authentication, or deployment change, update the **Current project snapshot** and add a dated entry to the **Change log** below before handing off. Do this as part of the same change.
3. Each change-log entry should briefly record the outcome, important decisions and rationale, affected modules or files, schema/API/environment/deployment changes, checks actually run and their results, and unresolved work or decisions needed from the project owner.
4. Keep entries concise and factual. Do not record routine edits, speculative plans as completed work, credentials, tokens, or customer personal information. Keep the stable product rules above authoritative and update companion documents when their specifications change.
5. For a later task or handoff, use this snapshot and log to orient the work, then verify relevant details against the current code. Do not ask the project owner to repeat decisions that are already recorded unless the code or requirements have changed.

### Current project snapshot — 2026-12-06

- The repository has a Next.js 16, React, TypeScript, Tailwind CSS, and Mongoose foundation. The public home page, destination/package catalogue and detail routes, and domestic, international, pilgrimage, North East, and group catalogue routes are implemented with responsive states and service-backed data. Desktop tour dropdowns stay open while the pointer moves into them and close on outside click, Escape, or route change.
- Empty `.gitkeep` scaffolding has been removed from `src/` and `public/`; add directories when their first implementation is ready. Local OS and TypeScript cache files remain ignored.
- Node.js `>=20.19.0` is declared in `package.json`; typecheck runs `next typegen` before `tsc --noEmit`, and `.gitignore` excludes the generated `next-env.d.ts` file. Keep the existing uncommitted `.env.example` deletion and `.gitignore` modification intact unless the owner asks otherwise.
- Destination and Package schemas, repositories, services, public list/detail APIs, OpenAPI contract, validation, pagination, public projections, integer-paise pricing, and explicit indexes are in place. The shared Mongoose helper connects to Atlas database `sankalp_holidays`; collection/index auto-creation remains disabled.
- Atlas currently contains 13 published destinations and 11 published packages. The seven user-approved packages from the TravelTechHub reference are published with its listed starting prices in integer paise: Ladakh Tour Package (₹25,999), Meghalaya Scenic Road Trip (₹16,999), Goa Beach Break (₹12,999), Kashmir Valley Escape (₹18,999), Vietnam Essentials (₹61,999), Bali Island Discovery (₹52,999), and Dubai City & Desert (₹44,999). Kashmir, Goa, and Bali are featured; the homepage carousel uses all seven approved packages with images, descriptions, click-through detail links, pause/play and previous/next controls, and a 5.5-second interval. The package itineraries, accommodation, transport, inclusions, exclusions, and dates are intentionally empty for the business team to complete in Admin. Four missing package destinations (Ladakh, Meghalaya, Goa, and Vietnam) were added with short factual descriptions and the associated reference images. Broken Kashmir and Meghalaya remote covers now use their matching local photos; the verified Ladakh and Puri CC0 photos are also bundled locally in `public/images/` with source notes in `public/images/IMAGE_SOURCES.md`. Goa, Vietnam, and Bali still reference external image hosts pending the media-provider decision. The Puri package still requires its itinerary, transport, accommodation, dates, and fare to be confirmed.
- A Stitch-aligned design preview is available in development for the home, domestic package catalogue, Kashmir destination detail, and package detail screens. Shared public navigation/footer and the protected admin sign-in/dashboard shell follow the available Stitch references. In a category with published database packages, those live records take precedence over Stitch fixtures; labelled fixtures remain a fallback for categories without published records. Fixture content and Stitch-supplied example prices are presentation-only; they are not returned in production, written to Atlas, or represented as verified business offers. Stitch-hosted image URLs returned HTTP 403, so the preview uses available local images; Kerala and Rajasthan fixture cards use destination-specific CC0 houseboat and Hawa Mahal photos. Kashmir destination/package fixtures now show only the Kashmir-specific local photo until additional Kashmir trip photos are supplied.
- Auth.js Credentials authentication, active-admin database rechecks, centralized role permissions, and the first-admin bootstrap command are implemented. One active `super_admin` has been provisioned in Atlas; the local Auth.js secret is stored in ignored `.env.local` and is not tracked. The protected `/admin` overview and `GET /api/v1/admin/dashboard` read persisted counts and privacy-safe audit action/type/time fields. Admin sessions expire after eight hours.
- Protected admin screens now support package and destination create/edit/publish/archive, enquiry search/status/history/internal notes, review moderation/feature/verification/internal notes, gallery items, offers, blog posts, public site settings, and read-only audit logs. Admin APIs authorize every page and operation server-side by role. Public enquiry/review forms persist to their MongoDB collections; public review reads exclude contact details and only include approved reviews. Site settings drive the public header/footer/contact details, and published gallery/offers/blog content is used on public pages.
- `/testimonials` keeps admin-approved reviews separate from live Google Places content. The live feed and photo redirect are server-keyed and uncached; `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID` are optional environment variables. Without them, the Google profile source link remains available. Google API content is not persisted or shown as verified traveller feedback. Per-process caps allow 30 profile reads and 30 photo requests per connection per ten minutes; configure Google Cloud quotas and shared/edge request limiting for production.
- `npm run admin:indexes` provisioned the 14 declared indexes for enquiry, review, gallery, offer, blog, site settings, and audit collections; it inserted or changed no documents. New modules contain no seeded/sample records. Admin enquiry notification delivery still needs an approved provider; media upload/storage still needs a provider. Public submission throttling is currently process-local and needs a shared or edge limiter for multi-instance production. Password recovery/rotation and login throttling remain operational/security follow-ups.
- About Us and Contact Us pages are implemented. Contact follows the available Stitch desktop/mobile references and uses published catalogue records plus configured site contact settings; About follows the existing public site style at the owner's direction because no About Stitch screen was available. No company history, awards, response-time promises, or other unapproved business claims were added. Sitemap/robots remain pending. Category routes with no published package records show an empty state. Footer policy links remain open: approved policy URLs or text were not present in the repository. Do not invent legal content or link to nonexistent pages; add links when the project owner supplies approved destinations.

### Change log

- **2026-12-06 — Navigation and display QA fixes.** Fixed desktop domestic/international dropdowns closing during pointer movement by removing the premature navigation mouseleave close; outside click, Escape, route changes, and mobile menu dismissal remain active. Destination detail pages now render region keys through the existing human-readable formatter. Automated suite passed (15/15), typecheck and diff checks passed, and local public page/API smoke checks passed; `/admin` redirected to sign-in, all tested admin API resources returned 401 unauthenticated, and empty enquiry/review payloads returned 400. Manual desktop/mobile navigation and empty required-form validation passed. No schema, API contract, environment, dependency, or Atlas data changes. Build was not run while the existing local dev server was active; no lint or browser E2E script is configured. Authenticated admin workflows and successful enquiry/review submission were not exercised to avoid touching live data.

- **2026-12-06 — Fixed broken and mismatched destination photography.** Replaced the broken Kashmir cover and unrelated Meghalaya robot image in Atlas, including the associated Meghalaya destination, and assigned matching local photos to the Kashmir and Meghalaya package cards and homepage hero/category sections. Also replaced the Ladakh and Puri package/destination covers with locally bundled CC0 photos and corrected affected alt text and Kashmir preview galleries to avoid photos from other regions. Updated the Admin image example to reference a real bundled photo instead of a nonexistent file. Seven Atlas records were updated with seven admin audit entries. Added Wikimedia source notes in `public/images/IMAGE_SOURCES.md`. No schema, API, environment, or dependency changes. Browser review confirmed the home hero and domestic/international package photos display and match their destinations; the Taj Mahal remains correctly labeled as Agra in the homepage gallery. `npm run typecheck` and `git diff --check` passed; build was not run while the local dev server was in use. Automated tests were not run.

- **2026-12-06 — Replaced placeholder and mismatched destination images.** Updated four Atlas records: Ladakh package/destination now use a CC0 Pangong Tso photo, and Puri package/destination use a CC0 Jagannath Temple photo; wrote four admin audit entries and removed the unused Puri illustration file. Corrected development Kerala/Rajasthan preview imagery and alt text to CC0 destination photos. No schema, API, environment, or dependency changes. MongoDB records and audit entries were verified; homepage carousel and Puri package photo were visually checked. `npm run typecheck`, `npx next build --webpack`, and `git diff --check` passed; automated tests were not run.

- **2026-12-06 — Expanded homepage hero carousel.** Expanded the homepage carousel from three to seven slides by prioritizing the seven packages already approved and published from the reference site. Package details, featured package cards, Atlas records, APIs, and dependencies are unchanged; the existing development-preview fallback remains available if no published packages are returned. `npm run typecheck`, `npx next build --webpack`, and `git diff --check` passed. Automated tests were not run.

- **2026-12-06 — Approved reference packages, dropdown navigation, and homepage carousel.** Added seven user-approved TravelTechHub packages and four missing linked destinations to Atlas in a transaction, with listed starting prices, reference cover images, empty itineraries/optional details for later Admin editing, and audit entries. Featured Goa, Kashmir, and Bali on the homepage. Public navigation now loads published domestic/international destinations into desktop/mobile dropdowns that close on outside click or Escape. The homepage carousel links each cover and package caption to its detail page, pauses/resumes, supports previous/next and slide selection, and advances every 5.5 seconds; real published packages take precedence over clearly labelled development fixtures. Removed the unsupported `/ person` price label. No schema, API, environment, or dependency changes. Atlas package/destination counts are now 11/13. Database inserts and featured changes succeeded. `npm run typecheck`, `npx next build --webpack`, and `git diff --check` passed; automated tests were not run.

- **2026-12-06 — Repository housekeeping.** Removed empty `.gitkeep` scaffold files from `src/` and `public/`, along with the local `.DS_Store` and TypeScript build cache. Updated `Files/PROJECT_STRUCTURE.md` to describe the implemented folders and removed stale preview-banner references. No source code, business assets, database data, or environment configuration was removed, and runtime behavior is unchanged. `npm run typecheck`, `npm run build`, and `git diff --check` passed.

- **2026-12-05 — About and Contact public pages.** Added `/about` and `/contact`, connected both to public navigation/footer, and linked Plan Your Trip actions to the enquiry form. Contact follows the available Stitch screens and reads published destinations/packages and configured site settings; About uses the existing visual style per owner direction because Stitch had no About screen. No schema/API/environment or Atlas data changes; no sample records or unapproved company claims were added. `npm run typecheck`, `npx next build --webpack`, `git diff --check`, local HTTP 200 route checks, and desktop visual review passed. Automated tests were not run.

- **2026-12-05 — Owner-approved Google Places testimonials integration.** Added an uncached server-side Places API feed for up to five Google reviews and ten photos on `/testimonials`, separate from admin-approved reviews, with author attribution, individual Google Maps source links, review ordering/verification disclosures, a no-store photo redirect, and process-local call caps. Added optional `GOOGLE_PLACES_API_KEY`/`GOOGLE_PLACE_ID` configuration and the photo route to OpenAPI. The integration remains in fallback mode until the owner configures a valid server-side key and Place ID. `npm run typecheck`, `npx next build --webpack`, `git diff --check`, and OpenAPI YAML parsing passed; the unconfigured responsive fallback was visually reviewed. Automated tests were not run. Multi-instance rate limiting and Google Cloud quotas remain required production setup.

- **2026-12-05 — Owner-requested Jagannath Puri package and catalogue verification.** Added a published Puri destination and a published four-day/three-night pilgrimage package starting in Delhi so the owner can verify MongoDB-to-public-site flow. No fare, itinerary, travel dates, transport mode, or accommodation properties were invented; those fields are marked for confirmation. Added a generated illustrative cover at `public/images/jagannath-puri-illustration.jpg`. Updated the development category preview to prefer published database records when present, with labelled Stitch fixtures as fallback. The package appeared in the pilgrimage catalogue and its detail page, and its image loaded. `npm run typecheck`, `npx next build --webpack`, and `git diff --check` passed; no automated tests were run.

- **2026-12-05 — Admin content, operations workflows, and public intake.** Built Stitch-aligned protected admin modules for packages, destinations, enquiries, reviews, gallery, offers, blog, settings, and audit logs. Added server-side role checks, Mongoose schemas/services, mapped validation, publication/archive operations, enquiry status history and private notes, separate review moderation/verification/feature actions, and audit records. Added public enquiry/review submission, approved-only review/testimonial reads, current offers/blog/gallery reads, `/travel-inspiration`, `/testimonials`, and settings-driven public branding/contact. Provisioned 14 admin module indexes in Atlas without inserting/changing documents. Stitch sample records were not copied. `npm run typecheck`, `npx next build --webpack`, and `git diff --check` passed; OpenAPI YAML parsed; the authenticated dashboard and mobile navigation were visually reviewed with persisted Atlas counts. No tests were run. Notification provider and distributed rate limit remain open; no media upload provider was selected. Password recovery/rotation and login throttling remain operational follow-ups.

- **2026-12-05 — First admin account provisioned.** Generated and saved an Auth.js secret to local ignored `.env.local`, then created one active `super_admin` in Atlas using the existing scrypt bootstrap flow. The database preflight confirmed there were no existing admin accounts; no credentials or secret values are recorded here. The temporary local orchestration helper was removed after use. Signed in to the local dashboard and confirmed persisted package/destination metrics loaded. Password recovery/rotation and login throttling remain follow-ups.

- **2026-12-05 — Authenticated admin dashboard overview.** Confirmed Auth.js Credentials with MongoDB `admin_users`. Added an admin user model/index contract, scrypt password verification, role permissions, eight-hour JWT sessions, an environment-driven one-time first-admin command, server-side session/account checks, the Stitch-aligned sign-in and overview UI, persisted dashboard aggregation, protected admin API, and OpenAPI/environment documentation. The bootstrap command was not run and no database records were changed. `npm run typecheck`, `npx next build --webpack`, and `git diff --check` passed. The default Turbopack build hit a sandbox `Operation not permitted` error while starting its CSS worker; no lint script is configured and tests were not run. Password recovery and login throttling remain follow-ups.

- **2026-12-05 — Stitch fidelity pass for available frontend references.** Adjusted shared public spacing and heading scale, domestic and destination hero composition, package-detail gallery layout, footer columns, and admin shell width to match current Stitch screens while preserving route content and data access. Admin sign-in continues to show its safe unavailable state when authentication is not configured. The homepage package card and package-detail screen use distinct Stitch sample records and remain separate pending owner direction. No Atlas data or environment configuration was changed. Home, domestic, destination, package, and the unconfigured admin sign-in state were visually reviewed. `npm run typecheck`, `npm test` (15 passed), `npm run build`, and `git diff --check` passed. No lint script is configured.

- **2026-12-02 — Initial application foundation and continuity handoff.** Added the first responsive homepage slice and project setup. Set the Node minimum to match Mongoose 9. Added Next.js type generation to the standalone typecheck command and ignored Next.js-generated `next-env.d.ts`. `git diff --check` passed; no build, typecheck, or tests were run for this snapshot. Footer policy destinations remain pending project-owner input.
- **2026-12-02 — Destination and Package data/API foundation.** Added Mongoose schemas with timestamps, validation, unique/query indexes, and automatic index/collection creation disabled; added repositories, services, integer-paise conversion, and published-only public list/detail APIs with published destination joins. Added the OpenAPI contract and mock-based Node tests. `npm run typecheck`, `npm test` (14 passed), and `npm run build` passed. No Atlas collections, indexes, documents, or production records were created or modified. Package review summaries remain out of scope until the Review module exists.
- **2026-12-04 — Public destination/package catalogues and official catalog content.** Added database-backed homepage destination/package cards, destination and package list/detail pages, category catalogue routes, filters, pagination, and loading/error/empty states; updated the project structure map. Initialized Atlas `destinations` and `packages` collections and their model indexes, then added eight published destinations and three published homepage-featured packages from current Sankalp Holidays pages. The featured package records have no price or discount fields; no reviews or invented inclusions were added. The homepage offers prompt directs visitors to ask the team because the official offers pages give no current amount, eligibility or validity details. The local site preview and public list/detail APIs returned HTTP 200 with the expected published content and without internal image storage keys. `npm run typecheck`, `npm test` (15 passed), `npm run build`, and `git diff --check` passed. No lint script is configured. Admin/auth, enquiry submission, persisted offers, and packages beyond the homepage-featured set remain future work.
- **2026-12-04 — Stitch design preview for public travel screens.** Reworked the homepage, domestic catalogue, destination detail, and package detail layouts to follow the supplied Stitch screens; added a development-only banner and fixture data using the sample rupee prices shown in Stitch. Development fixtures are disabled outside development and do not touch Atlas or public production APIs. Stitch image URLs returned HTTP 403, so local repository imagery is used in the preview. `npm run typecheck`, `npm test` (15 passed), `npm run build`, and `git diff --check` passed; no lint script is configured. The displayed sample prices and copy need business confirmation before production publication.
