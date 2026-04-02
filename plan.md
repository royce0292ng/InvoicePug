# InvoicePug — MVP Plan

## Overview

An invoice generator for Australian automotive mechanic workshops. Automates invoice creation with customer/vehicle tracking, parts & labour line items, GST calculation, PDF export, and accounting software sync.

---

## MVP Features (v1)

### Core

- **Workshop Settings**: Business name, ABN, address, phone, email, default hourly rate, bank details (BSB, account, bank name), payment terms (days)
- **Customer Management**: CRUD — name, email, phone, address, notes. List with search.
- **Vehicle Management**: Linked to customers — make, model, year, VIN, registration, odometer, colour. A customer can have multiple vehicles.
- **Invoice CRUD**: Auto-incrementing numbers (INV-0001). Statuses: draft, sent, paid, overdue. Issue date, due date, notes. Linked to one customer + one vehicle.
- **Line Items**: Two types — Parts (description, part number, quantity, unit price) and Labour (description, hours, hourly rate). Each calculates its own subtotal.
- **GST Calculation**: All prices GST-inclusive. Subtotal (ex-GST), GST (1/11th of inclusive), Total displayed on invoices.
- **Dashboard**: Quick stats (total outstanding, total paid this month, invoice count) + recent invoices list.
- **PDF Export**: Professional PDF generated via @react-pdf/renderer, downloadable from invoice view.
- **Responsive Layout**: Sidebar navigation, works on desktop and tablet.

### Accounting Integration (Xero / MYOB)

- Connect workshop's Xero or MYOB account via OAuth 2.0
- Sync invoices to accounting software on creation/update (push)
- Sync contacts (customers) bidirectionally
- Map InvoicePug customers to Xero ContactID / MYOB UID (stored in DB)
- GST-aware sync — handle line-item GST split correctly per platform
- Settings page section for connecting/disconnecting accounting provider
- Sync status indicator on invoices (synced / pending / error)

### Pug Companion Helper

- Friendly pug character floating in the bottom-right corner
- Contextual tips based on current page (e.g., "Click 'New Invoice' to get started!")
- Quick actions: navigation shortcuts (create invoice, view customers, go to dashboard)
- Speech bubble UI with pug avatar — click to expand, dismiss to minimize
- Idle states (sleeping, wagging tail, alert) to give personality
- Companion state stored in localStorage (dismissed tips, preferences)

### Future (Post-MVP)

- Authentication / multi-user
- Email sending (invoices to customers)
- Payment integration
- Inventory tracking
- Recurring invoices
- Multi-workshop / multi-tenant
- Additional dog breeds as selectable companion characters
- AI-powered chat with companion (paid plan)
- Companion achievements/reactions

---

## Folder Structure

