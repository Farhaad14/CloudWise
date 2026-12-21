import { Edit3, Info } from "lucide-react";

export default function WorkloadSummary({ workload, onEdit }) {
  const items = [
    { label: "Workload Name", value: workload.workloadName },
    {
      label: "Expected Users",
      value: workload.expectedUsers.toLocaleString("en-IN"),
    },
    { label: "Peak Traffic", value: `${workload.peakTraffic} req/s` },
    { label: "Storage Required", value: `${workload.storageGB} GB` },
    { label: "Monthly Data Transfer", value: `${workload.transferOutGB} GB` },
  ];

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Workload Summary
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
            <Info className="h-3.5 w-3.5 shrink-0 text-accent-light" />
            <span>
              Using temporary browser draft storage (localStorage), not a saved
              scenarios database.
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent-light/40 hover:bg-accent/20"
        >
          <Edit3 className="h-4 w-4 text-accent-light" />
          <span>Edit Workload</span>
        </button>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5"
          >
            <dt className="text-xs text-muted">{item.label}</dt>
            <dd className="mt-1 truncate text-sm font-semibold text-foreground">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
