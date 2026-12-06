# Sankalp Holidays 2.0 — Project Structure

## Purpose and status

This is the current code and folder layout based on the four project documents in `Files/`. The repository includes responsive public catalogues/details and a Stitch-aligned, protected admin portal for package/destination content, enquiry follow-up, review moderation, gallery, offers, blog, public settings, and audit history. Auth.js Credentials verifies MongoDB `admin_users` records, and each admin page/API rechecks the active account and role on the server. Dashboard metrics and module lists use MongoDB records; no dashboard fixture data is shown.

The selected architecture is one Next.js application organized as a modular monolith. Public pages and the authenticated admin dashboard share the application, business modules, and MongoDB/Mongoose data layer. Route handlers should stay thin; domain rules belong in module services; persistence belongs in module repositories/models.

## Repository layout

```text
.
├── Files/                                  # Supplied product, design, and structure documents
│   ├── Sankalp_Holidays_2.0_PRD.pdf
│   ├── Sankalp_Holidays_2.0_Monolithic_System_Design.pdf
│   ├── Sankalp_Holidays_2.0_Database_Design.pdf
│   ├── Sankalp_Holidays_2.0_API_Design.pdf
│   └── PROJECT_STRUCTURE.md                # This architecture and file map
├── AGENTS.md                               # Persistent implementation rules
├── .gitignore                              # Excludes local environment secrets
├── openapi.yaml                            # Public and authenticated admin API contract
├── next.config.ts                          # Next.js configuration
├── next-env.d.ts                           # Next.js TypeScript references
├── package.json                            # Framework dependencies and scripts
├── README.md
├── scripts/
│   ├── create-admin-user.mjs                # One-time, environment-driven first super-admin setup
│   ├── ensure-admin-module-indexes.mjs       # Explicit admin collection/index provisioning
│   └── run-typescript-tests.mjs             # Node built-in test runner with temporary TS build
├── tsconfig.json                           # TypeScript and @/* path configuration
├── tests/
│   └── destination-package-foundation.test.ts # Mock-based foundation tests
├── public/
│   ├── icons/sankalp-holidays-logo.jpg      # Existing logo, proportions preserved
│   └── images/                             # Local destination and package photography
└── src/
    ├── app/                                # Next.js App Router entry points
    │   ├── layout.tsx                      # Root document and metadata
    │   ├── globals.css                     # Global CSS foundation
    │   └── (site)/                         # Public website route group
    │       ├── layout.tsx
    │       ├── about/page.tsx                 # About page in the public site style
    │       ├── contact/page.tsx               # Contact details and public travel enquiry form
    │       ├── page.tsx                        # Data-backed homepage at /
    │       ├── destinations/page.tsx           # Published destination listing
    │       ├── destinations/[slug]/page.tsx    # Published destination detail
    │       ├── packages/page.tsx               # Published package listing and filters
    │       ├── packages/[slug]/page.tsx        # Published package detail
    │       ├── domestic-tours/page.tsx
    │       ├── international-tours/page.tsx
    │       ├── pilgrimage-tours/page.tsx
    │       ├── north-east-tours/page.tsx
    │       ├── group-tours/page.tsx
    │       ├── loading.tsx                     # Catalogue loading state
    │       └── error.tsx                       # Public route error state
    │   ├── admin/                          # Sign-in and protected admin modules
    │   └── api/
    │       ├── auth/[...nextauth]/route.ts  # Auth.js route handler
    │       └── v1/                         # Versioned HTTP API route handlers
    ├── components/                         # Reusable presentation components
    │   ├── admin/                           # Shared admin shell, lists, editors and workflows
    │   ├── catalog/                         # Destination/package cards, filters and pagination
    │   ├── home/                            # Homepage sections and enquiry form
    │   ├── layout/                          # Public navigation and footer
    │   ├── testimonials/                    # Google reviews presentation
    │   └── ui/                              # Reusable UI primitives
    ├── config/                             # Navigation and application configuration
    │   ├── catalog-content.ts               # Category catalogue copy and imagery
    │   ├── homepage-content.ts              # Category cards and featured destination order
    │   ├── stitch-preview-content.ts        # Development-only Stitch layout fixtures
    │   └── site-content.ts                  # Public contact and navigation
    ├── lib/                                # Shared infrastructure and adapters
    │   ├── api/responses.ts                 # Consistent public success/error responses
    │   ├── auth/                            # Current admin identity and role permissions
    │   ├── db/
    │   │   └── mongoose.ts                 # Server-side connection helper
    │   ├── catalog/search-params.ts         # Query parsing and formatting helpers
    │   ├── media/public-image.ts            # Public-safe image projection
    │   └── validation/
    │       ├── object-id.ts                 # Strict ObjectId parsing
    │       └── public-query.ts               # Shared pagination and slug validation
    ├── modules/                            # Domain-oriented application modules
    │   ├── auth/                            # Admin users, scrypt password checks, audit reads
    │   ├── dashboard/                       # Persisted dashboard overview aggregation
    │   ├── blog/                            # Blog schema and public article service
    │   ├── destinations/
    │   │   ├── models/destination.model.ts
    │   │   ├── repositories/destination.repository.ts
    │   │   ├── schemas/public-query.ts
    │   │   ├── services/destination.service.ts
    │   │   └── types/destination.ts
    │   ├── enquiries/                       # Public intake, rate limit, admin workflow model
    │   ├── gallery/                          # Gallery schema and public projection
    │   ├── offers/                           # Offer schema and validity-filtered public service
    │   ├── packages/
    │   │   ├── models/package.model.ts
    │   │   ├── repositories/package.repository.ts
    │   │   ├── schemas/money.ts
    │   │   ├── schemas/public-query.ts
    │   │   ├── services/package.service.ts
    │   │   └── types/package.ts
    │   ├── reviews/
    │   ├── settings/
    │   └── testimonials/
    └── types/                              # Shared TypeScript declarations
```

