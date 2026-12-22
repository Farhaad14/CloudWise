// Client-side PDF report generator for CloudWise using jsPDF and jspdf-autotable.
// All data is taken dynamically from actual workload, recommendation, cost and elasticity results.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const BRAND_NAVY = [10, 7, 51]; // #0A0733
const BRAND_BLUE = [2, 92, 193]; // #025CC1
const SOFT_BLUE_BG = [232, 244, 253]; // #E8F4FD
const LIGHT_GRAY_BG = [245, 247, 250];
const BORDER_GRAY = [214, 222, 232];
const TEXT_DARK = [26, 32, 44];
const TEXT_MUTED = [90, 102, 120];
const WHITE = [255, 255, 255];

const PAGE_MARGIN = 15;
const HEADER_SAFE_TOP = 18;
const FOOTER_RESERVE = 18;

const DATA_LOCATION_LABELS = {
  "public-ok": "No campus restriction (Public cloud acceptable)",
  "all-on-campus": "All data must remain on campus",
  "sensitive-on-campus": "Only sensitive data must remain on campus",
};

/**
 * Formats a numeric value using Indian grouping.
 * Uses "Rs." prefix so built-in PDF Helvetica never renders a garbled glyph for the Rupee sign.
 */
function formatPdfINR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return "N/A";
  }
  const isNegative = numeric < 0;
  const formatted = Math.abs(numeric).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNegative ? "-" : ""}INR ${formatted}`;
}

function formatNumber(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return "Not specified";
  }
  return numeric.toLocaleString("en-IN");
}

function sanitizeFilename(rawName) {
  const cleaned = String(rawName || "Workload")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return `CloudWise_${cleaned || "Workload"}_Report.pdf`;
}

function formatReportDate(dateInput) {
  const date = dateInput ? new Date(dateInput) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ensureSpace(doc, y, requiredHeight) {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + requiredHeight > pageHeight - FOOTER_RESERVE) {
    doc.addPage();
    return HEADER_SAFE_TOP;
  }
  return y;
}

function drawSectionTitle(doc, y, numberLabel, title) {
  const pageWidth = doc.internal.pageSize.getWidth();
  y = ensureSpace(doc, y, 16);

  doc.setFillColor(...BRAND_BLUE);
  doc.rect(PAGE_MARGIN, y, 3, 6.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12.5);
  doc.setTextColor(...BRAND_NAVY);
  doc.text(`${numberLabel}. ${title}`, PAGE_MARGIN + 6, y + 5.2);

  doc.setDrawColor(...BORDER_GRAY);
  doc.setLineWidth(0.3);
  doc.line(PAGE_MARGIN, y + 8.5, pageWidth - PAGE_MARGIN, y + 8.5);

  return y + 13;
}

function drawWrappedTextBlock(doc, y, heading, text, options = {}) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - PAGE_MARGIN * 2;
  const paddingX = 4.5;
  const paddingY = 4;
  const innerWidth = contentWidth - paddingX * 2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const bodyLines = doc.splitTextToSize(String(text || ""), innerWidth);
  const headingHeight = heading ? 5.5 : 0;
  const boxHeight = paddingY * 2 + headingHeight + bodyLines.length * 4.5;

  y = ensureSpace(doc, y, boxHeight + 3);

  doc.setFillColor(...(options.bgColor || LIGHT_GRAY_BG));
  doc.setDrawColor(...(options.borderColor || BORDER_GRAY));
  doc.setLineWidth(0.3);
  doc.roundedRect(PAGE_MARGIN, y, contentWidth, boxHeight, 2, 2, "FD");

  let cursorY = y + paddingY + 3.5;
  if (heading) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...(options.headingColor || BRAND_NAVY));
    doc.text(heading, PAGE_MARGIN + paddingX, cursorY);
    cursorY += 5.5;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...TEXT_DARK);
  doc.text(bodyLines, PAGE_MARGIN + paddingX, cursorY);

  return y + boxHeight + 4;
}

function addPageFooters(doc, reportTitle) {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(...BORDER_GRAY);
    doc.setLineWidth(0.3);
    doc.line(PAGE_MARGIN, pageHeight - 12, pageWidth - PAGE_MARGIN, pageHeight - 12);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      `CloudWise: Smart Cloud Planning, Simplified. (${reportTitle})`,
      PAGE_MARGIN,
      pageHeight - 7.5
    );
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth - PAGE_MARGIN,
      pageHeight - 7.5,
      { align: "right" }
    );
  }
}

/**
 * Generates and downloads a formatted PDF report for a CloudWise scenario or draft.
 * Gracefully handles missing recommendation, cost estimate or elasticity sections.
 *
 * @param {object} reportData
 * @param {string} [reportData.scenarioName]
 * @param {object} [reportData.workload]
 * @param {object|null} [reportData.recommendation]
 * @param {object|null} [reportData.costEstimate]
 * @param {object|null} [reportData.elasticityResult]
 * @param {string} [reportData.generatedAt]
 * @returns {string} The downloaded filename.
 */
export function generateCloudWisePdfReport(reportData = {}) {
  const {
    scenarioName,
    workload = {},
    recommendation = null,
    costEstimate = null,
    elasticityResult = null,
    generatedAt,
  } = reportData;

  const displayName =
    (typeof scenarioName === "string" && scenarioName.trim()) ||
    (typeof workload.workloadName === "string" && workload.workloadName.trim()) ||
    "Untitled Workload";

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedLabel = formatReportDate(generatedAt);

  // 1. Header Banner
  doc.setFillColor(...BRAND_NAVY);
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setFillColor(...BRAND_BLUE);
  doc.rect(0, 38, pageWidth, 2.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(136, 212, 254); // #88D4FE
  doc.text("CLOUDWISE  |  CLOUD COST INTELLIGENCE", PAGE_MARGIN, 12.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...WHITE);
  doc.text("Cloud Analysis Report", PAGE_MARGIN, 21.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(224, 232, 245);
  doc.text(`Scenario: ${displayName}`, PAGE_MARGIN, 29.5);

  doc.setFontSize(8.5);
  doc.setTextColor(190, 205, 228);
  doc.text(`Generated: ${generatedLabel}`, pageWidth - PAGE_MARGIN, 29.5, {
    align: "right",
  });

  let y = 49;

  // 2. Workload Overview
  y = drawSectionTitle(doc, y, "1", "Workload Overview");

  const hourlyTraffic = Array.isArray(workload.hourlyTraffic)
    ? workload.hourlyTraffic.map(Number).filter((n) => Number.isFinite(n))
    : [];
  const peakTraffic =
    costEstimate?.workload?.peakTraffic ??
    elasticityResult?.peakTraffic ??
    (hourlyTraffic.length > 0 ? Math.max(...hourlyTraffic) : null);

  const appTypeLabel =
    workload.applicationType === "ready-made"
      ? "Ready-made software"
      : workload.applicationType === "custom"
        ? "Custom application"
        : "Not specified";

  const osControlLabel =
    workload.osControl === "yes"
      ? "Yes (OS-level access required)"
      : workload.osControl === "no"
        ? "No (Managed runtime acceptable)"
        : "Not specified";

  const dataLocationLabel =
    DATA_LOCATION_LABELS[workload.dataLocation] || "Not specified";

  const storageVal =
    workload.storageGB !== undefined && workload.storageGB !== ""
      ? `${formatNumber(workload.storageGB)} GB`
      : "Not specified";

  const transferVal =
    workload.transferOutGB !== undefined && workload.transferOutGB !== ""
      ? `${formatNumber(workload.transferOutGB)} GB`
      : "Not specified";

  autoTable(doc, {
    startY: y,
    margin: { left: PAGE_MARGIN, right: PAGE_MARGIN, bottom: FOOTER_RESERVE },
    theme: "grid",
    rowPageBreak: "avoid",
    headStyles: {
      fillColor: BRAND_NAVY,
      textColor: WHITE,
      fontSize: 9,
      fontStyle: "bold",
      cellPadding: 3,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: TEXT_DARK,
      cellPadding: 2.8,
      lineColor: BORDER_GRAY,
      lineWidth: 0.25,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 62, fillColor: LIGHT_GRAY_BG },
      1: { cellWidth: "auto" },
    },
    head: [["Workload Parameter", "Configured Value"]],
    body: [
      ["Workload / Scenario Name", displayName],
      ["Application Type", appTypeLabel],
      ["Expected Users", formatNumber(workload.expectedUsers)],
      [
        "Peak Traffic",
        peakTraffic !== null ? `${formatNumber(peakTraffic)} req/s` : "Not specified",
      ],
      ["Storage Requirement", storageVal],
      ["Monthly Data Transfer Out", transferVal],
      ["OS-Level Control Requirement", osControlLabel],
      ["Data Location Requirement", dataLocationLabel],
    ],
  });

  y = doc.lastAutoTable.finalY + 9;

  // 3. Cloud Recommendation
  y = drawSectionTitle(doc, y, "2", "Cloud Recommendation");

  if (recommendation && (recommendation.serviceModel || recommendation.deploymentModel)) {
    autoTable(doc, {
      startY: y,
      margin: { left: PAGE_MARGIN, right: PAGE_MARGIN, bottom: FOOTER_RESERVE },
      theme: "grid",
      rowPageBreak: "avoid",
      headStyles: {
        fillColor: BRAND_BLUE,
        textColor: WHITE,
        fontSize: 9,
        fontStyle: "bold",
        cellPadding: 3,
      },
      bodyStyles: {
        fontSize: 9.5,
        textColor: TEXT_DARK,
        cellPadding: 3.5,
        lineColor: BORDER_GRAY,
        lineWidth: 0.25,
      },
      head: [["Recommended Service Model", "Recommended Deployment Model"]],
      body: [
        [
          recommendation.serviceModel || "Not evaluated",
          recommendation.deploymentModel || "Not evaluated",
        ],
      ],
    });

    y = doc.lastAutoTable.finalY + 4;

    if (recommendation.serviceExplanation) {
      y = drawWrappedTextBlock(
        doc,
        y,
        `Why ${recommendation.serviceModel || "this service model"}?`,
        recommendation.serviceExplanation,
        { bgColor: SOFT_BLUE_BG, borderColor: [186, 220, 250] }
      );
    }

    if (recommendation.deploymentExplanation) {
      y = drawWrappedTextBlock(
        doc,
        y,
        `Why ${recommendation.deploymentModel || "this deployment model"}?`,
        recommendation.deploymentExplanation,
        { bgColor: LIGHT_GRAY_BG, borderColor: BORDER_GRAY }
      );
    }

    y += 3;
  } else {
    y = drawWrappedTextBlock(
      doc,
      y,
      "Recommendation Unavailable",
      "Cloud Advisor inputs (such as data location or multi-organisation sharing requirements) were not completed for this scenario. Complete the Cloud Advisor form to include service and deployment recommendations."
    );
    y += 3;
  }

  // 4. Cost Comparison
  y = drawSectionTitle(doc, y, "3", "Monthly Cost Comparison");

  const hasCostOptions =
    costEstimate && Array.isArray(costEstimate.options) && costEstimate.options.length > 0;
  const cheapestOption = costEstimate?.cheapestOption || null;

  if (hasCostOptions) {
    const cheapestId = cheapestOption?.id || "";
    const costRows = costEstimate.options.map((opt) => {
      const isLowest = opt.id === cheapestId;
      return [
        `${opt.label}${isLowest ? " (Lowest)" : ""}`,
        opt.resourceDetail || "N/A",
        formatPdfINR(opt.serviceCost),
        formatPdfINR(opt.storageCost),
        formatPdfINR(opt.transferCost),
        formatPdfINR(opt.totalMonthlyCost),
      ];
    });

    y = ensureSpace(doc, y, 42);

    autoTable(doc, {
      startY: y,
      margin: { left: PAGE_MARGIN, right: PAGE_MARGIN, bottom: FOOTER_RESERVE },
      theme: "grid",
      rowPageBreak: "avoid",
      headStyles: {
        fillColor: BRAND_NAVY,
        textColor: WHITE,
        fontSize: 8.5,
        fontStyle: "bold",
        cellPadding: 2.8,
      },
      bodyStyles: {
        fontSize: 8.5,
        textColor: TEXT_DARK,
        cellPadding: 2.8,
        lineColor: BORDER_GRAY,
        lineWidth: 0.25,
      },
      columnStyles: {
        0: { cellWidth: 36, fontStyle: "bold" },
        1: { cellWidth: 38 },
        2: { halign: "right" },
        3: { halign: "right" },
        4: { halign: "right" },
        5: { halign: "right", fontStyle: "bold" },
      },
      head: [
        [
          "Hosting Option",
          "Configuration",
          "Compute / Service",
          "Storage",
          "Transfer",
          "Total Monthly",
        ],
      ],
      body: costRows,
      didParseCell: (hookData) => {
        if (hookData.section === "body") {
          const option = costEstimate.options[hookData.row.index];
          if (option && option.id === cheapestId) {
            hookData.cell.styles.fillColor = SOFT_BLUE_BG;
            hookData.cell.styles.textColor = BRAND_NAVY;
            hookData.cell.styles.fontStyle = "bold";
          }
        }
      },
    });

    y = doc.lastAutoTable.finalY + 4;

    if (cheapestOption) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(
        `Note: All monetary values are shown in Indian Rupees (INR, Rs.) based on the ABES Cloud rate card and 720 billing hours per month. Lowest total monthly option: ${cheapestOption.label} (${formatPdfINR(cheapestOption.totalMonthlyCost)}).`,
        PAGE_MARGIN,
        y,
        { maxWidth: pageWidth - PAGE_MARGIN * 2 }
      );
      y += 10;
    }
  } else {
    y = drawWrappedTextBlock(
      doc,
      y,
      "Cost Comparison Unavailable",
      "Monthly cost estimation data is not available for this report. Run the Cost Estimator to generate hosting cost comparisons."
    );
    y += 3;
  }

  // 5. Elasticity Analysis
  y = drawSectionTitle(doc, y, "4", "Elasticity Analysis (24-Hour Compute-Only)");

  if (elasticityResult && elasticityResult.instance) {
    const moneySaved = Number(elasticityResult.moneySaved);
    const isNegative = moneySaved < 0;
    const savingsLabel = isNegative ? "Additional Cost vs Fixed" : "Money Saved vs Fixed";
    const savingsValue = formatPdfINR(Math.abs(moneySaved));
    const savingsPct = Number.isFinite(Number(elasticityResult.savingsPercentage))
      ? `${Number(elasticityResult.savingsPercentage).toFixed(1)}%`
      : "N/A";
    const elasticWaste = Number.isFinite(Number(elasticityResult.elasticWastePercentage))
      ? `${Number(elasticityResult.elasticWastePercentage).toFixed(1)}%`
      : "N/A";
    const fixedWaste = Number.isFinite(Number(elasticityResult.fixedWastePercentage))
      ? `${Number(elasticityResult.fixedWastePercentage).toFixed(1)}%`
      : "N/A";

    y = ensureSpace(doc, y, 48);

    autoTable(doc, {
      startY: y,
      margin: { left: PAGE_MARGIN, right: PAGE_MARGIN, bottom: FOOTER_RESERVE },
      theme: "grid",
      rowPageBreak: "avoid",
      headStyles: {
        fillColor: BRAND_BLUE,
        textColor: WHITE,
        fontSize: 9,
        fontStyle: "bold",
        cellPadding: 3,
      },
      bodyStyles: {
        fontSize: 9,
        textColor: TEXT_DARK,
        cellPadding: 2.8,
        lineColor: BORDER_GRAY,
        lineWidth: 0.25,
      },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 68, fillColor: LIGHT_GRAY_BG },
        1: { cellWidth: "auto" },
      },
      head: [["Elasticity Metric", "Simulation Result"]],
      body: [
        [
          "Selected Instance Type",
          `${elasticityResult.instance.label} (${elasticityResult.instance.capacity} req/s at ${formatPdfINR(elasticityResult.instance.hourlyPrice)}/hr)`,
        ],
        [
          "Fixed Provisioning Cost (24 hrs)",
          `${formatPdfINR(elasticityResult.fixedCost)} (${elasticityResult.fixedInstances ?? "N/A"} constant instances)`,
        ],
        [
          "Elastic Scaling Cost (24 hrs)",
          formatPdfINR(elasticityResult.elasticCost),
        ],
        [savingsLabel, `${isNegative ? "-" : ""}${savingsValue}`],
        ["Savings Percentage", savingsPct],
        [
          "Over-Provisioning Waste",
          `${elasticWaste} (Elastic) vs ${fixedWaste} (Fixed)`,
        ],
        [
          "SLA Breach Hours",
          `${elasticityResult.totalBreachHours ?? 0} of 24 hours`,
        ],
      ],
    });

    y = doc.lastAutoTable.finalY + 9;
  } else {
    y = drawWrappedTextBlock(
      doc,
      y,
      "Elasticity Analysis Unavailable",
      "No matching 24-hour elasticity simulation result was found for this workload. Open the Elasticity Simulator and run the simulation to include auto-scaling metrics in future exports."
    );
    y += 3;
  }

  // 6. Conclusion
  y = drawSectionTitle(doc, y, "5", "Conclusion");

  const summaryParts = [];
  if (recommendation && recommendation.serviceModel && recommendation.deploymentModel) {
    summaryParts.push(
      `Based on the configured requirements for "${displayName}", CloudWise recommends a ${recommendation.serviceModel} service model deployed on a ${recommendation.deploymentModel}.`
    );
  } else {
    summaryParts.push(
      `This report summarizes the current cloud planning analysis for "${displayName}".`
    );
  }

  if (cheapestOption) {
    summaryParts.push(
      `Among the five evaluated hosting models, ${cheapestOption.label} has the lowest estimated monthly expense at ${formatPdfINR(cheapestOption.totalMonthlyCost)} (including storage and monthly data transfer).`
    );
  }

  if (elasticityResult && elasticityResult.instance) {
    const savedNum = Number(elasticityResult.moneySaved);
    const pctText = Number.isFinite(Number(elasticityResult.savingsPercentage))
      ? `${Number(elasticityResult.savingsPercentage).toFixed(1)}%`
      : "0.0%";
    if (savedNum > 0) {
      summaryParts.push(
        `Using ${elasticityResult.instance.label} instances in the 24-hour elasticity simulation, elastic scaling saved ${formatPdfINR(savedNum)} (${pctText}) in compute-only cost compared to fixed provisioning, with ${elasticityResult.totalBreachHours ?? 0} SLA breach hour(s).`
      );
    } else if (savedNum < 0) {
      summaryParts.push(
        `Using ${elasticityResult.instance.label} instances in the 24-hour elasticity simulation, elastic scaling cost ${formatPdfINR(Math.abs(savedNum))} more than fixed provisioning over 24 hours, with ${elasticityResult.totalBreachHours ?? 0} SLA breach hour(s).`
      );
    } else {
      summaryParts.push(
        `In the 24-hour elasticity simulation, fixed and elastic provisioning produced the same compute-only cost (${formatPdfINR(elasticityResult.fixedCost)}) with ${elasticityResult.totalBreachHours ?? 0} SLA breach hour(s).`
      );
    }
  }

  summaryParts.push(
    "Final architecture decisions should balance lowest monthly cost against operational control, compliance rules, and tolerance for scaling delays."
  );

  drawWrappedTextBlock(doc, y, "Executive Summary", summaryParts.join(" "), {
    bgColor: SOFT_BLUE_BG,
    borderColor: BRAND_BLUE,
    headingColor: BRAND_NAVY,
  });

  // Add footers and page numbers to every page
  addPageFooters(doc, displayName);

  const filename = sanitizeFilename(displayName);
  doc.save(filename);
  return filename;
}
