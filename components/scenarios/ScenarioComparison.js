import { X } from "lucide-react";
import { cn, formatINR } from "@/lib/utils";

function getOptionCost(scenario, optionId) {
  const options = scenario?.cost_estimate?.options;
  if (!Array.isArray(options)) {
    return "N/A";
  }
  const match = options.find((opt) => opt.id === optionId);
  return match ? formatINR(match.totalMonthlyCost, 2) : "N/A";
}

function getElasticitySavings(scenario) {
  const sim = scenario?.elasticity_result;
  if (!sim || typeof sim.moneySaved !== "number") {
    return "Not simulated";
  }
  const prefix = sim.moneySaved < 0 ? "-" : "";
  return `${prefix}${formatINR(Math.abs(sim.moneySaved), 2)} (${sim.savingsPercentage.toFixed(1)}%)`;
}

export default function ScenarioComparison({ scenarios, onClose }) {
  if (!scenarios || scenarios.length !== 2) {
    return null;
  }

  const [first, second] = scenarios;

  const rows = [
    {
      label: "Workload Name",
      firstValue: first.workload?.workloadName || "N/A",
      secondValue: second.workload?.workloadName || "N/A",
    },
    {
      label: "Expected Users",
      firstValue:
        first.workload?.expectedUsers !== undefined
          ? Number(first.workload.expectedUsers).toLocaleString("en-IN")
          : "N/A",
      secondValue:
        second.workload?.expectedUsers !== undefined
          ? Number(second.workload.expectedUsers).toLocaleString("en-IN")
          : "N/A",
    },
    {
      label: "Peak Traffic",
      firstValue:
        first.cost_estimate?.workload?.peakTraffic !== undefined
          ? `${first.cost_estimate.workload.peakTraffic} req/s`
          : "N/A",
      secondValue:
        second.cost_estimate?.workload?.peakTraffic !== undefined
          ? `${second.cost_estimate.workload.peakTraffic} req/s`
          : "N/A",
    },
    {
      label: "Storage Requirements",
      firstValue:
        first.workload?.storageGB !== undefined
          ? `${first.workload.storageGB} GB`
          : "N/A",
      secondValue:
        second.workload?.storageGB !== undefined
          ? `${second.workload.storageGB} GB`
          : "N/A",
    },
    {
      label: "Data Transfer",
      firstValue:
        first.workload?.transferOutGB !== undefined
          ? `${first.workload.transferOutGB} GB`
          : "N/A",
      secondValue:
        second.workload?.transferOutGB !== undefined
          ? `${second.workload.transferOutGB} GB`
          : "N/A",
    },
    {
      label: "Recommended Service Model",
      firstValue: first.recommendation?.serviceModel || "Not evaluated",
      secondValue: second.recommendation?.serviceModel || "Not evaluated",
    },
    {
      label: "Recommended Deployment Model",
      firstValue: first.recommendation?.deploymentModel || "Not evaluated",
      secondValue: second.recommendation?.deploymentModel || "Not evaluated",
    },
    {
      label: "On-Demand IaaS Cost",
      firstValue: getOptionCost(first, "on-demand-iaas"),
      secondValue: getOptionCost(second, "on-demand-iaas"),
    },
    {
      label: "Reserved IaaS Cost",
      firstValue: getOptionCost(first, "reserved-iaas"),
      secondValue: getOptionCost(second, "reserved-iaas"),
    },
    {
      label: "PaaS Cost",
      firstValue: getOptionCost(first, "paas"),
      secondValue: getOptionCost(second, "paas"),
    },
    {
      label: "SaaS Cost",
      firstValue: getOptionCost(first, "saas"),
      secondValue: getOptionCost(second, "saas"),
    },
    {
      label: "On-Premise Cost",
      firstValue: getOptionCost(first, "on-premise"),
      secondValue: getOptionCost(second, "on-premise"),
    },
    {
      label: "Elasticity Savings",
      firstValue: getElasticitySavings(first),
      secondValue: getElasticitySavings(second),
    },
  ];

  return (
    <section className="rounded-xl border border-accent-light/30 bg-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-light">
            Side by Side Comparison
          </p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">
            {first.name} vs {second.name}
          </h2>
          <p className="mt-1 text-xs text-muted">
            Rows where values differ between the two scenarios are highlighted.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close comparison"
          className="rounded-lg border border-border bg-background/60 p-2 text-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="py-3 pr-4 font-medium">Metric</th>
              <th className="px-4 py-3 font-medium text-foreground">
                {first.name}
              </th>
              <th className="px-4 py-3 font-medium text-foreground">
                {second.name}
              </th>
              <th className="py-3 pl-4 text-right font-medium">Difference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => {
              const differs = row.firstValue !== row.secondValue;
              return (
                <tr
                  key={row.label}
                  className={cn(
                    "transition-colors",
                    differs ? "bg-accent/10" : "hover:bg-surface-elevated/40"
                  )}
                >
                  <td className="py-3 pr-4 font-medium text-muted">
                    {row.label}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {row.firstValue}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {row.secondValue}
                  </td>
                  <td className="py-3 pl-4 text-right">
                    {differs ? (
                      <span className="inline-flex rounded bg-accent/25 px-2 py-0.5 text-[11px] font-medium text-accent-light ring-1 ring-accent-light/30">
                        Different
                      </span>
                    ) : (
                      <span className="text-xs text-muted">Same</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
