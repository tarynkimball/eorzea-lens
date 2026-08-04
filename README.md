## What this app is

`Eorzea Lens` is a modern TypeScript web app for browsing and managing scenes and scene images. It uses a PostgreSQL-backed Prisma schema on the server side and provides direct client uploads to an S3-compatible bucket.

I have plans to hook up auth and deploy on a server so this could be a community wide tool where anyone can upload and share in game photography spots for gpose.

## Tech stack

- **Frontend**: React 19, Vite, TypeScript
- **UI**: Tailwind CSS, shadcn/ui, lucide-react, cmdk, react-aria-components
- **Routing & data**: @tanstack/react-router, @tanstack/react-query, @tanstack/react-start
- **Database**: Prisma, PostgreSQL
- **Storage**: AWS S3-compatible uploads using @aws-sdk/client-s3 and s3-request-presigner
- **Server/runtime**: Nitro/TanStack Start server functions
- **Dev tools**: Biome, TypeScript, Prisma CLI

## Requirements

- Node.js 20+ (or compatible with npm@11)
- npm
- Docker and Docker Compose (for local PostgreSQL + MinIO)
- A PostgreSQL database
- An AWS S3-compatible bucket or MinIO instance

## Required environment variables

Create a `.env` file in the project root with at least the following values:

```env
DATABASE_URL=postgresql://dbuser:dbpass@localhost:5432/dbname
AWS_REGION=us-east-1
S3_BUCKET_NAME=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
S3_ENDPOINT=http://localhost:9000
S3_PUBLIC_BASE_URL=http://localhost:9000/scenes
```

- `S3_ENDPOINT` is required for MinIO or other non-AWS S3-compatible services.
- `S3_PUBLIC_BASE_URL` can override the default public URL used for uploaded objects.

## Install and run locally

1. Install dependencies:

```bash
npm install
```

2. Generate the Prisma client:

```bash
npm run db:generate
```

3. Apply database migrations:

```bash
npm run db:migrate
```

4. Seed the database (optional, but useful for initial data):

```bash
npm run db:seed
```

5. Start the dev server:

```bash
npm run dev
```

7. Open the app in your browser at:

```text
http://localhost:5173
```

## Useful scripts

- `npm run dev` — start the local Vite dev server
- `npm run build` — build the app for production
- `npm run preview` — preview the production build
- `npm run typecheck` — run TypeScript checks
- `npm run db:generate` — generate Prisma client code
- `npm run db:push` — push schema to the database without migrations
- `npm run db:migrate` — run Prisma migrations
- `npm run db:seed` — run the Prisma seed script
- `npm run db:studio` — open Prisma Studio

## Project structure

- `src/routes` — application routes and page entrypoints
- `src/features/scene` — scene listing, details, and server functions
- `src/features/s3` — S3 upload/signing utilities
- `src/lib/prisma.server.ts` — Prisma client initialization
- `prisma/schema.prisma` — database schema definition
- `prisma/seed.ts` — seed data loader

## Notes

- The app requires a valid `DATABASE_URL` to start.
- If you use a local S3-compatible service, set `S3_ENDPOINT` and the standard AWS credentials.
- Prisma is configured to use PostgreSQL via `@prisma/adapter-pg`.
