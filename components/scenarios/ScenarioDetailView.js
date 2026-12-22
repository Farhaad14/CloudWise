"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Cloud,
  Layers,
  Server,
} from "lucide-react";
import CostComparison from "@/components/estimator/CostComparison";
import CostChart from "@/components/estimator/CostChart";
import CostBreakdown from "@/components/estimator/CostBreakdown";
import SimulatorStats from "@/components/simulator/SimulatorStats";
import TrafficChart from "@/components/simulator/TrafficChart";
import InstanceChart from "@/components/simulator/InstanceChart";
import HourlyTable from "@/components/simulator/HourlyTable";
import ExportPdfButton from "@/components/ui/ExportPdfButton";

function formatTimestamp(isoString) {
  if (!isoString) return "Unknown";
  try {
    return new Date(isoString).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(isoString);
  }
}

export default function ScenarioDetailView({ scenario }) {
  const costEstimate = scenario.cost_estimate;
  const recommendation = scenario.recommendation;
  const elasticityResult = scenario.elasticity_result;
  const workload = scenario.workload || {};

  const [selectedOptionId, setSelectedOptionId] = useState(
    costEstimate?.cheapestOption?.id || ""
  );

  const selectedOption =
    costEstimate?.options?.find((opt) => opt.id === selectedOptionId) ||
    costEstimate?.cheapestOption ||
    null;

  const hourlyTraffic = Array.isArray(workload.hourlyTraffic)
    ? workload.hourlyTraffic.map(Number)
    : [];
  const peakTraffic =
    costEstimate?.workload?.peakTraffic ??
    (hourlyTraffic.length > 0 ? Math.max(...hourlyTraffic) : 0);

  const workloadItems = [
    { label: "Workload Name", value: workload.workloadName || "N/A" },
    {
      label: "Application Type",
      value:
        workload.applicationType === "ready-made"
          ? "Ready-made software"
          : "Custom application",
    },
    {
      label: "Expected Users",
      value:
        workload.expectedUsers !== undefined
          ? Number(workload.expectedUsers).toLocaleString("en-IN")
          : "N/A",
    },
    { label: "Peak Traffic", value: `${peakTraffic} req/s` },
    { label: "Storage Required", value: `${workload.storageGB ?? 0} GB` },
    {
      label: "Monthly Data Transfer",
      value: `${workload.transferOutGB ?? 0} GB`,
    },
    {
      label: "OS-Level Control",
      value: workload.osControl === "yes" ? "Yes" : "No",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Bookmark className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-accent-light">
                Saved Scenario
              </p>
              <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {scenario.name}
              </h1>
              <p className="mt-1 text-xs text-muted">
                Saved on {formatTimestamp(scenario.created_at)} | ID:{" "}
                <span className="font-mono">{scenario.id}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ExportPdfButton
              label="Export PDF"
              getReportData={() => ({
                scenarioName: scenario.name,
                workload,
                recommendation,
                costEstimate,
                elasticityResult,
                generatedAt: new Date().toISOString(),
              })}
            />

            <Link
              href="/scenarios"
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent-light/40 hover:bg-accent/20 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 text-accent-light" />
              <span>Back to Scenarios</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Workload Information */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Server className="h-4 w-4 text-accent-light" />
          <h2 className="text-base font-semibold text-foreground">
            Workload Information
          </h2>
        </div>

        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {workloadItems.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5"
            >
              <dt className="text-xs text-muted">{item.label}</dt>
              <dd className="mt-1 text-sm font-semibold text-foreground">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {hourlyTraffic.length === 24 && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-medium text-muted">
              24-Hour Traffic Profile (Requests per Second)
            </p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12">
              {hourlyTraffic.map((rps, hour) => (
                <div
                  key={hour}
                  className="rounded border border-border bg-background/60 px-2 py-1.5 text-center"
                >
                  <p className="text-[10px] text-muted">
                    {String(hour).padStart(2, "0")}h
                  </p>
                  <p className="text-xs font-semibold text-foreground">{rps}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Cloud Advisor Recommendation */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-foreground">
          Cloud Advisor Recommendation
        </h2>

        {recommendation ? (
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-accent-light/30 bg-surface-elevated/50 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/20 text-accent-light">
                  <Layers className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-muted">Service Model</p>
                  <h3 className="text-lg font-semibold text-foreground">
                    {recommendation.serviceModel}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {recommendation.serviceExplanation}
              </p>
              {Array.isArray(recommendation.serviceFactors) && (
                <ul className="mt-3 space-y-1.5 border-t border-border pt-3">
                  {recommendation.serviceFactors.map((factor) => (
                    <li
                      key={factor}
                      className="flex items-start gap-2 text-xs text-muted"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-light" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-accent-light/30 bg-surface-elevated/50 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/20 text-accent-light">
                  <Cloud className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs text-muted">Deployment Model</p>
                  <h3 className="text-lg font-semibold text-foreground">
                    {recommendation.deploymentModel}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {recommendation.deploymentExplanation}
              </p>
              {Array.isArray(recommendation.deploymentFactors) && (
                <ul className="mt-3 space-y-1.5 border-t border-border pt-3">
                  {recommendation.deploymentFactors.map((factor) => (
                    <li
                      key={factor}
                      className="flex items-start gap-2 text-xs text-muted"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-light" />
                      <span>{factor}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted">
            Cloud Advisor recommendation was not evaluated before saving this
            scenario.
          </p>
        )}
      </section>

      {/* Complete Cost Comparison */}
      {costEstimate && Array.isArray(costEstimate.options) && selectedOption && (
        <div className="space-y-6">
          <CostComparison
            options={costEstimate.options}
            cheapestId={costEstimate.cheapestOption.id}
            selectedId={selectedOption.id}
            onSelectOption={setSelectedOptionId}
          />

          <CostChart
            options={costEstimate.options}
            cheapestId={costEstimate.cheapestOption.id}
          />

          <CostBreakdown
            options={costEstimate.options}
            selectedOption={selectedOption}
            cheapestOption={costEstimate.cheapestOption}
            onSelectOption={setSelectedOptionId}
          />
        </div>
      )}

      {/* Elasticity Simulation Results (if available) */}
      {elasticityResult && Array.isArray(elasticityResult.hourlyResults) && (
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-accent-light" />
              <h2 className="text-base font-semibold text-foreground">
                Elasticity Simulation Results ({elasticityResult.instance?.label})
              </h2>
            </div>
          </section>

          <SimulatorStats result={elasticityResult} />

          <div className="grid gap-6 xl:grid-cols-2">
            <TrafficChart hourlyResults={elasticityResult.hourlyResults} />
            <InstanceChart hourlyResults={elasticityResult.hourlyResults} />
          </div>

          <HourlyTable hourlyResults={elasticityResult.hourlyResults} />
        </div>
      )}
    </div>
  );
}
