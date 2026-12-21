"use client";

import { Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import { CONFIG } from "@/lib/config";
import { formatINR } from "@/lib/utils";
import {
  SIMULATOR_INSTANCE_OPTIONS,
  getInstanceConfig,
} from "@/lib/elasticitySimulator";

export default function SimulatorConfig({
  workloadName,
  selectedInstanceType,
  onInstanceTypeChange,
  onRunSimulation,
  onReset,
  onEditWorkload,
  isCustomOverride,
}) {
  const instance =
    getInstanceConfig(selectedInstanceType) || SIMULATOR_INSTANCE_OPTIONS[0];
  const targetPercent = Math.round(CONFIG.targetUtilisation * 100);

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Workload Configuration
          </h2>
          <p className="mt-1 text-xs text-muted">
            {isCustomOverride
              ? "Using temporary simulator workload data. Your saved draft in browser storage is unchanged."
              : "Using workload traffic from your active browser draft. Changing the instance type here does not overwrite your saved workload."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onEditWorkload}
            className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent-light/40 hover:bg-accent/20 sm:text-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-accent-light" />
            <span>Change or Import Workload</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-border-subtle hover:text-foreground sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onRunSimulation}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-accent/90 sm:text-sm"
          >
            <Play className="h-4 w-4" />
            <span>Run Simulation</span>
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <p className="text-xs text-muted">Workload Name</p>
          <p className="mt-1 truncate text-sm font-semibold text-foreground">
            {workloadName}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <label
            htmlFor="simulator-instance-type"
            className="block text-xs text-muted"
          >
            Instance Type
          </label>
          <select
            id="simulator-instance-type"
            value={selectedInstanceType}
            onChange={(e) => onInstanceTypeChange(e.target.value)}
            className="mt-1 w-full rounded border border-border bg-background/80 px-2 py-1 text-sm font-semibold text-foreground focus:border-accent-light focus:outline-none"
          >
            {SIMULATOR_INSTANCE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label} ({opt.category})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <p className="text-xs text-muted">Instance Capacity</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {instance.capacity} req/s
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <p className="text-xs text-muted">Hourly Price</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {formatINR(instance.hourlyPrice, 0)}/hour
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <p className="text-xs text-muted">Target Utilisation</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {targetPercent}%
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-elevated/60 px-3.5 py-2.5">
          <p className="text-xs text-muted">Simulation Window</p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            24 hours
          </p>
        </div>
      </div>
    </section>
  );
}
