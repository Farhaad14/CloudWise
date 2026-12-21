"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Bookmark, CheckCircle2, ExternalLink } from "lucide-react";
import { loadMatchingElasticityDraft, markDraftSaved } from "@/lib/utils";
import {
  generateRecommendation,
  validateWorkloadInput,
} from "@/lib/recommendation";

export default function SaveScenarioCard({ formValues, costResult }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scenarioName, setScenarioName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [savedScenario, setSavedScenario] = useState(null);

  function handleOpenForm() {
    setScenarioName(costResult.workload.workloadName || "");
    setErrorMessage("");
    setSavedScenario(null);
    setIsOpen(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    const trimmedName = scenarioName.trim();
    if (!trimmedName) {
      setErrorMessage("Please enter a name for this scenario.");
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      const advisorValidation = validateWorkloadInput(formValues);
      const recommendation = advisorValidation.valid
        ? generateRecommendation(formValues)
        : null;
      const elasticityResult = loadMatchingElasticityDraft(
        costResult.workload.hourlyTraffic
      );

      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          workload: formValues,
          recommendation,
          cost_estimate: costResult,
          elasticity_result: elasticityResult,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.message || "Failed to save scenario.");
        return;
      }

      markDraftSaved(formValues);
      setSavedScenario(data.scenario);
      setIsOpen(false);
    } catch {
      setErrorMessage("Network error while saving scenario. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Save Scenario to Database
          </h2>
          <p className="mt-1 text-xs text-muted">
            Store this workload, cost breakdown and any available advisor or
            elasticity results in Neon PostgreSQL for sharing and comparison.
          </p>
        </div>

        {!isOpen && (
          <button
            type="button"
            onClick={handleOpenForm}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent/90"
          >
            <Bookmark className="h-4 w-4" />
            <span>Save Scenario</span>
          </button>
        )}
      </div>

      {isOpen && (
        <form onSubmit={handleSave} className="mt-4 space-y-3 border-t border-border pt-4">
          <div>
            <label
              htmlFor="scenario-name-input"
              className="block text-xs font-medium text-foreground"
            >
              Scenario Name
            </label>
            <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="scenario-name-input"
                type="text"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="College ERP Production Plan"
                maxLength={120}
                className="flex-1 rounded-lg border border-border bg-background/70 px-3.5 py-2 text-sm text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent/90 disabled:opacity-60"
                >
                  <span>{isSaving ? "Saving..." : "Confirm Save"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setErrorMessage("");
                  }}
                  className="rounded-lg border border-border bg-background/60 px-3.5 py-2 text-sm font-medium text-muted hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {savedScenario && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Scenario <strong className="text-foreground">{savedScenario.name}</strong>{" "}
              saved successfully.
            </span>
          </div>

          <Link
            href={`/scenario/${savedScenario.id}`}
            className="inline-flex w-fit items-center gap-1.5 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 font-medium text-emerald-100 transition-colors hover:bg-emerald-500/25"
          >
            <span>Open Saved Scenario</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
