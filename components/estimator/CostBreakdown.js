import { AlertCircle, BadgeIndianRupee, TrendingDown } from "lucide-react";
import { cn, formatINR } from "@/lib/utils";

export default function CostBreakdown({
  options,
  selectedOption,
  cheapestOption,
  onSelectOption,
}) {
  const sortedByTotal = [...options].sort(
    (a, b) => a.totalMonthlyCost - b.totalMonthlyCost
  );
  const secondCheapest = sortedByTotal[1];
  const savingsVsNext = secondCheapest
    ? secondCheapest.totalMonthlyCost - cheapestOption.totalMonthlyCost
    : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Breakdown for selected option */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/20 text-accent-light">
              <BadgeIndianRupee className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Cost Breakdown
              </h2>
              <p className="text-xs text-muted">{selectedOption.resourceDetail}</p>
            </div>
          </div>

          <select
            aria-label="Select hosting option for cost breakdown"
            value={selectedOption.id}
            onChange={(e) => onSelectOption(e.target.value)}
            className="rounded-lg border border-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-foreground focus:border-accent-light focus:outline-none"
          >
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/60 px-4 py-2.5">
            <dt className="text-muted">{selectedOption.serviceCostLabel}</dt>
            <dd className="font-medium text-foreground">
              {formatINR(selectedOption.serviceCost, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/60 px-4 py-2.5">
            <dt className="text-muted">Storage</dt>
            <dd className="font-medium text-foreground">
              {formatINR(selectedOption.storageCost, 2)}
            </dd>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated/60 px-4 py-2.5">
            <dt className="text-muted">Data Transfer</dt>
            <dd className="font-medium text-foreground">
              {formatINR(selectedOption.transferCost, 2)}
            </dd>
          </div>
          <div
            className={cn(
              "flex items-center justify-between rounded-lg border px-4 py-3",
              "border-accent-light/35 bg-accent/15"
            )}
          >
            <dt className="font-semibold text-foreground">
              Total Monthly Expense
            </dt>
            <dd className="text-base font-semibold text-accent-light">
              {formatINR(selectedOption.totalMonthlyCost, 2)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Lowest-cost recommendation highlight */}
      <section className="flex flex-col justify-between rounded-xl border border-accent-light/30 bg-surface p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <TrendingDown className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted">
                Lowest-Cost Hosting Option
              </p>
              <h2 className="text-lg font-semibold text-foreground">
                {cheapestOption.label} ({formatINR(cheapestOption.totalMonthlyCost, 2)}/month)
              </h2>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted">
            {cheapestOption.label} has the lowest calculated monthly total at{" "}
            <span className="font-medium text-foreground">
              {formatINR(cheapestOption.totalMonthlyCost, 2)}
            </span>{" "}
            because its service cost of{" "}
            <span className="font-medium text-foreground">
              {formatINR(cheapestOption.serviceCost, 2)}
            </span>{" "}
            ({cheapestOption.resourceDetail}) plus{" "}
            {formatINR(cheapestOption.storageCost, 2)} storage and{" "}
            {formatINR(cheapestOption.transferCost, 2)} transfer is{" "}
            {savingsVsNext > 0
              ? `${formatINR(savingsVsNext, 2)} less per month than ${secondCheapest.label} (${formatINR(secondCheapest.totalMonthlyCost, 2)}).`
              : `equal to the next lowest option (${secondCheapest.label}).`}
          </p>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface-elevated/70 p-3.5 text-xs leading-relaxed text-muted">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
          <span>
            Lowest cost is based strictly on monthly expense. It may differ from
            the architectural service model recommended by the Cloud Advisor
            (for example, when OS control, custom software or campus data
            residency is required).
          </span>
        </div>
      </section>
    </div>
  );
}
