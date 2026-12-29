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

## Run locally with Docker

Install Docker with Compose Watch support and Node 24 with npm 11. Start Docker, then run this from the repository root.

```bash
npm run dev
```

Open [Eorzea Lens](http://localhost:3000) when Vite reports ready. The first build installs dependencies and generates Prisma Client inside the app image. No host `npm ci` or `.env` is required for this command.

- Compose starts PostgreSQL and MinIO, then prepares the public-read `scenes` bucket.
- The app applies pending migrations and seeds missing servers and locations before starting Vite.
- Compose Watch syncs edits under `src/` for hot reload and rebuilds for dependency, Prisma and config changes. Add a migration for schema changes.
- Press Ctrl+C to stop the stack. Run `npm run dev:down` to remove containers and the network. Named volumes retain database records and images.

Compose uses the project name to identify its data volumes. When renaming an existing checkout, set `COMPOSE_PROJECT_NAME` in the local `.env` to the original project name before starting Compose. For example, use `COMPOSE_PROJECT_NAME=gpose-browser` for a checkout previously named `gpose-browser`.

The stack binds only to loopback. Keep ports 3000, 5432, 9000 and 9001 free. Use `localhost` for the app so browser uploads match the MinIO CORS origin.

| Service | Local access |
| --- | --- |
| PostgreSQL | `postgresql://eorzealens:eorzealens@localhost:5432/eorzealens` |
| MinIO API | `http://localhost:9000` |
| [MinIO console](http://localhost:9001) | Use `minioadmin` for both username and password |

These credentials are for local development only. Compose supplies the app environment directly. For host-side Prisma commands, install dependencies with `npm ci` and set `DATABASE_URL` to the local address above. Use `sample.env` as a reference for running outside Docker.

## Useful scripts

- `npm run dev` — start the full development stack with live reload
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

## Automated tests

Use Node 24 and npm 11. From a clean checkout, run these commands in Bash.
The placeholder URL lets Prisma generate types without connecting to a database.

```bash
npm ci
DATABASE_URL=postgresql://localhost:5432/unused npm run db:generate
npx playwright install chromium
npm test
npm run typecheck
```

On Linux hosts missing browser libraries, use `npx playwright install --with-deps chromium`.
Repeat the browser installation after updating Playwright.

| Command | What runs |
| --- | --- |
| `npm test` | Both Vitest projects once |
| `npm run test:unit` | Node tests in `src/**/*.test.ts` |
| `npm run test:component` | Headless Chromium tests in `src/**/*.test.tsx` |
| `npm run test:watch` | Both projects with automatic reruns |

Keep tests beside the source files. Use local fixtures and callbacks so the suites
run without the dev server, PostgreSQL or MinIO. GitHub Actions runs `npm run lint`, both test suites, TypeScript checks and a production build on every push and pull request.

## Sample photography locations

The Docker startup seed imports the two scenes from `prisma/scenes.seed.json`.
The typed importer in `prisma/scenes.seed.ts` checks both image paths under
`public/media/`. Cards use thumbnails and the lightbox uses display images.
The swing in Thavnair intentionally has no tags.

With the stack running, restore missing samples without changing existing scenes:

```bash
docker compose exec app npm run db:seed
```

To replace the sample scenes with their original JSON values, including their
photos and tag links, run the following command. It discards edits to those two
sample IDs only. Other scenes and uploaded objects are untouched.

```bash
docker compose exec app npm run db:seed -- -- --reset-samples
```

Restart `npm run dev` after changing public media so the image picks up the files.
Refresh the gallery after a manual seed.
