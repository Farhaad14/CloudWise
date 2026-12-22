"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/layout/Header";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header />

      {isLanding ? (
        <main className="flex-1">{children}</main>
      ) : (
        <main className="flex-1 px-4 pt-24 pb-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      )}
    </div>
  );
}
