# InvoicePug

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)

An invoice generator built for Australian (QLD) automotive mechanic workshops. Create professional invoices with GST calculations, manage customers and vehicles, export to PDF, and sync with Xero or MYOB — all with a friendly pug companion by your side.

## Screenshots

> **TODO:** Add screenshots of the dashboard, invoice form, PDF output, and pug companion widget.

<!--
![Dashboard](docs/screenshots/dashboard.png)
![Invoice Form](docs/screenshots/invoice-form.png)
![PDF Export](docs/screenshots/pdf-export.png)
![Pug Companion](docs/screenshots/pug-companion.png)
-->

## Features

### Invoicing
- Auto-incrementing invoice numbers (INV-0001, INV-0002, ...)
- Parts and labour line items with automatic subtotal calculation
- GST-inclusive pricing (Australian convention) — GST component calculated as 1/11th
- Invoice statuses: Draft, Sent, Paid, Overdue
- Professional PDF export via `@react-pdf/renderer`
- Search and filter invoices by status

### Customer & Vehicle Management
- Full CRUD for customers with search
- Multiple vehicles per customer (make, model, year, VIN, rego, odometer, colour)
- Invoice history per customer
- Odometer snapshot at time of service

### Accounting Integration
- Connect to **Xero** or **MYOB** via OAuth 2.0
- Push invoices and contacts to your accounting software
- Sync status tracking per invoice (synced / pending / error)
- Adapter pattern — easy to add new providers

### Dashboard
- Outstanding invoice total
- Total paid this month
- Invoice count
- Recent invoices at a glance

### Pug Companion
- Friendly pug character floating in the bottom-right corner
- Contextual tips based on the current page
- Quick action shortcuts (create invoice, view customers, etc.)
- Dismissible tips with localStorage persistence
- Pluggable architecture for future companion breeds

## Tech Stack

| Category       | Technology                          |
|----------------|-------------------------------------|
| Framework      | Next.js 15 (App Router)             |
| Language       | TypeScript (strict mode)            |
| Styling        | Tailwind CSS 4                      |
| Database       | SQLite via Prisma ORM               |
| PDF Generation | @react-pdf/renderer                 |
| Validation     | Zod                                 |
| Dates          | date-fns                            |
| Icons          | Lucide React                        |
| Accounting     | xero-node (Xero), REST API (MYOB)   |
| Runtime        | Node.js 20+                         |

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or later
- npm (included with Node.js)

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/InvoicePug.git
cd InvoicePug
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy the example environment file and configure it:

```bash
cp .env .env.local
```

