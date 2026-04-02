import type { CompanionTip } from "@/types/companion";

interface RouteContent {
  tip: CompanionTip;
  /** Route-specific quick actions shown below the tip */
  quickActions: Array<{ label: string; href: string }>;
}

/** Route-specific content keyed by pathname pattern.
 *  Patterns are tested with String.startsWith — more specific first. */
const ROUTE_CONTENT: Array<{ pattern: string; content: RouteContent }> = [
  {
    pattern: "/invoices/new",
    content: {
      tip: {
        id: "invoices-new",
        message:
          "Select your customer and vehicle, then add parts and labour. I'll calculate GST automatically!",
      },
      quickActions: [{ label: "View Invoices", href: "/invoices" }],
    },
  },
  {
    pattern: "/invoices",
    content: {
      tip: {
        id: "invoices-list",
        message:
          "All your invoices in one place. Draft → Sent → Paid is the usual journey. You can download a PDF at any time.",
        actions: [{ label: "New Invoice", href: "/invoices/new" }],
      },
      quickActions: [
        { label: "New Invoice", href: "/invoices/new" },
        { label: "Dashboard", href: "/dashboard" },
      ],
    },
  },
  {
    pattern: "/customers/new",
    content: {
      tip: {
        id: "customers-new",
        message: "Add a new customer here. You can attach their vehicles on the next screen.",
      },
      quickActions: [{ label: "All Customers", href: "/customers" }],
    },
  },
  {
    pattern: "/customers",
    content: {
      tip: {
        id: "customers-list",
        message:
          "Click any customer to see their vehicles and invoice history. Keep details up to date!",
        actions: [{ label: "New Customer", href: "/customers/new" }],
      },
      quickActions: [
        { label: "New Customer", href: "/customers/new" },
        { label: "New Invoice", href: "/invoices/new" },
      ],
    },
  },
  {
    pattern: "/settings",
    content: {
      tip: {
        id: "settings",
        message:
          "These details appear on every invoice — make sure your ABN and bank details are correct!",
      },
      quickActions: [{ label: "Dashboard", href: "/dashboard" }],
    },
  },
  {
    pattern: "/dashboard",
    content: {
      tip: {
        id: "dashboard",
        message:
          "Welcome to InvoicePug! Here's your workshop at a glance. Outstanding invoices are ones that haven't been paid yet.",
        actions: [{ label: "New Invoice", href: "/invoices/new" }],
      },
      quickActions: [
        { label: "New Invoice", href: "/invoices/new" },
        { label: "View Invoices", href: "/invoices" },
        { label: "Customers", href: "/customers" },
      ],
    },
  },
];

const FALLBACK: RouteContent = {
  tip: {
    id: "fallback",
    message: "Need help? I'm Pugsley — click me anytime for tips and quick navigation!",
  },
  quickActions: [
    { label: "Dashboard", href: "/dashboard" },
    { label: "New Invoice", href: "/invoices/new" },
  ],
};

export function getCompanionContent(pathname: string): RouteContent {
  for (const { pattern, content } of ROUTE_CONTENT) {
    if (pathname === pattern || pathname.startsWith(pattern + "/")) {
      return content;
    }
    // exact match for list routes like /invoices
    if (pathname === pattern) return content;
  }
  // Try prefix match for routes like /invoices/[id]
  for (const { pattern, content } of ROUTE_CONTENT) {
    if (pathname.startsWith(pattern)) return content;
  }
  return FALLBACK;
}
