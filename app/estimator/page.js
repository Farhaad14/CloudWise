"use client";

import { useEffect, useState } from "react";
import { Calculator, Info } from "lucide-react";
import {
  DEFAULT_WORKLOAD_DRAFT,
  loadMatchingElasticityDraft,
  loadWorkloadDraft,
  saveWorkloadDraft,
} from "@/lib/utils";
import {
  calculateMonthlyCosts,
  validateCostInput,
} from "@/lib/costCalculator";
import {
  generateRecommendation,
  validateWorkloadInput,
} from "@/lib/recommendation";
import WorkloadForm from "@/components/advisor/WorkloadForm";
import WorkloadSummary from "@/components/estimator/WorkloadSummary";
import CostComparison from "@/components/estimator/CostComparison";
import CostChart from "@/components/estimator/CostChart";
import CostBreakdown from "@/components/estimator/CostBreakdown";
import CalculationInfo from "@/components/estimator/CalculationInfo";
import SaveScenarioCard from "@/components/estimator/SaveScenarioCard";
import NewScenarioButton from "@/components/ui/NewScenarioButton";
import ExportPdfButton from "@/components/ui/ExportPdfButton";

export default function EstimatorPage() {
  const [formValues, setFormValues] = useState(DEFAULT_WORKLOAD_DRAFT);
  const [costResult, setCostResult] = useState(null);
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedDraft = loadWorkloadDraft();
    if (savedDraft) {
      setFormValues(savedDraft);
      const validation = validateCostInput(savedDraft);
      if (validation.valid) {
        const calculated = calculateMonthlyCosts(savedDraft);
        setCostResult(calculated);
        setSelectedOptionId(calculated.cheapestOption.id);
        setIsEditing(false);
        setLoaded(true);
        return;
      }
    }
    setIsEditing(true);
    setLoaded(true);
  }, []);

  function handleFormChange(nextValues) {
    setFormValues(nextValues);
    saveWorkloadDraft(nextValues);
  }

  function handleCalculate(submittedValues) {
    saveWorkloadDraft(submittedValues);
    const calculated = calculateMonthlyCosts(submittedValues);
    setCostResult(calculated);
    setSelectedOptionId(calculated.cheapestOption.id);
    setIsEditing(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleEditWorkload() {
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const activeBreakdownOption = costResult
    ? costResult.options.find((opt) => opt.id === selectedOptionId) ||
      costResult.cheapestOption
    : null;

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
              <Calculator className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Cloud Cost Estimator
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                Compare monthly cloud infrastructure costs and find the most
                suitable hosting option for your workload.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {costResult && (
              <ExportPdfButton
                label="Export PDF"
                getReportData={() => {
                  const advisorCheck = validateWorkloadInput(formValues);
                  const recommendation = advisorCheck.valid
                    ? generateRecommendation(formValues)
                    : null;
                  const elasticityResult = loadMatchingElasticityDraft(
                    costResult.workload.hourlyTraffic
                  );
                  return {
                    scenarioName: costResult.workload.workloadName,
                    workload: formValues,
                    recommendation,
                    costEstimate: costResult,
                    elasticityResult,
                    generatedAt: new Date().toISOString(),
                  };
                }}
              />
            )}

            <NewScenarioButton
              label="Create New Scenario"
              variant="secondary"
            />
          </div>
        </div>
      </section>

      {!loaded ? null : isEditing || !costResult ? (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface p-4 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
            <span>
              {costResult
                ? "Update your workload details below and click Calculate Costs to refresh your estimate."
                : "No complete workload draft was found. Enter your workload details below to estimate monthly costs (saved temporarily in browser localStorage, not the final database)."}
            </span>
          </div>

          <WorkloadForm
            values={formValues}
            onChange={handleFormChange}
            onGenerate={handleCalculate}
            mode="estimator"
            submitLabel="Calculate Costs"
          />
        </div>
      ) : (
        <div className="space-y-6">
          <WorkloadSummary
            workload={costResult.workload}
            onEdit={handleEditWorkload}
          />

          <SaveScenarioCard
            formValues={formValues}
            costResult={costResult}
          />

          <CostComparison
            options={costResult.options}
            cheapestId={costResult.cheapestOption.id}
            selectedId={activeBreakdownOption.id}
            onSelectOption={setSelectedOptionId}
          />

          <CostChart
            options={costResult.options}
            cheapestId={costResult.cheapestOption.id}
          />

          <CostBreakdown
            options={costResult.options}
            selectedOption={activeBreakdownOption}
            cheapestOption={costResult.cheapestOption}
            onSelectOption={setSelectedOptionId}
          />

          <CalculationInfo />
        </div>
      )}
    </div>
  );
}
