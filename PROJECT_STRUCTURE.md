# Sankalp Holidays 2.0 — Project Structure

## Purpose and status

This is the proposed code and folder layout based on the four project documents in `Files/`. The repository currently contains the documentation and empty directory placeholders only. No product pages, API behavior, database schemas, authentication, or integrations are implemented.

The selected architecture is one Next.js application organized as a modular monolith. Public pages and the authenticated admin dashboard share the application, business modules, and MongoDB/Mongoose data layer. Route handlers should stay thin; domain rules belong in module services; persistence belongs in module repositories/models.

## Repository layout

```text
.
├── Files/                                  # Supplied product and design documents
├── PROJECT_STRUCTURE.md                    # This architecture and file map
├── README.md
├── public/
│   ├── brand/                              # Supplied logo and brand assets
│   ├── icons/                              # Static icons and favicons
│   └── images/                             # Static, non-CMS images
└── src/
    ├── app/                                # Next.js App Router entry points
    │   ├── (site)/                         # Public website route group
    │   ├── admin/                          # Sign-in and protected admin routes
    │   └── api/v1/                         # Versioned HTTP API route handlers
    ├── components/                         # Reusable presentation components
    │   ├── admin/
    │   ├── destinations/
    │   ├── forms/
    │   ├── layout/
    │   ├── packages/
    │   ├── reviews/
    │   └── ui/
    ├── config/                             # Navigation and application configuration
    ├── lib/                                # Shared infrastructure and adapters
    │   ├── api/
    │   ├── auth/
    │   ├── db/
    │   ├── logging/
    │   ├── media/
    │   ├── notifications/
    │   ├── rate-limit/
    │   ├── security/
    │   ├── seo/
    │   └── validation/
    ├── modules/                            # Domain-oriented application modules
    │   ├── auth/
    │   ├── blog/
    │   ├── destinations/
    │   ├── enquiries/
    │   ├── gallery/
    │   ├── offers/
    │   ├── packages/
    │   ├── reviews/
    │   ├── settings/
    │   └── testimonials/
    └── types/                              # Shared TypeScript declarations
```

Each domain module will use the same internal boundaries where needed:

```text
src/modules/<domain>/
├── models/                                 # Mongoose schemas/models
├── repositories/                           # Database reads and writes
├── schemas/                                # Input and domain validation
├── services/                               # Business rules and workflows
└── types/                                  # Module-specific TypeScript types
```

## Planned application files

These are the intended files to add as implementation begins. Route groups in parentheses organize layouts without changing public URLs.

```text
src/app/
├── layout.tsx                              # Root document and providers
├── globals.css
├── not-found.tsx
├── sitemap.ts                              # Published, indexable content only
├── robots.ts
├── (site)/
│   ├── layout.tsx                          # Public header/footer shell
│   ├── page.tsx                            # Home
│   ├── domestic-tours/page.tsx
│   ├── international-tours/page.tsx
│   ├── pilgrimage-tours/page.tsx
│   ├── north-east-tours/page.tsx
│   ├── group-tours/page.tsx
│   ├── destinations/[slug]/page.tsx
│   ├── packages/[slug]/page.tsx
│   ├── testimonials/page.tsx
│   ├── about-us/page.tsx
│   ├── contact-us/page.tsx
│   └── blog/
│       ├── page.tsx
│       └── [slug]/page.tsx
├── admin/
│   ├── (auth)/sign-in/page.tsx
│   └── (dashboard)/
│       ├── layout.tsx                      # Protected dashboard shell
│       ├── page.tsx                         # Dashboard summary
│       ├── packages/page.tsx
│       ├── destinations/page.tsx
│       ├── enquiries/page.tsx
│       ├── reviews/page.tsx
│       ├── gallery/page.tsx
│       ├── offers/page.tsx
│       ├── blog/page.tsx
│       └── settings/page.tsx
└── api/v1/
    ├── site/route.ts
    ├── destinations/route.ts
    ├── destinations/[slug]/route.ts
    ├── packages/route.ts
    ├── packages/[slug]/route.ts
    ├── packages/[packageId]/reviews/route.ts
    ├── testimonials/route.ts
    ├── offers/route.ts
    ├── blog/route.ts
    ├── blog/[slug]/route.ts
    ├── enquiries/route.ts
    ├── reviews/route.ts
    └── admin/
        ├── dashboard/route.ts
        ├── enquiries/route.ts
        ├── enquiries/[id]/route.ts
        ├── enquiries/[id]/notes/route.ts
        ├── reviews/route.ts
        ├── reviews/[id]/moderation/route.ts
        ├── reviews/[id]/verification/route.ts
        ├── reviews/[id]/featured/route.ts
        ├── packages/route.ts
        ├── packages/[id]/route.ts
        ├── packages/[id]/publish/route.ts
        ├── destinations/route.ts
        ├── destinations/[id]/route.ts
        ├── destinations/[id]/publish/route.ts
        ├── offers/route.ts
        ├── offers/[id]/route.ts
        ├── blog/route.ts
        ├── blog/[id]/route.ts
        ├── settings/route.ts
        ├── audit-logs/route.ts
        └── media/
            ├── upload-intent/route.ts
            ├── complete/route.ts
            └── [id]/route.ts
```

The exact endpoint set can be refined before implementation; the list above follows the API design document and adds detail routes for the documented admin workflows.

## Domain ownership

| Module | Owns |
| --- | --- |
| `auth` | Admin identity, session integration, and role checks |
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

## Decisions to confirm before implementation

The source documents leave several choices open: authentication provider/session strategy, media storage provider, email/notification provider, money precision policy, initial admin role set, review contact verification, and retention periods for customer contact details and rejected reviews. Keep these as explicit setup decisions rather than embedding assumptions in the folder skeleton.
