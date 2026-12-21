"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bookmark,
  ExternalLink,
  GitCompare,
  Loader2,
  Trash2,
} from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import ScenarioComparison from "@/components/scenarios/ScenarioComparison";
import NewScenarioButton from "@/components/ui/NewScenarioButton";

function formatDate(isoString) {
  if (!isoString) return "Unknown date";
  try {
    return new Date(isoString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(isoString);
  }
}

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparing, setComparing] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [deletingId, setDeletingId] = useState("");

  async function fetchScenarios() {
    setLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/scenarios", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.message || "Failed to load saved scenarios.");
        setScenarios([]);
        return;
      }
      setScenarios(data.scenarios || []);
    } catch {
      setErrorMessage("Network error while loading saved scenarios.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchScenarios();
  }, []);

  function toggleSelection(id) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        return prev;
      }
      return [...prev, id];
    });
  }

  async function handleDelete(id) {
    setDeletingId(id);
    setErrorMessage("");
    try {
      const response = await fetch(`/api/scenarios/${id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.message || "Failed to delete scenario.");
        return;
      }

      setScenarios((prev) => prev.filter((item) => item.id !== id));
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      if (
        comparisonData &&
        comparisonData.some((item) => item.id === id)
      ) {
        setComparisonData(null);
      }
    } catch {
      setErrorMessage("Network error while deleting scenario.");
    } finally {
      setDeletingId("");
    }
  }

  async function handleCompare() {
    if (selectedIds.length !== 2) {
      return;
    }

    setComparing(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/scenarios/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: selectedIds }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.message || "Failed to compare scenarios.");
        return;
      }
      setComparisonData(data.scenarios);
    } catch {
      setErrorMessage("Network error while comparing scenarios.");
    } finally {
      setComparing(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Bookmark className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Saved Scenarios
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Review saved workloads stored in Neon PostgreSQL, open
                shareable links or compare any two scenarios side by side.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NewScenarioButton
              label="Create New Scenario"
              variant="secondary"
            />

            <span className="rounded-lg border border-border bg-surface-elevated px-3 py-2 text-xs font-medium text-muted">
              {selectedIds.length} / 2 selected
            </span>

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setComparisonData(null);
                }}
                className="rounded-lg border border-border bg-background/60 px-3 py-2 text-xs font-medium text-muted hover:text-foreground"
              >
                Clear
              </button>
            )}

            <button
              type="button"
              disabled={selectedIds.length !== 2 || comparing}
              onClick={handleCompare}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GitCompare className="h-4 w-4" />
              <span>{comparing ? "Comparing..." : "Compare"}</span>
            </button>
          </div>
        </div>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {comparisonData && (
        <ScenarioComparison
          scenarios={comparisonData}
          onClose={() => setComparisonData(null)}
        />
      )}

      {/* Loading / Empty / List */}
      {loading ? (
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-surface p-10 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent-light" />
          <span>Loading saved scenarios...</span>
        </div>
      ) : scenarios.length === 0 ? (
        <section className="rounded-xl border border-border bg-surface p-8 text-center">
          <p className="text-base font-semibold text-foreground">
            No saved scenarios yet
          </p>
          <p className="mt-1.5 text-sm text-muted">
            Run an estimate in the Cost Estimator and click Save Scenario to
            store it here.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href="/advisor"
              className="rounded-lg border border-border-subtle bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground hover:bg-accent/20"
            >
              Open Cloud Advisor
            </Link>
            <Link
              href="/estimator"
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-foreground hover:bg-accent/90"
            >
              Open Cost Estimator
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid gap-4">
          {scenarios.map((scenario) => {
            const isSelected = selectedIds.includes(scenario.id);
            const selectionDisabled = !isSelected && selectedIds.length >= 2;
            const serviceDisplay = scenario.recommended_service_model
              ? `${scenario.recommended_service_model}${
                  scenario.recommended_deployment_model
                    ? ` (${scenario.recommended_deployment_model})`
                    : ""
                }`
              : "Not evaluated";

            return (
              <article
                key={scenario.id}
                className={cn(
                  "rounded-xl border bg-surface p-5 transition-colors",
                  isSelected
                    ? "border-accent-light/50 bg-accent/10"
                    : "border-border hover:border-border-subtle"
                )}
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${scenario.name} for comparison`}
                      checked={isSelected}
                      disabled={selectionDisabled}
                      onChange={() => toggleSelection(scenario.id)}
                      className="mt-1 h-4 w-4 accent-accent-light disabled:cursor-not-allowed"
                    />
                    <div>
                      <h2 className="text-base font-semibold text-foreground">
                        {scenario.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-muted">
                        Saved on {formatDate(scenario.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/scenario/${scenario.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-elevated px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent-light/40 hover:bg-accent/20"
                    >
                      <span>Open Scenario</span>
                      <ExternalLink className="h-3.5 w-3.5 text-accent-light" />
                    </Link>

                    <button
                      type="button"
                      disabled={deletingId === scenario.id}
                      onClick={() => handleDelete(scenario.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>
                        {deletingId === scenario.id ? "Deleting..." : "Delete"}
                      </span>
                    </button>
                  </div>
                </div>

                <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-xs text-muted">Expected Users</dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {scenario.expected_users.toLocaleString("en-IN")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Peak Traffic</dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {scenario.peak_traffic} req/s
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">
                      Recommended Cloud Service
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-foreground">
                      {serviceDisplay}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">
                      Estimated Monthly Cost
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-accent-light">
                      {scenario.estimated_monthly_cost !== null
                        ? `${formatINR(scenario.estimated_monthly_cost, 2)}${
                            scenario.cheapest_option_label
                              ? ` (${scenario.cheapest_option_label})`
                              : ""
                          }`
                        : "N/A"}
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
