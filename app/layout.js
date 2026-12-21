import { Suspense } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import "./globals.css";

export const metadata = {
  title: "CloudWise: Cloud Cost Intelligence",
  description:
    "Understand your cloud requirements, estimate infrastructure costs and explore smarter scaling decisions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-background text-foreground">
        <Suspense fallback={<div className="min-h-screen bg-background" />}>
          <DashboardLayout>{children}</DashboardLayout>
        </Suspense>
      </body>
    </html>
  );
}
