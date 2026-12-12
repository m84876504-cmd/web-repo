# WebCraft

WebCraft is a Next.js App Router marketplace starter for digital services. Service prices, package terms, quotes, business contact details, and order snapshots are stored in Neon PostgreSQL through Prisma.

## Requirements

- Node.js 20+
- A Neon PostgreSQL project

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` to Neon’s pooled connection string and `DIRECT_URL` to its direct connection string. Keep both secrets private.
3. To provision an initial administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 12 characters. Leave `ADMIN_EMAIL` and `ADMIN_PASSWORD` blank if you are not ready to create an admin; the seed still loads the catalog and pricing guidelines. The example email is intentionally ignored.
4. Install dependencies and generate Prisma Client:

   ```powershell
   npm install
   npm run db:generate
   ```

5. Apply the database migration and load the editable suggested pricing guidelines:

   ```powershell
   npm run db:migrate
   npm run db:seed
   ```

6. Start the application:

   ```powershell
   npm run dev
   ```

The site runs at `http://localhost:3000`. New users can register as buyers or sellers. Admin accounts are provisioned only from the server-side seed environment variables; never expose those credentials in browser code.

## Marketplace flows

- Sellers create or update listings from `/dashboard/seller`, set Basic, Standard, and Premium prices, delivery days, revision limits, and optional extras, then publish the service.
- Buyers can order a published package or create a custom brief at `/get-a-quote`. Orders store USD amounts, fees, commission rates, earnings, and service/package names as historical snapshots.
- Admins manage the official business details and social links, editable pricing guidelines, platform commission and optional fee rates, contact submissions, and order status at `/dashboard/admin`.
- Blank business contact settings remain blank on the site. Add the real business contact details through the admin dashboard when they are available.

The seeded service prices are public starting examples for early budget planning. They are not published seller offers or guaranteed market rates; actual prices depend on project complexity, scope, seller expertise, delivery time, and buyer requirements. Published seller packages remain separate and are set by each seller.

The seed catalog includes the suggested prices shared for logo and graphic design, websites, mobile apps, 3D and animation, AI chatbots, SEO and social media, video, software and business systems, tutoring, and technical/content writing. Website Content Writing is included as part of the Writing & learning category. The homepage service-category cards and their descriptions, highlights, icons, local image paths, and display order are seeded into the database and link to their matching service filters.

## Database notes

Prisma models use PostgreSQL `DECIMAL` fields for money. The Neon adapter uses the pooled `DATABASE_URL` at runtime; Prisma migrations use `DIRECT_URL`. The client engine uses Prisma's JavaScript query compiler with the Neon driver adapter, so it does not depend on a locked native engine binary. If the schema changes, create and review a migration with `npm run db:migrate` before deploying.

The current checkout records orders but does not process payments. Configure a payment provider and review production policies, operational limits, and legal notices before accepting real transactions.

The Privacy Policy and Terms & Conditions describe the current marketplace flows, including stored account and project data, public starting-price examples, and the absence of online payment processing. They are working drafts: confirm the legal operating entity, hosting providers, retention schedule, governing law, and consumer obligations with qualified counsel for Pakistan and every other target market before launch.
