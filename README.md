# Sankalp Holidays 2.0

This repository contains the project documentation and the Next.js application for the Sankalp Holidays travel discovery and enquiry platform.

The project uses Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui-style primitives, and Mongoose. Public catalogues and admin modules use MongoDB-backed records. The Stitch-aligned `/admin` portal includes package/destination management, enquiries, reviews, gallery, offers, blog, site settings, and audit history.

## Getting started

Use Node.js 20.19 or newer. Install the declared packages and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To create and serve a production build, run `npm run build` followed by `npm run start`. Run `npm run typecheck` to check TypeScript types.

Set these variables in an ignored `.env.local` for local development or in the hosting secret manager:

```text
MONGODB_URI=<MongoDB connection string>
MONGODB_DATABASE=sankalp_holidays
AUTH_SECRET=<random secret with at least 32 characters>
AUTH_TRUST_HOST=true # required for self-hosted production behind a trusted Nginx proxy
GOOGLE_PLACES_API_KEY=<server-side Places API key>
GOOGLE_PLACE_ID=<Sankalp Holidays Google Place ID>
```

Vercel sets the trusted-host environment automatically. The admin sign-in stays unavailable if the auth secret, database connection string, or required production host trust setting is missing. The app can build without database or auth configuration because the connection happens only in server code.

The Google variables are optional. When they are configured, `/testimonials` reads the live Google Places profile and displays up to five reviews and ten photos in a separate section from reviews approved in the admin dashboard. Enable Places API (New) for the Google Cloud project and keep its key server-side; never prefix it with `NEXT_PUBLIC_` or commit it. Find the profile ID with Google's [Place ID Finder](https://developers.google.com/maps/documentation/places/web-service/place-id). Google Places content is fetched without app caching, and photo requests are loaded by the browser as needed; review and photo API calls can incur Google Maps Platform charges. Each displayed Google review/photo links to its source and includes available author attribution. The app applies a process-local request cap; before production, restrict the key to Places API (New), set Google Cloud API quotas/budget alerts, and use shared/edge rate limiting for multi-instance deployments.

## Create the first administrator

The one-time bootstrap command creates a `super_admin` in `admin_users`, adds its unique email index, and refuses to run if any admin account already exists. Provide these temporary environment variables through your shell or a secret manager, then run `npm run admin:create`:

```text
ADMIN_NAME=<administrator name>
ADMIN_EMAIL=<administrator email>
ADMIN_PASSWORD=<unique password of at least 14 characters>
```

Remove the temporary password from the environment after setup. Do not commit credentials or `.env.local`. Admin sessions use an eight-hour expiry. The current phase has no password reset screen; account recovery/password rotation must be handled as an operational follow-up.

## Provision admin module indexes

Admin collection and slug indexes are declared in Mongoose but are not created automatically when the app starts. Run this once for a configured database when preparing a fresh environment:

```bash
npm run admin:indexes
```

The command creates the declared enquiry, review, gallery, offer, blog, site settings, and audit indexes. It does not insert business records. It was run against the current Atlas database during the admin build.

## Admin and public data

The dashboard counters read persisted package, destination, enquiry, and review counts. The current Atlas catalogue contains nine destinations and four packages, including an owner-requested Jagannath Puri package published for frontend connection review. That package has no starting price; itinerary, transport, accommodation, and dates are marked for confirmation. There are no seeded enquiries, reviews, offers, gallery items, blog posts, or site settings. New customer enquiries and review submissions persist to MongoDB and appear in the protected admin queues. Reviews start pending and only approved content is public; traveller verification remains a separate admin action.

Package and destination publication changes use the same records as the public catalogue. Public offers require published status and an active validity window. Published blog content appears on `/travel-inspiration` and `/blog/:slug`; published gallery items and approved site settings are used on the homepage/footer. Public APIs are documented in `openapi.yaml`.

Enquiry notification delivery and media uploads remain behind provider choices that the business has not finalized. Submission throttling currently runs per application process; production deployments with multiple instances should add a shared or edge rate limiter. The site settings screen accepts media URLs/storage identifiers but does not upload binary files.

See [PROJECT_STRUCTURE.md](Files/PROJECT_STRUCTURE.md) for the current file map and module boundaries. The four source documents remain in [`Files/`](Files/).