Use these internal boundaries when a module needs them. Do not create empty directories or placeholder files in advance:

```text
src/modules/<domain>/
├── models/                                 # Mongoose schemas/models
├── repositories/                           # Database reads and writes
├── schemas/                                # Input and domain validation
├── services/                               # Business rules and workflows
└── types/                                  # Module-specific TypeScript types
```

Not every module needs every boundary. Add a directory when its first implementation is ready.

## Current route organization

Route groups in parentheses organize layouts without changing public URLs. Admin section pages use a shared dynamic route to render module-specific screens and server-side permission checks.

```text
src/app/
├── (site)/
│   ├── page.tsx                            # DB-backed homepage and enquiry form
│   ├── about/page.tsx                       # About page using approved managed description
│   ├── contact/page.tsx                     # Contact page with published options and enquiry form
│   ├── destinations/page.tsx               # Published destination list
│   ├── destinations/[slug]/page.tsx        # Destination detail
│   ├── packages/page.tsx                   # Published package catalogue
│   ├── packages/[slug]/page.tsx            # Package detail, approved reviews, review form
│   ├── domestic-tours/page.tsx
│   ├── international-tours/page.tsx
│   ├── pilgrimage-tours/page.tsx
│   ├── north-east-tours/page.tsx
│   ├── group-tours/page.tsx
│   ├── testimonials/page.tsx               # Approved public reviews
│   ├── travel-inspiration/page.tsx          # Published blog list
│   └── blog/[slug]/page.tsx                # Published blog detail
├── admin/
│   ├── (auth)/sign-in/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx                      # Authenticated shell; module pages check permission
│       ├── page.tsx                        # Persisted dashboard overview
│       ├── [resource]/page.tsx             # Module lists, settings and audit log
│       └── [resource]/[id]/page.tsx        # Content editor and enquiry/review detail
└── api/v1/
    ├── site/route.ts
    ├── destinations/route.ts, [slug]/route.ts
    ├── packages/route.ts, [slug]/route.ts, [slug]/reviews/route.ts
    ├── enquiries/route.ts                   # Rate-limited public intake
    ├── reviews/route.ts                     # Rate-limited, pending review intake
    ├── testimonials/route.ts
    ├── gallery/route.ts, offers/route.ts
    ├── blog/route.ts, blog/[slug]/route.ts
    └── admin/
        ├── dashboard/route.ts
        ├── [resource]/route.ts              # List modules, read settings/audit, create content, update settings
        ├── [resource]/[id]/route.ts         # Read/update/archive records and enquiry status
        └── [resource]/[id]/[action]/route.ts # Notes, review actions, package/destination publishing
```

