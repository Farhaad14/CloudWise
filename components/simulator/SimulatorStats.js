import {
  Activity,
  AlertTriangle,
  Gauge,
  IndianRupee,
  Layers,
  PiggyBank,
  Server,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import StatCard from "@/components/ui/StatCard";

export default function SimulatorStats({ result }) {
  const isNegativeSavings = result.moneySaved < 0;
  const savingsLabel = isNegativeSavings ? "Additional Cost" : "Money Saved";
  const savingsDisplay = isNegativeSavings
    ? `-${formatINR(Math.abs(result.moneySaved), 2)}`
    : formatINR(result.moneySaved, 2);

  const cards = [
    {
      label: "Peak Traffic",
      value: `${result.peakTraffic} req/s`,
      subtitle: "Highest hourly load",
      icon: Activity,
    },
    {
      label: "Peak Instances Required",
      value: String(result.peakInstancesRequired),
      subtitle: `${result.instance.label} (${result.fixedInstances} fixed)`,
      icon: Layers,
    },
    {
      label: "Total SLA Breach Hours",
      value: `${result.totalBreachHours} / 24`,
      subtitle:
        result.totalBreachHours === 0
          ? "No capacity breaches"
          : "Hours exceeding active capacity",
      icon: AlertTriangle,
    },
    {
      label: "Fixed Provisioning Cost",
      value: formatINR(result.fixedCost, 2),
      subtitle: "Compute-only (24 hours)",
      icon: Server,
    },
    {
      label: "Elastic Provisioning Cost",
      value: formatINR(result.elasticCost, 2),
      subtitle: "Compute-only (24 hours)",
      icon: IndianRupee,
    },
    {
      label: savingsLabel,
      value: savingsDisplay,
      subtitle: `${result.savingsPercentage.toFixed(1)}% vs fixed provisioning`,
      icon: PiggyBank,
    },
    {
      label: "Over-Provisioning Waste",
      value: `${result.elasticWastePercentage.toFixed(1)}%`,
      subtitle: `Fixed provisioning: ${result.fixedWastePercentage.toFixed(1)}%`,
      icon: Gauge,
    },
  ];

  const comparisonSummary =
    result.moneySaved > 0
      ? `Elastic provisioning saved ${formatINR(result.moneySaved, 2)} (${result.savingsPercentage.toFixed(1)}%) over 24 hours because inactive capacity was scaled down during low-traffic hours instead of keeping ${result.fixedInstances} instance(s) running constantly.`
      : result.moneySaved < 0
      ? `Elastic provisioning cost ${formatINR(Math.abs(result.moneySaved), 2)} more than fixed provisioning over 24 hours.`
      : `Fixed and elastic provisioning cost the same (${formatINR(result.fixedCost, 2)}) because the required instance count remained constant across all 24 hours.`;

  return (
    <div className="space-y-5">
      <section aria-labelledby="simulator-stats-heading">
        <h2
          id="simulator-stats-heading"
          className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted"
        >
          Simulation Summary
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <StatCard
              key={card.label}
              label={card.label}
              value={card.value}
              subtitle={card.subtitle}
              icon={card.icon}
            />
          ))}
        </div>
      </section>

      {/* Compute-Only Cost Comparison Summary */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="text-base font-semibold text-foreground">
            Compute-Only Cost Comparison (24 Hours)
          </h2>
          <span className="w-fit rounded-md border border-border-subtle bg-surface-elevated px-2.5 py-1 text-xs text-muted">
            Storage & transfer excluded (identical under both strategies)
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-border bg-surface-elevated/60 px-4 py-3">
            <p className="text-xs text-muted">Fixed Provisioning Cost</p>
            <p className="mt-1 text-base font-semibold text-foreground">
              {formatINR(result.fixedCost, 2)}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-elevated/60 px-4 py-3">
            <p className="text-xs text-muted">Elastic Provisioning Cost</p>
            <p className="mt-1 text-base font-semibold text-foreground">
              {formatINR(result.elasticCost, 2)}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-elevated/60 px-4 py-3">
            <p className="text-xs text-muted">{savingsLabel}</p>
            <p className="mt-1 text-base font-semibold text-accent-light">
              {savingsDisplay}
            </p>
          </div>

          <div className="rounded-lg border border-border bg-surface-elevated/60 px-4 py-3">
            <p className="text-xs text-muted">Savings Percentage</p>
            <p className="mt-1 text-base font-semibold text-accent-light">
              {result.savingsPercentage.toFixed(1)}%
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          {comparisonSummary}
        </p>
      </section>
    </div>
  );
}
