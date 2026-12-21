import Link from "next/link";
import { Calculator, CheckCircle2, Cloud, Edit3, Layers } from "lucide-react";

export default function RecommendationResult({ result, onEdit }) {
  const {
    serviceModel,
    deploymentModel,
    serviceExplanation,
    deploymentExplanation,
    serviceFactors,
    deploymentFactors,
    workloadSummary,
  } = result;

  const summaryItems = [
    { label: "Workload Name", value: workloadSummary.workloadName },
    { label: "Application Type", value: workloadSummary.applicationTypeLabel },
    {
      label: "Expected Users",
      value: workloadSummary.expectedUsers.toLocaleString("en-IN"),
    },
    { label: "Traffic Pattern", value: workloadSummary.trafficPatternLabel },
    { label: "Peak Traffic", value: `${workloadSummary.peakTraffic} rps` },
    { label: "Average Traffic", value: `${workloadSummary.averageTraffic} rps` },
    { label: "Storage Required", value: `${workloadSummary.storageGB} GB` },
    {
      label: "Monthly Transfer Out",
      value: `${workloadSummary.transferOutGB} GB`,
    },
    { label: "OS-Level Control", value: workloadSummary.osControlLabel },
    { label: "Shared Multi-Organisation", value: workloadSummary.sharedMultiOrgLabel },
    { label: "Data Storage Policy", value: workloadSummary.dataLocationLabel },
  ];

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-light">
            Recommendation Result
          </p>
          <h2 className="mt-1 text-xl font-semibold text-foreground">
            {workloadSummary.workloadName}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent-light/40 hover:bg-accent/20"
          >
            <Edit3 className="h-4 w-4 text-accent-light" />
            <span>Edit Workload Inputs</span>
          </button>

          <Link
            href="/estimator"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent/90"
          >
            <Calculator className="h-4 w-4" />
            <span>Estimate Monthly Costs</span>
          </Link>
        </div>
      </div>

      {/* Primary recommendations */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-accent-light/30 bg-surface p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted">
                Recommended Service Model
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                {serviceModel}
              </h3>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            {serviceExplanation}
          </p>
        </section>

        <section className="rounded-xl border border-accent-light/30 bg-surface p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Cloud className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted">
                Recommended Deployment Model
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                {deploymentModel}
              </h3>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            {deploymentExplanation}
          </p>
        </section>
      </div>

      {/* Decision factors */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <h3 className="text-base font-semibold text-foreground">
          Decision Factors Summary
        </h3>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-light">
              Service Model Factors ({serviceModel})
            </p>
            <ul className="mt-3 space-y-2.5">
              {serviceFactors.map((factor) => (
                <li
                  key={factor}
                  className="flex items-start gap-2.5 text-sm text-muted"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent-light">
              Deployment Model Factors ({deploymentModel})
            </p>
            <ul className="mt-3 space-y-2.5">
              {deploymentFactors.map((factor) => (
                <li
                  key={factor}
                  className="flex items-start gap-2.5 text-sm text-muted"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Important workload details */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <h3 className="text-base font-semibold text-foreground">
          Workload Details
        </h3>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5"
            >
              <dt className="text-xs text-muted">{item.label}</dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
