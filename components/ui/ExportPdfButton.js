"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { generateCloudWisePdfReport } from "@/lib/pdfReport";

export default function ExportPdfButton({
  getReportData,
  label = "Export PDF",
  variant = "liquid",
  className = "",
}) {
  const [isExporting, setIsExporting] = useState(false);

  function handleExport() {
    if (isExporting || typeof getReportData !== "function") {
      return;
    }

    setIsExporting(true);
    try {
      const reportData = getReportData();
      generateCloudWisePdfReport(reportData);
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 text-sm font-medium transition-colors disabled:opacity-60",
        variant === "liquid"
          ? "liquid-glass-btn rounded-full px-4 py-2 text-foreground"
          : "rounded-lg border border-border-subtle bg-surface-elevated px-3.5 py-2 text-foreground hover:border-accent-light/40 hover:bg-white/10",
        className
      )}
    >
      <Download className="h-4 w-4 text-accent-light" />
      <span>{isExporting ? "Generating..." : label}</span>
    </button>
  );
}
