"use client";

import { usePathname } from "next/navigation";
import { Menu, User } from "lucide-react";
import { ALL_NAV_ITEMS } from "@/components/layout/Sidebar";

function getCurrentPageTitle(pathname) {
  if (pathname.startsWith("/scenario/")) {
    return "Saved Scenario";
  }
  const match = ALL_NAV_ITEMS.find((item) =>
    item.href === "/"
      ? pathname === "/"
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  return match ? match.label : "Overview";
}

export default function Header({ onOpenMobile }) {
  const pathname = usePathname();
  const pageTitle = getCurrentPageTitle(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="inline-flex rounded-lg border border-border bg-surface p-2 text-muted hover:text-foreground md:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <span>CloudWise</span>
            <span>/</span>
            <span className="font-medium text-accent-light">{pageTitle}</span>
          </div>
          <h2 className="text-sm font-semibold text-foreground sm:text-base">
            {pageTitle}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <p className="hidden text-xs text-muted sm:block">
          Welcome back, plan your cloud infrastructure
        </p>

        <div
          aria-label="User profile placeholder"
          className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 py-1.5"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/20 text-accent-light">
            <User className="h-4 w-4" />
          </span>
          <span className="hidden text-xs font-medium text-foreground sm:inline">
            Workspace
          </span>
        </div>
      </div>
    </header>
  );
}
