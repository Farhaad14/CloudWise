import { cn, formatINR } from "@/lib/utils";

export default function CostComparison({
  options,
  cheapestId,
  selectedId,
  onSelectOption,
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Monthly Cost Comparison
          </h2>
          <p className="mt-1 text-xs text-muted">
            Select any hosting row to inspect its detailed expense breakdown
            below.
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="py-3 pr-4 font-medium">Hosting Option</th>
              <th className="px-4 py-3 font-medium">Compute or Service Cost</th>
              <th className="px-4 py-3 font-medium">Storage Cost</th>
              <th className="px-4 py-3 font-medium">Transfer Cost</th>
              <th className="py-3 pl-4 text-right font-medium">
                Total Monthly Cost
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {options.map((option) => {
              const isCheapest = option.id === cheapestId;
              const isSelected = option.id === selectedId;

              return (
                <tr
                  key={option.id}
                  onClick={() => onSelectOption(option.id)}
                  className={cn(
                    "cursor-pointer transition-colors",
                    isSelected
                      ? "bg-accent/15"
                      : "hover:bg-surface-elevated/70"
                  )}
                >
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">
                        {option.label}
                      </span>
                      {isCheapest && (
                        <span className="rounded bg-accent/25 px-2 py-0.5 text-[11px] font-medium text-accent-light ring-1 ring-accent-light/30">
                          Lowest cost
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      {option.resourceDetail}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-foreground">
                    {formatINR(option.serviceCost, 2)}
                  </td>
                  <td className="px-4 py-3.5 text-muted">
                    {formatINR(option.storageCost, 2)}
                  </td>
                  <td className="px-4 py-3.5 text-muted">
                    {formatINR(option.transferCost, 2)}
                  </td>
                  <td className="py-3.5 pl-4 text-right font-semibold text-foreground">
                    {formatINR(option.totalMonthlyCost, 2)}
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
