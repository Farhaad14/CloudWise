"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Advisor", href: "/advisor" },
  { label: "Estimator", href: "/estimator" },
  { label: "Simulator", href: "/simulator" },
  { label: "Saved Scenarios", href: "/scenarios" },
  { label: "How We Decide", href: "/how-we-decide" },
  { label: "Settings", href: "/settings" },
];

function isRouteActive(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }
  if (href === "/scenarios" && pathname.startsWith("/scenario/")) {
    return true;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getActiveLabel(pathname) {
  const match = NAV_LINKS.find((item) => isRouteActive(pathname, item.href));
  return match ? match.label : "Menu";
}

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    setIsVisible(true);
    lastScrollYRef.current = window.scrollY;
  }, [pathname]);

  useEffect(() => {
    function handleScroll() {
      const currentScrollY = Math.max(0, window.scrollY);
      const lastScrollY = lastScrollYRef.current;

      if (currentScrollY <= 20) {
        setIsVisible(true);
      } else if (currentScrollY > lastScrollY + 4 && !mobileMenuOpen) {
        setIsVisible(false);
      } else if (currentScrollY < lastScrollY - 2) {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mobileMenuOpen]);

  return (
    <header
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-40 flex flex-col items-center bg-transparent px-4 pt-5 transition-transform duration-300 ease-out sm:px-6",
        isVisible || mobileMenuOpen ? "translate-y-0" : "-translate-y-full"
      )}
    >
      {/* Desktop single floating liquid glass capsule (no logo) */}
      <nav
        aria-label="Primary Navigation"
        className="liquid-glass-bar pointer-events-auto hidden h-14 items-center gap-1 rounded-full px-3 lg:flex"
      >
        <div className="flex items-center gap-1 px-1">
          {NAV_LINKS.map((item) => {
            const active = isRouteActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200",
                  active
                    ? "liquid-glass-pill-active text-white"
                    : "border border-transparent text-white/80 hover:bg-white/10 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <span
          aria-hidden="true"
          className="mx-2 h-6 w-px shrink-0 bg-white/25"
        />

        <Link
          href="/advisor"
          className="liquid-glass-cta inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap text-white"
        >
          <span>Get Started</span>
          <ChevronRight className="h-3.5 w-3.5 text-white/90" />
        </Link>
      </nav>

      {/* Mobile compact floating liquid glass capsule (no logo) */}
      <div className="liquid-glass-bar pointer-events-auto flex h-12 w-full max-w-md items-center justify-between rounded-full px-4 lg:hidden">
        <span className="text-sm font-medium text-white">
          {getActiveLabel(pathname)}
        </span>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={
            mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={mobileMenuOpen}
          className="liquid-glass-pill-active inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-white"
        >
          {mobileMenuOpen ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <Menu className="h-3.5 w-3.5" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile floating liquid glass menu */}
      {mobileMenuOpen && (
        <div className="liquid-glass-bar pointer-events-auto mt-2.5 w-full max-w-md rounded-3xl p-3 lg:hidden">
          <nav aria-label="Mobile Navigation" className="grid gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = isRouteActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                    active
                      ? "liquid-glass-pill-active text-white"
                      : "border border-transparent text-white/80 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="my-1 h-px w-full bg-white/15" />

            <Link
              href="/advisor"
              onClick={() => setMobileMenuOpen(false)}
              className="liquid-glass-cta inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-white"
            >
              <span>Get Started</span>
              <ChevronRight className="h-3.5 w-3.5 text-white/90" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
