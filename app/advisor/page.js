"use client";

import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import {
  DEFAULT_WORKLOAD_DRAFT,
  loadWorkloadDraft,
  saveWorkloadDraft,
} from "@/lib/utils";
import WorkloadForm from "@/components/advisor/WorkloadForm";
import RecommendationResult from "@/components/advisor/RecommendationResult";
import NewScenarioButton from "@/components/ui/NewScenarioButton";

export default function AdvisorPage() {
  const [formValues, setFormValues] = useState(DEFAULT_WORKLOAD_DRAFT);
  const [recommendation, setRecommendation] = useState(null);

  useEffect(() => {
    const savedDraft = loadWorkloadDraft();
    if (savedDraft) {
      setFormValues(savedDraft);
    }
  }, []);

  function handleFormChange(nextValues) {
    setFormValues(nextValues);
    saveWorkloadDraft(nextValues);
  }

  function handleGenerate(result) {
    saveWorkloadDraft(formValues);
    setRecommendation(result);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleEditInputs() {
    setRecommendation(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleResetToNew() {
    setFormValues(DEFAULT_WORKLOAD_DRAFT);
    setRecommendation(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Compass className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Cloud Advisor
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Enter your workload details, traffic expectations and data
                location constraints to determine the best service and
                deployment models.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <NewScenarioButton
              label="Create New Scenario"
              variant="secondary"
              onResetToNew={handleResetToNew}
            />
          </div>
        </div>
      </section>

      {recommendation ? (
        <RecommendationResult
          result={recommendation}
          onEdit={handleEditInputs}
        />
      ) : (
        <WorkloadForm
          values={formValues}
          onChange={handleFormChange}
          onGenerate={handleGenerate}
        />
      )}
    </div>
  );
}