```
InvoicePug/
├── CLAUDE.md
├── plan.md
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── postcss.config.mjs
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── dev.db                         (gitignored)
│
├── public/
│   └── logo-placeholder.svg
│
├── app/
│   ├── layout.tsx                     (root layout: sidebar, companion provider)
│   ├── page.tsx                       (redirect to /dashboard)
│   ├── globals.css                    (Tailwind directives)
│   ├── loading.tsx                    (global loading fallback)
│   │
│   ├── (dashboard)/
│   │   └── dashboard/
│   │       └── page.tsx               (stats + recent invoices)
│   │
│   ├── (invoices)/
│   │   └── invoices/
│   │       ├── page.tsx               (invoice list with search/filter)
│   │       ├── new/
│   │       │   └── page.tsx           (create invoice)
│   │       ├── [id]/
│   │       │   ├── page.tsx           (view invoice)
│   │       │   └── edit/
│   │       │       └── page.tsx       (edit invoice)
│   │       └── actions.ts             (createInvoice, updateInvoice, deleteInvoice)
│   │
│   ├── (customers)/
│   │   └── customers/
│   │       ├── page.tsx               (customer list)
│   │       ├── new/
│   │       │   └── page.tsx           (create customer)
│   │       ├── [id]/
│   │       │   ├── page.tsx           (view customer + vehicles + history)
│   │       │   └── edit/
│   │       │       └── page.tsx       (edit customer)
│   │       └── actions.ts
│   │
│   ├── (vehicles)/
│   │   └── vehicles/
│   │       └── actions.ts             (CRUD, used inline on customer pages)
│   │
│   ├── (settings)/
│   │   └── settings/
│   │       ├── page.tsx               (workshop settings + accounting connection)
│   │       └── actions.ts
│   │
│   └── api/
│       ├── invoices/
│       │   └── [id]/
│       │       └── pdf/
│       │           └── route.ts       (GET → PDF blob download)
│       └── accounting/
│           ├── xero/
│           │   ├── connect/route.ts   (initiate OAuth)
│           │   └── callback/route.ts  (OAuth callback)
│           └── myob/
│               ├── connect/route.ts
│               └── callback/route.ts
│
├── components/
│   ├── ui/                            (shared UI primitives)
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Table.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   └── PageHeader.tsx
│   │
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── SidebarLink.tsx
│   │
│   ├── companion/
│   │   ├── CompanionProvider.tsx       (context: companion, visibility, dismissed tips)
│   │   ├── CompanionWidget.tsx         (floating widget: avatar + bubble + actions)
│   │   ├── CompanionAvatar.tsx         (pug image/animation, extensible for breeds)
│   │   ├── CompanionTips.tsx           (contextual tip display)
│   │   └── types.ts                   (Companion, CompanionTip, CompanionState)
│   │
│   ├── invoices/
│   │   ├── InvoiceForm.tsx            (shared create + edit form)
│   │   ├── InvoiceLineItems.tsx       (dynamic parts/labour rows)
│   │   ├── InvoiceTotals.tsx          (subtotal, GST, total)
│   │   ├── InvoiceStatusBadge.tsx
│   │   └── InvoicePdfDocument.tsx     (react-pdf template)
│   │
│   ├── customers/
│   │   ├── CustomerForm.tsx
│   │   └── CustomerList.tsx
│   │
│   ├── vehicles/
│   │   ├── VehicleForm.tsx
│   │   └── VehicleList.tsx
│   │
│   ├── dashboard/
│   │   ├── StatsCards.tsx
│   │   └── RecentInvoices.tsx
│   │
│   └── accounting/
│       ├── AccountingConnect.tsx       (connect/disconnect UI)
│       ├── SyncStatusBadge.tsx
│       └── AccountingSettings.tsx
│
├── lib/
│   ├── prisma.ts                      (singleton PrismaClient)
│   ├── format.ts                      (currency + date formatting)
│   ├── invoice-number.ts              (next sequential INV-XXXX)
│   ├── gst.ts                         (extractGST, subtotalExGST helpers)
│   ├── validators.ts                  (Zod schemas)
│   ├── companion-tips.ts              (tip definitions per route)
│   └── accounting/
│       ├── adapter.ts                 (AccountingAdapter interface)
│       ├── xero.ts                    (Xero implementation via xero-node)
│       ├── myob.ts                    (MYOB implementation via REST)
│       └── sync.ts                    (sync orchestration + error handling)
│
└── types/
    ├── invoice.ts
    ├── customer.ts
    ├── vehicle.ts
    ├── workshop.ts
    └── companion.ts
```

---

## Database Schema (Prisma + SQLite)

### WorkshopSettings (singleton)

| Field            | Type   | Notes                           |
|------------------|--------|---------------------------------|
| id               | String | Default "default"               |
| businessName     | String |                                 |
| abn              | String | Australian Business Number      |
| address          | String |                                 |
| phone            | String |                                 |
| email            | String |                                 |
| defaultHourlyRate| Int    | Cents (e.g., 8500 = $85.00)    |
| bankBsb          | String |                                 |
| bankAccount      | String |                                 |
| bankName         | String |                                 |
| paymentTermsDays | Int    | Default 14                      |

### Customer

| Field          | Type     | Notes                          |
|----------------|----------|--------------------------------|
| id             | String   | cuid                           |
| name           | String   |                                |
| email          | String   |                                |
| phone          | String   |                                |
| address        | String   |                                |
| notes          | String   |                                |
| xeroContactId  | String?  | Xero foreign key               |
| myobUid        | String?  | MYOB foreign key               |
| vehicles       | Vehicle[]|                                |
| invoices       | Invoice[]|                                |

### Vehicle

| Field        | Type     | Notes                            |
|--------------|----------|----------------------------------|
| id           | String   | cuid                             |
| customerId   | String   | FK → Customer (cascade delete)   |
| make         | String   |                                  |
| model        | String   |                                  |
| year         | Int?     |                                  |
| vin          | String   |                                  |
| registration | String   |                                  |
| odometer     | Int?     | km at last service               |
| colour       | String   |                                  |

### Invoice

