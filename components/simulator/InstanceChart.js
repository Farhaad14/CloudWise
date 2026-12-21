"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">Hour {label}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <p key={entry.dataKey} style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function InstanceChart({ hourlyResults }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const data = hourlyResults.map((row) => ({
    hour: String(row.hour).padStart(2, "0"),
    fixedInstances: row.fixedInstances,
    activeInstances: row.activeInstances,
    requiredInstances: row.requiredInstances,
  }));

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">
        Fixed vs Elastic Instance Count
      </h2>
      <p className="mt-1 text-xs text-muted">
        Compares constant peak-sized fixed provisioning against 1-hour delayed
        elastic scaling and actual hourly demand.
      </p>

      <div className="mt-5 h-80 w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 12, left: 4, bottom: 8 }}
            >
              <CartesianGrid
                stroke="rgba(255, 255, 255, 0.08)"
                vertical={false}
              />
              <XAxis
                dataKey="hour"
                stroke="#A6A9C5"
                tick={{ fill: "#A6A9C5", fontSize: 11 }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                stroke="#A6A9C5"
                tick={{ fill: "#A6A9C5", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={38}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Line
                type="stepAfter"
                dataKey="fixedInstances"
                name="Fixed Instances"
                stroke="#94A3B8"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="stepAfter"
                dataKey="activeInstances"
                name="Elastic Active Instances"
                stroke="#88D4FE"
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="stepAfter"
                dataKey="requiredInstances"
                name="Required Instances"
                stroke="#38BDF8"
                strokeDasharray="4 4"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-lg border border-border bg-surface-elevated/40" />
        )}
      </div>
    </section>
  );
}