Edit `.env.local` with your settings (see [Environment Variables](#environment-variables) below).

### 4. Set up the database

Push the Prisma schema to SQLite:

```bash
npx prisma db push
```

### 5. Seed sample data (optional)

```bash
npx prisma db seed
```

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The app redirects to the dashboard automatically.

## Environment Variables

Create a `.env` file in the project root with the following variables:

| Variable              | Description                            | Default / Example                                      |
|-----------------------|----------------------------------------|--------------------------------------------------------|
| `DATABASE_URL`        | SQLite database file path              | `file:./prisma/dev.db`                                 |
| `XERO_CLIENT_ID`      | Xero OAuth 2.0 client ID              | From [developer.xero.com](https://developer.xero.com)  |
| `XERO_CLIENT_SECRET`  | Xero OAuth 2.0 client secret          | From [developer.xero.com](https://developer.xero.com)  |
| `XERO_REDIRECT_URI`   | Xero OAuth callback URL               | `http://localhost:3000/api/accounting/xero/callback`   |
| `MYOB_CLIENT_ID`      | MYOB OAuth 2.0 client ID              | From [developer.myob.com](https://developer.myob.com)  |
| `MYOB_CLIENT_SECRET`  | MYOB OAuth 2.0 client secret          | From [developer.myob.com](https://developer.myob.com)  |
| `MYOB_REDIRECT_URI`   | MYOB OAuth callback URL               | `http://localhost:3000/api/accounting/myob/callback`   |

> The Xero and MYOB variables are only required if you want to use accounting integration. The app works without them.

## Available Scripts

| Command                  | Description                                   |
|--------------------------|-----------------------------------------------|
| `npm run dev`            | Start the development server                  |
| `npm run build`          | Create a production build                     |
| `npm start`              | Start the production server                   |
| `npm run lint`           | Run ESLint                                    |
| `npx prisma db push`    | Sync Prisma schema to the database            |
| `npx prisma db seed`    | Seed the database with sample data            |
| `npx prisma studio`     | Open Prisma Studio (database GUI)             |

## Project Structure

```
InvoicePug/
├── app/                        # Next.js App Router
│   ├── (app)/                  # Grouped routes with shared layout
│   │   ├── dashboard/          # Dashboard page
│   │   ├── invoices/           # Invoice CRUD pages + actions
│   │   ├── customers/          # Customer CRUD pages + actions
│   │   ├── vehicles/           # Vehicle actions
│   │   └── settings/           # Workshop settings + accounting
│   └── api/                    # API routes
│       ├── invoices/[id]/pdf/  # PDF download endpoint
│       └── accounting/         # OAuth connect/callback routes
│
├── components/
│   ├── ui/                     # Shared UI primitives (Button, Input, Card, etc.)
│   ├── layout/                 # Sidebar navigation
│   ├── invoices/               # Invoice-specific components
│   ├── customers/              # Customer-specific components
│   ├── vehicles/               # Vehicle-specific components
│   ├── companion/              # Pug companion widget
│   └── accounting/             # Accounting connection UI
│
├── lib/                        # Utilities and business logic
│   ├── prisma.ts               # Singleton Prisma client
│   ├── format.ts               # Currency and date formatting
│   ├── gst.ts                  # GST calculation helpers
│   ├── invoice-number.ts       # Auto-incrementing invoice numbers
│   ├── validators.ts           # Zod validation schemas
│   ├── companion-tips.ts       # Contextual tip definitions
│   └── accounting/             # Accounting adapter pattern
│       ├── adapter.ts          # AccountingAdapter interface
│       ├── xero.ts             # Xero implementation
│       ├── myob.ts             # MYOB implementation
│       └── sync.ts             # Sync orchestration
│
├── types/                      # TypeScript type definitions
├── prisma/
│   ├── schema.prisma           # Database schema
│   └── seed.ts                 # Sample data seeder
└── public/                     # Static assets
```

## Architecture

### Server Components by Default

The app uses React Server Components wherever possible. Only components requiring interactivity (forms, modals, the companion widget) are marked with `"use client"`.

### Money as Integers

All monetary values are stored as integers (cents) to avoid floating-point precision errors. For example, `$85.00` is stored as `8500`. The `lib/format.ts` utility handles display formatting using `Intl.NumberFormat("en-AU")`.

### GST-Inclusive Pricing

Following Australian convention, all prices are entered GST-inclusive. The GST component is calculated as 1/11th of the inclusive price. GST rate is hardcoded at 10% for the MVP but stored in workshop settings for future configurability.

### Accounting Adapter Pattern

Xero and MYOB integrations share a common `AccountingAdapter` interface (`lib/accounting/adapter.ts`). This makes it straightforward to add new accounting providers without modifying existing code.

### Server Actions for Mutations

All data mutations (create, update, delete) use Next.js Server Actions rather than separate API routes. API routes are only used for binary responses (PDF download) and OAuth callbacks.

## API Routes

| Method | Route                                    | Description                      |
|--------|------------------------------------------|----------------------------------|
| GET    | `/api/invoices/[id]/pdf`                 | Download invoice as PDF          |
| GET    | `/api/accounting/xero/connect`           | Initiate Xero OAuth flow         |
| GET    | `/api/accounting/xero/callback`          | Xero OAuth callback              |
| GET    | `/api/accounting/myob/connect`           | Initiate MYOB OAuth flow         |
| GET    | `/api/accounting/myob/callback`          | MYOB OAuth callback              |

## Accounting Integration Setup

### Xero

1. Create an app at [developer.xero.com](https://developer.xero.com)
2. Set the redirect URI to `http://localhost:3000/api/accounting/xero/callback`
3. Copy the Client ID and Client Secret to your `.env` file
4. In the app, go to **Settings** and click **Connect to Xero**

### MYOB

1. Create an app at [developer.myob.com](https://developer.myob.com)
2. Set the redirect URI to `http://localhost:3000/api/accounting/myob/callback`
3. Copy the Client ID and Client Secret to your `.env` file
4. In the app, go to **Settings** and click **Connect to MYOB**

## Deployment

### Vercel (Recommended)

The app is designed to deploy on [Vercel](https://vercel.com) with minimal configuration:

1. Push your repository to GitHub
2. Import the project in Vercel
3. Set the environment variables in the Vercel dashboard
4. Deploy

### Database Considerations

The MVP uses SQLite for zero-config local development. For production deployments, consider migrating to PostgreSQL:

1. Update the `provider` in `prisma/schema.prisma` from `"sqlite"` to `"postgresql"`
2. Update `DATABASE_URL` to a PostgreSQL connection string
3. Run `npx prisma db push` to apply the schema

> SQLite does not support concurrent writes, so PostgreSQL is recommended for multi-user production environments.

## Roadmap

### Workshop-Specific

- [ ] **Canned Jobs / Job Templates** — pre-built templates (e.g., "Logbook Service 100k km", "Brake Pad Replacement") with pre-filled parts and labour line items
- [ ] **Service History Timeline** — full repair history per vehicle, searchable by VIN or registration
- [ ] **Parts Markup Calculator** — auto-apply configurable markup % on cost price, track margins per invoice
- [ ] **Vehicle Service Reminders** — auto-generate reminders based on odometer or time since last service
- [ ] **RWC (Roadworthy Certificate) Checklist** — QLD-specific roadworthy inspection checklist, attachable to invoices

### Customer Experience

- [ ] **Customer Portal** — shareable token-based link for customers to view invoices, download PDFs, and see vehicle service history
- [ ] **SMS/Email Notifications** — "Your vehicle is ready" and "Invoice due in 3 days" alerts via Twilio / Resend
- [ ] **Online Payment Link** — Stripe payment link embedded in invoice PDF and customer portal, auto-mark paid on webhook
- [ ] **Before/After Photos** — attach photos to invoices (worn parts, damage) to build trust and justify work
- [ ] **Estimate to Invoice Conversion** — create quotes, get customer approval, convert to invoice with one click

### Business Intelligence

- [ ] **Revenue Dashboard** — monthly/weekly charts, parts vs labour split, top customers, average invoice value
- [ ] **Mechanic Time Tracking** — assign labour to mechanics, track hours per job, calculate productivity
- [ ] **Parts Inventory** — stock levels, low-stock alerts, auto-deduct when added to an invoice
- [ ] **Profit Margin Reports** — profit per invoice, per job type, per month (requires cost price tracking)

### Workflow

- [ ] **Job Queue / Workshop Board** — Kanban board (Booked In, In Progress, Awaiting Parts, Ready, Collected)
- [ ] **Recurring Services** — auto-generate draft invoices on a schedule for fleet customers
- [ ] **Multi-Location Support** — multiple sites with independent settings, branding, and invoice numbering
- [ ] Authentication and multi-user support

### Pug Companion Upgrades

- [ ] **Pug Insights** — surface business insights like overdue totals and revenue trends
- [ ] **Voice Notes** — speech-to-text for invoice notes (useful with greasy hands)
- [ ] **Pug Achievements** — gamification milestones with celebratory animations
- [ ] Additional companion breeds (selectable characters)
- [ ] AI-powered chat with the pug companion (paid plan)

## Contributing

Contributions are welcome! Please follow the project conventions outlined in [`CLAUDE.md`](CLAUDE.md):

- **Files/folders**: kebab-case (`invoice-form.tsx`)
- **Components**: PascalCase (`InvoiceForm`)
- **Types**: PascalCase, no `I` prefix (`Invoice`)
- **Server Actions**: camelCase verbs (`createInvoice`)
- Prefer Server Components; use `"use client"` only when needed
- Validate with Zod on server actions
- Format currency with `Intl.NumberFormat("en-AU")`
- No default exports except for pages/layouts

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) — React framework
- [Prisma](https://www.prisma.io/) — Database ORM
- [Tailwind CSS](https://tailwindcss.com/) — Utility-first CSS
- [@react-pdf/renderer](https://react-pdf.org/) — PDF generation
- [Lucide](https://lucide.dev/) — Icon library
- [Zod](https://zod.dev/) — Schema validation
- [xero-node](https://github.com/XeroAPI/xero-node) — Xero API client
