import { cn, formatINR } from "@/lib/utils";

export default function HourlyTable({ hourlyResults }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Hourly Simulation Breakdown (24 Hours)
          </h2>
          <p className="mt-1 text-xs text-muted">
            Hours highlighted in red indicate an SLA breach where incoming
            traffic exceeded active elastic capacity.
          </p>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
              <th className="py-3 pr-3 font-medium">Hour</th>
              <th className="px-3 py-3 font-medium">Incoming Requests</th>
              <th className="px-3 py-3 font-medium">Required Instances</th>
              <th className="px-3 py-3 font-medium">Active Elastic Instances</th>
              <th className="px-3 py-3 font-medium">Available Capacity</th>
              <th className="px-3 py-3 font-medium">SLA Status</th>
              <th className="py-3 pl-3 text-right font-medium">
                Elastic Compute Cost
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {hourlyResults.map((row) => (
              <tr
                key={row.hour}
                className={cn(
                  "transition-colors",
                  row.isBreach
                    ? "bg-rose-500/10 hover:bg-rose-500/15"
                    : "hover:bg-surface-elevated/60"
                )}
              >
                <td className="py-2.5 pr-3 font-mono text-xs font-medium text-foreground">
                  {row.hourLabel}
                </td>
                <td className="px-3 py-2.5 text-foreground">
                  {row.requestsPerSecond} req/s
                </td>
                <td className="px-3 py-2.5 text-foreground">
                  {row.requiredInstances}
                </td>
                <td className="px-3 py-2.5 text-foreground">
                  {row.activeInstances}
                </td>
                <td className="px-3 py-2.5 text-muted">
                  {row.availableCapacity.toFixed(0)} req/s
                </td>
                <td className="px-3 py-2.5">
                  {row.isBreach ? (
                    <span className="inline-flex rounded bg-rose-500/20 px-2 py-0.5 text-xs font-medium text-rose-300 ring-1 ring-rose-500/35">
                      SLA Breach
                    </span>
                  ) : (
                    <span className="inline-flex rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/25">
                      OK
                    </span>
                  )}
                </td>
                <td className="py-2.5 pl-3 text-right font-medium text-foreground">
                  {formatINR(row.elasticComputeCost, 2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
