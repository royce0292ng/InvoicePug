"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, FileText, Users, Settings, Menu, X } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  workshopName: string;
}

function NavContent({
  workshopName,
  onNavigate,
}: {
  workshopName: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-slate-900 flex flex-col h-full shrink-0">
      {/* Brand */}
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl leading-none">🐾</span>
          <span className="text-white font-bold text-lg tracking-tight">InvoicePug</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "bg-amber-500 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={18} strokeWidth={active ? 2.5 : 2} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 uppercase tracking-wider font-medium mb-0.5">
          Workshop
        </p>
        <p className="text-sm text-slate-300 truncate font-medium">{workshopName}</p>
      </div>
    </aside>
  );
}

export function Sidebar({ workshopName }: SidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop sidebar — always visible on lg+ */}
      <div className="hidden lg:flex h-full">
        <NavContent workshopName={workshopName} />
      </div>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-slate-900 border-b border-slate-700 flex items-center gap-3 px-4">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="text-slate-400 hover:text-white transition-colors"
        >
          <Menu size={22} />
        </button>
        <span className="text-2xl leading-none">🐾</span>
        <span className="text-white font-bold text-base tracking-tight">InvoicePug</span>
      </div>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          {/* Drawer */}
          <div className="lg:hidden fixed left-0 top-0 bottom-0 z-50 h-full">
            <div className="relative h-full">
              <NavContent
                workshopName={workshopName}
                onNavigate={() => setMobileOpen(false)}
              />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="absolute top-3.5 right-3 text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
