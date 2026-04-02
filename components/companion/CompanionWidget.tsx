"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useCompanion } from "./CompanionProvider";
import { CompanionAvatar } from "./CompanionAvatar";
import { getCompanionContent } from "@/lib/companion-tips";

export function CompanionWidget() {
  const pathname = usePathname();
  const { state, breed, toggle, close, dismissTip } = useCompanion();

  const { tip, quickActions } = getCompanionContent(pathname);
  const isTipDismissed = state.dismissedTips.includes(tip.id);
  const activeTip = isTipDismissed ? null : tip;

  // Auto-close when navigating
  useEffect(() => {
    close();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Speech bubble */}
      {state.isOpen && (
        <div
          className={[
            "w-72 rounded-2xl bg-white shadow-xl border border-gray-100",
            "p-4 text-sm text-gray-700",
            "animate-in fade-in slide-in-from-bottom-2 duration-200",
          ].join(" ")}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-900 text-xs uppercase tracking-wider">
              {breed.name}
            </span>
            <button
              onClick={close}
              className="text-gray-400 hover:text-gray-600 transition-colors text-lg leading-none"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* Tip message */}
          {activeTip ? (
            <div className="space-y-3">
              <p className="leading-relaxed">{activeTip.message}</p>
              <button
                onClick={() => dismissTip(activeTip.id)}
                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
              >
                Got it, don&apos;t show again
              </button>
            </div>
          ) : (
            <p className="leading-relaxed text-gray-500 italic">
              Woof! Use the quick actions below to navigate.
            </p>
          )}

          {/* Quick actions */}
          {quickActions.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
              {quickActions.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  onClick={close}
                  className={[
                    "rounded-full px-3 py-1 text-xs font-medium",
                    "bg-amber-50 text-amber-700 border border-amber-200",
                    "hover:bg-amber-100 transition-colors",
                  ].join(" ")}
                >
                  {action.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Avatar toggle button */}
      <button onClick={toggle} aria-label="Toggle companion" className="focus:outline-none">
        <CompanionAvatar breed={breed} isOpen={state.isOpen} />
      </button>
    </div>
  );
}
