# Sankalp Holidays 2.0

This repository contains the project documentation and the Next.js application for the Sankalp Holidays travel discovery and enquiry platform.

The project uses Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui-style primitives, and Mongoose. The responsive homepage is the first public-site slice. Product routes, APIs, authentication, database models, and integrations still need implementation. The database connection helper requires a local `MONGODB_URI` and has not yet been used to connect to the cluster.

## Getting started

Use Node.js 20.19 or newer. Install the declared packages and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To create and serve a production build, run `npm run build` followed by `npm run start`. Run `npm run typecheck` to check TypeScript types.

Copy `.env.example` to `.env.local` and set `MONGODB_URI` before using the database helper. `.env.local` is excluded from Git. The app can build without a configured database because the helper only connects when called by server code.

See [PROJECT_STRUCTURE.md](Files/PROJECT_STRUCTURE.md) for the proposed file map and module boundaries. The four source documents remain in [`Files/`](Files/).
