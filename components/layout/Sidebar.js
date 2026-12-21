"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bookmark,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Compass,
  LayoutDashboard,
  Settings,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const PRIMARY_NAV = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Cloud Advisor", href: "/advisor", icon: Compass },
  { label: "Cost Estimator", href: "/estimator", icon: Calculator },
  { label: "Elasticity Simulator", href: "/simulator", icon: Activity },
  { label: "Saved Scenarios", href: "/scenarios", icon: Bookmark },
];

export const SECONDARY_NAV = [
  { label: "How We Decide", href: "/how-we-decide", icon: BookOpen },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const ALL_NAV_ITEMS = [...PRIMARY_NAV, ...SECONDARY_NAV];

function isRouteActive(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }
  if (href === "/scenarios" && pathname.startsWith("/scenario/")) {
    return true;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({ items, pathname, collapsed, onNavigate }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isRouteActive(pathname, item.href);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                collapsed && "md:justify-center md:px-2",
                active
                  ? "bg-accent/20 font-medium text-foreground ring-1 ring-accent-light/30"
                  : "text-muted hover:bg-white/5 hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active ? "text-accent-light" : "text-muted"
                )}
              />
              <span className={cn("truncate", collapsed && "md:hidden")}>
                {item.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile drawer backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-all duration-200 md:sticky md:top-0 md:z-auto md:h-screen md:shrink-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          collapsed ? "md:w-[72px]" : "md:w-64"
        )}
      >
        {/* Branding header */}
        <div
          className={cn(
            "flex h-16 items-center justify-between border-b border-border px-4",
            collapsed && "md:justify-center md:px-2"
          )}
        >
          <Link
            href="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Cloud className="h-5 w-5" />
            </span>
            <div className={cn("min-w-0", collapsed && "md:hidden")}>
              <p className="truncate text-sm font-semibold leading-none tracking-tight text-foreground">
                CloudWise
              </p>
              <p className="mt-1 truncate text-[11px] text-muted">
                Cloud Cost Intelligence
              </p>
            </div>
          </Link>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-muted hover:bg-white/5 hover:text-foreground md:hidden"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop collapse button */}
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden rounded-md p-1.5 text-muted hover:bg-white/5 hover:text-foreground md:inline-flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav
          className="flex-1 overflow-y-auto px-3 py-4"
          aria-label="Sidebar Navigation"
        >
          <NavList
            items={PRIMARY_NAV}
            pathname={pathname}
            collapsed={collapsed}
            onNavigate={onCloseMobile}
          />

          <div className="my-4 border-t border-border" />

          <NavList
            items={SECONDARY_NAV}
            pathname={pathname}
            collapsed={collapsed}
            onNavigate={onCloseMobile}
          />
        </nav>

        {/* Footer / Expand button when collapsed */}
        <div className="border-t border-border p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="hidden w-full items-center justify-center rounded-lg p-2 text-muted hover:bg-white/5 hover:text-foreground md:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="px-2 py-1 text-xs text-muted">
              <p className="font-medium text-foreground/85">
                ABES Cloud Hackathon
              </p>
              <p className="mt-0.5">2026, Problem 2</p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
