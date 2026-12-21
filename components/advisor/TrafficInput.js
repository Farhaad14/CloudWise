"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TRAFFIC_PATTERN_OPTIONS,
  TRAFFIC_TEMPLATES,
} from "@/lib/trafficTemplates";

function formatHourLabel(hour) {
  return String(hour).padStart(2, "0");
}

function parseCommaSeparatedTraffic(rawText) {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { values: null, notice: "", isError: false };
  }

  const tokens = trimmed
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");

  if (tokens.length === 0) {
    return { values: null, notice: "", isError: false };
  }

  const parsed = [];
  for (let i = 0; i < Math.min(24, tokens.length); i += 1) {
    const num = Number(tokens[i]);
    if (!Number.isFinite(num) || num < 0) {
      return {
        values: null,
        notice: `Invalid value "${tokens[i]}" at position ${i + 1}. Enter non-negative numbers separated by commas.`,
        isError: true,
      };
    }
    parsed.push(String(num));
  }

  while (parsed.length < 24) {
    parsed.push("");
  }

  if (tokens.length < 24) {
    return {
      values: parsed,
      notice: `Filled ${tokens.length} of 24 hours. Enter all 24 comma-separated values for Hour 00 to Hour 23.`,
      isError: false,
    };
  }

  if (tokens.length > 24) {
    return {
      values: parsed,
      notice: `Found ${tokens.length} values. Applied the first 24 values for Hour 00 to Hour 23.`,
      isError: false,
    };
  }

  return {
    values: parsed,
    notice: "Applied 24 hourly values for Hour 00 to Hour 23.",
    isError: false,
  };
}

export default function TrafficInput({
  trafficPattern,
  hourlyTraffic,
  onPatternChange,
  onHourChange,
  onBulkChange,
  error,
}) {
  const [bulkText, setBulkText] = useState("");
  const [bulkStatus, setBulkStatus] = useState({ notice: "", isError: false });

  const activeTemplate = TRAFFIC_TEMPLATES[trafficPattern];
  const isCustom = trafficPattern === "custom";

  function handlePatternSelect(patternId) {
    setBulkText("");
    setBulkStatus({ notice: "", isError: false });
    onPatternChange(patternId);
  }

  function handleBulkInputChange(event) {
    const nextText = event.target.value;
    setBulkText(nextText);

    const result = parseCommaSeparatedTraffic(nextText);
    setBulkStatus({ notice: result.notice, isError: result.isError });

    if (result.values && onBulkChange) {
      onBulkChange(result.values);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground">
          Traffic Pattern
        </label>
        <p className="mt-1 text-xs text-muted">
          Choose a preset pattern to auto-fill 24 hourly values (requests per
          second), or select Custom Traffic to enter your own values.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {TRAFFIC_PATTERN_OPTIONS.map((option) => {
            const selected = trafficPattern === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handlePatternSelect(option.id)}
                aria-pressed={selected}
                className={cn(
                  "flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors",
                  selected
                    ? "border-accent-light/50 bg-accent/20 font-medium text-foreground"
                    : "border-border bg-surface-elevated/60 text-muted hover:border-border-subtle hover:text-foreground"
                )}
              >
                <span>{option.label}</span>
                <Activity
                  className={cn(
                    "h-4 w-4 shrink-0",
                    selected ? "text-accent-light" : "text-muted"
                  )}
                />
              </button>
            );
          })}
        </div>

        {activeTemplate && (
          <p className="mt-2.5 text-xs text-accent-light/90">
            {activeTemplate.description}
          </p>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-muted">
            Hourly Requests per Second (Hour 00 to Hour 23)
          </span>
          {trafficPattern && !isCustom && (
            <span className="text-xs text-muted">
              Auto-populated from template
            </span>
          )}
        </div>

        {!trafficPattern ? (
          <div className="rounded-lg border border-border bg-background/50 px-4 py-4 text-xs text-muted">
            Select College ERP, Food Delivery or Custom Traffic above to
            populate or enter 24 hourly traffic values.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {hourlyTraffic.map((value, hour) => {
              const hourLabel = formatHourLabel(hour);
              return (
                <div
                  key={hourLabel}
                  className="rounded-lg border border-border bg-background/60 p-2"
                >
                  <label
                    htmlFor={`traffic-hour-${hourLabel}`}
                    className="block text-[11px] font-medium text-muted"
                  >
                    Hr {hourLabel}
                  </label>

                  {isCustom ? (
                    <input
                      id={`traffic-hour-${hourLabel}`}
                      type="number"
                      min="0"
                      step="any"
                      value={value}
                      onChange={(e) => onHourChange(hour, e.target.value)}
                      placeholder="0"
                      className="mt-1 w-full rounded border border-border bg-surface px-2 py-1 text-xs text-foreground placeholder:text-muted/50 focus:border-accent-light focus:outline-none"
                    />
                  ) : (
                    <p
                      id={`traffic-hour-${hourLabel}`}
                      className="mt-1 text-sm font-semibold text-foreground"
                    >
                      {value}{" "}
                      <span className="text-[10px] font-normal text-muted">
                        rps
                      </span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {isCustom && (
          <div className="mt-4 rounded-lg border border-border bg-surface-elevated/40 p-3.5">
            <label
              htmlFor="bulk-traffic-paste"
              className="block text-xs font-medium text-foreground"
            >
              Paste Comma-Separated Hourly Values (Optional)
            </label>
            <p className="mt-0.5 text-xs text-muted">
              Paste 24 comma-separated numbers (for Hour 00, Hour 01, up to Hour
              23) to fill all hourly inputs automatically.
            </p>
            <textarea
              id="bulk-traffic-paste"
              rows={3}
              value={bulkText}
              onChange={handleBulkInputChange}
              placeholder="5, 4, 3, 3, 4, 8, 15, 30, 45, 60, 75, 80, 70, 65, 55, 60, 75, 90, 85, 50, 30, 20, 12, 8"
              className="mt-2 w-full rounded-lg border border-border bg-background/70 px-3 py-2 font-mono text-xs text-foreground placeholder:text-muted/50 focus:border-accent-light focus:outline-none"
            />
            {bulkStatus.notice && (
              <p
                className={cn(
                  "mt-1.5 text-xs",
                  bulkStatus.isError ? "text-rose-400" : "text-accent-light"
                )}
              >
                {bulkStatus.notice}
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="mt-2 text-xs text-rose-400" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
