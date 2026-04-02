# InvoicePug

Invoice generator for Australian (QLD) automotive mechanic workshops.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 4
- **Database**: SQLite via Prisma ORM
- **PDF**: @react-pdf/renderer
- **Validation**: Zod
- **Dates**: date-fns
- **Accounting**: xero-node (Xero), REST API (MYOB)
- **Runtime**: Node.js 20+

## Architecture Decisions

- App Router with Server Components by default; `"use client"` only when interactivity is needed
- Server Actions for all mutations (no separate API routes unless needed for binary responses or OAuth callbacks)
- Prisma with SQLite for zero-config local persistence (easy to swap to Postgres later)
- All monetary values stored as integers (cents) to avoid floating-point errors
- Australian GST hardcoded at 10% for MVP; stored in workshop settings for future configurability
- Prices entered GST-inclusive (Australian convention); GST component is 1/11th of inclusive price
- Pug companion is a client-side component with a pluggable companion system (designed for future breeds + paid chat)
- Accounting integration via adapter pattern — Xero and MYOB behind a common `AccountingAdapter` interface
- OAuth 2.0 tokens stored in DB with auto-refresh; sync invoices/contacts on create + periodic reconciliation

## Conventions

### Naming

- Files/folders: kebab-case (`invoice-form.tsx`)
- React components: PascalCase (`InvoiceForm`)
- Types/interfaces: PascalCase, no `I` prefix (`Invoice`, not `IInvoice`)
- Database columns: snake_case in Prisma schema, camelCase in TypeScript via Prisma mapping
- Server Actions: camelCase verbs (`createInvoice`, `updateCustomer`)

### File Structure Patterns

- Route pages: `app/(group)/route/page.tsx`
- Layouts: `app/(group)/layout.tsx`
- Server Actions: `app/(group)/route/actions.ts`
- Feature components: `components/<feature>/<ComponentName>.tsx`
- Shared UI components: `components/ui/<ComponentName>.tsx`
- Types: `types/<domain>.ts`
- Prisma schema: `prisma/schema.prisma`
- Utilities: `lib/<utility-name>.ts`
- Accounting adapters: `lib/accounting/<provider>.ts`

### Coding Standards

- Prefer Server Components; mark `"use client"` only for interactive elements
- Use Zod for form validation on server actions
- Prefer `<Link>` over `router.push` for navigation
- Always handle loading and error states (`loading.tsx`, `error.tsx`)
- Format currency with `Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" })`
- No default exports except for pages/layouts (Next.js requirement)

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npx prisma db push` — sync schema to SQLite
- `npx prisma studio` — GUI for database
- `npx prisma db seed` — seed sample data