Public list/detail and conversion routes use module services, expose only published content, and exclude private enquiry/review fields. Admin lists and mutations use the same MongoDB collections. The shared Mongoose connection keeps automatic collection and index creation disabled. Run `npm run admin:indexes` explicitly when provisioning a fresh environment; the current Atlas database has the declared indexes and contains no seeded enquiry, review, gallery, offer, blog, or settings records.

The admin overview is at `/admin`; Auth.js Credentials sign-in is at `/admin/sign-in`. Module pages and every admin API request recheck the active administrator and role on the server. Enquiry managers can see private enquiry details; reviewer roles cannot see private review contacts; only `admin` and `super_admin` can read review contact fields. Audit summaries do not include customer PII. The initial-admin setup remains a separate one-time command and does not run during app startup/deploy.

Tailwind CSS is the styling foundation, with small project-specific styles in `src/app/globals.css`. Reusable UI primitives belong under `src/components/ui/` and should follow the shadcn/ui component approach.

The Stitch preview uses local images because the generated design's hosted image URLs return HTTP 403. Sample package prices and copy are presentation fixtures for local review only; they do not enter production APIs or Atlas. In development, published database packages take precedence over fixtures in categories that have live records. Admin screens use persisted records or empty states and do not copy Stitch sample records. Atlas currently contains nine published destinations and four packages; the owner-requested Jagannath Puri package is published for frontend connection review, with price, itinerary, transport, accommodation, and dates pending business confirmation.

## Domain ownership

| Module | Owns |
| --- | --- |
| `auth` | Admin identity, session integration, and role checks |
| `dashboard` | Admin overview counts and privacy-safe recent activity projection |
| `packages` | Package content, itinerary, pricing, publishing, and archive state |
| `destinations` | Destination content, regions, attractions, and publishing |
| `enquiries` | Public lead intake, status transitions, and private internal notes |
| `reviews` | Review intake, moderation, traveller verification, and featured state |
| `testimonials` | Public approved-review selection and ordering |
| `gallery` | Media metadata and package/destination associations |
| `offers` | Promotions and validity windows |
| `blog` | Articles, categories, publishing, and SEO metadata |
| `settings` | Public-safe company, contact, social, and footer settings |

Shared infrastructure under `src/lib/` should provide database connection reuse, API response/error helpers, validation utilities, authorization helpers, rate limiting, media and notification adapters, SEO helpers, and privacy-safe logging. Modules should not access one another's models directly; cross-domain work should go through services or explicit repository interfaces.

## Data and access boundaries

- MongoDB collections are independently managed for admin users, destinations, packages, enquiries, reviews, gallery items, offers, blog posts, site settings, and admin audit logs.
- Keep bounded package content such as itinerary days embedded in the package. Keep unbounded or independently moderated records such as enquiries and reviews in their own collections.
- Public reads return published content only. Public review reads return approved reviews only and exclude contact details. Enquiry notes and audit information remain admin-only.
- Admin route handlers authenticate, authorize, validate, call a service, and shape a response. Hiding admin controls in the UI is not an authorization boundary.
- External providers (media storage, notifications, logging/monitoring) stay behind adapters so provider decisions do not spread through domain code.

## Remaining implementation decisions

The selected money representation is integer paise for package prices; enquiry budgets are whole INR rupees per the database design. Authentication is Auth.js Credentials with MongoDB and the first role set is active. The media storage and email/notification providers remain unselected. Production still needs a shared/edge submission limiter, an approved retention policy for enquiry and rejected-review contact details, password recovery/rotation operations, and sitemap/robots routes. Keep those as explicit operational decisions rather than inventing providers or business policy.
