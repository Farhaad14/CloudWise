"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatINR } from "@/lib/utils";

function formatCompactINR(value) {
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  if (value >= 1000) {
    return `₹${(value / 1000).toFixed(0)}k`;
  }
  return `₹${value}`;
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="mt-1 text-accent-light">
        Total Monthly Cost: {formatINR(payload[0].value, 2)}
      </p>
    </div>
  );
}

export default function CostChart({ options, cheapestId }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const chartData = options.map((option) => ({
    id: option.id,
    name: option.shortLabel,
    totalMonthlyCost: Number(option.totalMonthlyCost.toFixed(2)),
  }));

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">
        Visual Cost Comparison
      </h2>
      <p className="mt-1 text-xs text-muted">
        Total monthly expense in INR across all five hosting options.
      </p>

      <div className="mt-5 h-72 w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 16, left: 8, bottom: 8 }}
            >
              <CartesianGrid
                stroke="rgba(255, 255, 255, 0.08)"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="#A1A7B3"
                tick={{ fill: "#A1A7B3", fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: "rgba(255, 255, 255, 0.14)" }}
              />
              <YAxis
                stroke="#A1A7B3"
                tick={{ fill: "#A1A7B3", fontSize: 12 }}
                tickFormatter={formatCompactINR}
                tickLine={false}
                axisLine={false}
                width={64}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(255, 255, 255, 0.06)" }}
              />
              <Bar dataKey="totalMonthlyCost" radius={[6, 6, 0, 0]} maxBarSize={56}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={
                      entry.id === cheapestId
                        ? "rgba(255, 255, 255, 0.92)"
                        : "rgba(255, 255, 255, 0.32)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-lg border border-border bg-surface-elevated/40" />
        )}
      </div>
    </section>
  );
}
