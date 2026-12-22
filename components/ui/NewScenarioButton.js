"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertCircle, Bookmark, Plus, Trash2, X } from "lucide-react";
import {
  clearWorkloadDraft,
  cn,
  isDraftUnsaved,
  loadMatchingElasticityDraft,
  loadWorkloadDraft,
} from "@/lib/utils";
import {
  calculateMonthlyCosts,
  validateCostInput,
} from "@/lib/costCalculator";
import {
  generateRecommendation,
  validateWorkloadInput,
} from "@/lib/recommendation";

export default function NewScenarioButton({
  label = "Create New Scenario",
  variant = "primary",
  onResetToNew,
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [showPrompt, setShowPrompt] = useState(false);
  const [previousDraft, setPreviousDraft] = useState(null);
  const [scenarioName, setScenarioName] = useState("");
  const [canSaveDraft, setCanSaveDraft] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function startFreshScenario() {
    clearWorkloadDraft();
    setShowPrompt(false);
    setPreviousDraft(null);
    setErrorMessage("");

    if (onResetToNew) {
      onResetToNew();
    }

    if (pathname !== "/advisor") {
      router.push("/advisor");
    }
  }

  function handleClick() {
    const draft = loadWorkloadDraft();
    if (draft && isDraftUnsaved(draft)) {
      const costValidation = validateCostInput(draft);
      setPreviousDraft(draft);
      setCanSaveDraft(costValidation.valid);
      setScenarioName(
        typeof draft.workloadName === "string" && draft.workloadName.trim()
          ? draft.workloadName.trim()
          : ""
      );
      setErrorMessage("");
      setShowPrompt(true);
      return;
    }

    startFreshScenario();
  }

  async function handleSaveAndStartNew(event) {
    event.preventDefault();
    if (!previousDraft || !canSaveDraft) {
      return;
    }

    const trimmedName = scenarioName.trim();
    if (!trimmedName) {
      setErrorMessage("Please enter a scenario name before saving.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const costEstimate = calculateMonthlyCosts(previousDraft);
      const advisorValidation = validateWorkloadInput(previousDraft);
      const recommendation = advisorValidation.valid
        ? generateRecommendation(previousDraft)
        : null;
      const elasticityResult = loadMatchingElasticityDraft(
        costEstimate.workload.hourlyTraffic
      );

      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          workload: previousDraft,
          recommendation,
          cost_estimate: costEstimate,
          elasticity_result: elasticityResult,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.message || "Failed to save previous scenario.");
        return;
      }

      startFreshScenario();
    } catch {
      setErrorMessage("Network error while saving previous scenario.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center gap-2 text-sm font-medium transition-colors",
          variant === "liquid"
            ? "liquid-glass-cta rounded-full px-5 py-2.5 text-foreground"
            : variant === "primary"
              ? "rounded-lg bg-accent px-4 py-2.5 text-foreground shadow-sm hover:bg-accent/90"
              : "rounded-lg border border-border-subtle bg-surface-elevated px-3.5 py-2 text-foreground hover:border-accent-light/40 hover:bg-accent/20"
        )}
      >
        <Plus className="h-4 w-4" />
        <span>{label}</span>
      </button>

      {showPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-scenario-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/20 text-accent-light">
                  <Bookmark className="h-4 w-4" />
                </span>
                <div>
                  <h2
                    id="unsaved-scenario-title"
                    className="text-base font-semibold text-foreground"
                  >
                    Save Previous Scenario?
                  </h2>
                  <p className="text-xs text-muted">
                    Starting a new scenario clears your current draft.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPrompt(false)}
                aria-label="Close dialog"
                className="rounded-md p-1 text-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {canSaveDraft ? (
              <form onSubmit={handleSaveAndStartNew} className="mt-4 space-y-4">
                <p className="text-xs leading-relaxed text-muted">
                  Your previous workload{" "}
                  <strong className="text-foreground">
                    {previousDraft.workloadName || "draft"}
                  </strong>{" "}
                  has not been saved yet. Enter a name to save it to Neon
                  PostgreSQL before opening a blank scenario.
                </p>

                <div>
                  <label
                    htmlFor="modal-scenario-name"
                    className="block text-xs font-medium text-foreground"
                  >
                    Scenario Name
                  </label>
                  <input
                    id="modal-scenario-name"
                    type="text"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                    placeholder="College ERP Production Plan"
                    maxLength={120}
                    className="mt-1.5 w-full rounded-lg border border-border bg-background/70 px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={startFreshScenario}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Discard & Start New</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-foreground hover:bg-accent/90 disabled:opacity-60"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>
                      {isSaving ? "Saving..." : "Save & Start New"}
                    </span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-xs leading-relaxed text-muted">
                  Your previous draft has incomplete fields, so a complete cost
                  estimate cannot be saved yet. You can discard it to open a
                  fresh blank scenario or cancel to finish filling it out.
                </p>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowPrompt(false)}
                    className="rounded-lg border border-border bg-background/60 px-3.5 py-2 text-xs font-medium text-muted hover:text-foreground"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={startFreshScenario}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-medium text-foreground hover:bg-accent/90"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Discard & Start New</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