| Field             | Type         | Notes                              |
|-------------------|--------------|------------------------------------|
| id                | String       | cuid                               |
| invoiceNumber     | String       | Unique, "INV-0001"                 |
| customerId        | String       | FK → Customer                      |
| vehicleId         | String       | FK → Vehicle                       |
| status            | String       | draft / sent / paid / overdue      |
| issueDate         | DateTime     |                                    |
| dueDate           | DateTime     |                                    |
| notes             | String       |                                    |
| odometerAtService | Int?         | Snapshot at time of service        |
| subtotalCents     | Int          | Denormalized for fast queries      |
| gstCents          | Int          |                                    |
| totalCents        | Int          |                                    |
| syncStatus        | String       | none / synced / pending / error    |
| externalId        | String?      | ID in Xero/MYOB                   |
| items             | InvoiceItem[]|                                    |

### InvoiceItem

| Field         | Type   | Notes                                    |
|---------------|--------|------------------------------------------|
| id            | String | cuid                                     |
| invoiceId     | String | FK → Invoice (cascade delete)            |
| type          | String | "part" or "labour"                       |
| description   | String |                                          |
| partNumber    | String | Only for parts                           |
| quantity      | Float  | Hours for labour, count for parts        |
| unitPriceCents| Int    | Cents per unit/hour                      |
| totalCents    | Int    | quantity × unitPriceCents                |
| sortOrder     | Int    |                                          |

### AccountingConnection

| Field        | Type     | Notes                              |
|--------------|----------|------------------------------------|
| id           | String   | cuid                               |
| provider     | String   | "xero" or "myob"                   |
| accessToken  | String   | Encrypted                          |
| refreshToken | String   | Encrypted                          |
| tenantId     | String   | Xero tenant / MYOB company file    |
| tokenExpiry  | DateTime |                                    |
| connected    | Boolean  |                                    |

---

## Implementation Roadmap

### Phase 1: Project Setup

- Initialize Next.js 15 with TypeScript, Tailwind CSS, App Router
- Install deps: prisma, @prisma/client, zod, @react-pdf/renderer, date-fns, xero-node
- Initialize Prisma with SQLite
- Create CLAUDE.md and plan.md
- Set up root layout with basic HTML structure

### Phase 2: Database Schema & Helpers

- Write prisma/schema.prisma with all models
- Create lib/prisma.ts (singleton client)
- Create lib/gst.ts (extractGST, subtotalExGST)
- Create lib/format.ts (formatCurrency, formatDate)
- Create lib/invoice-number.ts (next sequential number)
- Create lib/validators.ts (Zod schemas)
- Create prisma/seed.ts with sample data
- Run prisma db push

### Phase 3: Core UI

- Build Sidebar + SidebarLink components
- Build shared UI components (Button, Input, Card, Table, Badge, PageHeader)
- Build root layout integrating Sidebar
- Build Dashboard page (stats + recent invoices)
- Root page redirect to /dashboard

### Phase 4: Invoice CRUD

- Invoice list page with search/filter by status
- InvoiceForm component (customer selector, vehicle selector, dynamic line items)
- InvoiceLineItems (add/remove part and labour rows, auto-calculate)
- InvoiceTotals (subtotal ex-GST, GST, total)
- Server actions: createInvoice, updateInvoice, deleteInvoice
- Create, view, edit invoice pages
- InvoiceStatusBadge component

### Phase 5: Customer & Vehicle Management

- Customer list, create, view, edit pages
- CustomerForm component
- Vehicle CRUD (VehicleForm as sub-form on customer detail)
- Customer detail page showing vehicles + invoice history
- Workshop settings page + actions

### Phase 6: PDF Generation

- InvoicePdfDocument component (react-pdf template)
- API route handler GET /api/invoices/[id]/pdf
- Download PDF button on invoice view page

### Phase 7: Accounting Integration

- AccountingAdapter interface (lib/accounting/adapter.ts)
- Xero implementation (OAuth flow + invoice/contact sync)
- MYOB implementation (OAuth flow + invoice/contact sync)
- Sync orchestration (lib/accounting/sync.ts)
- AccountingConnect, SyncStatusBadge UI components
- Settings page section for accounting connection
- Sync status display on invoices

### Phase 8: Pug Companion

- CompanionProvider (React context for state)
- CompanionWidget (floating bottom-right widget)
- CompanionAvatar (pug with idle states)
- CompanionTips (contextual tips per route)
- Quick action navigation
- localStorage persistence for dismissed tips
- Pluggable architecture for future breeds

### Phase 9: Polish

- Loading skeletons (loading.tsx per route)
- Error boundaries (error.tsx)
- not-found.tsx pages
- Responsive sidebar (collapsible on mobile)
- Print-friendly invoice view
- Seed script refinement
- README with setup instructions
