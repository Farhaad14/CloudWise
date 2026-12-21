"use client";

import { useEffect, useState } from "react";
import { Activity, AlertCircle, Info } from "lucide-react";
import {
  DEFAULT_WORKLOAD_DRAFT,
  loadWorkloadDraft,
  saveElasticityDraft,
  saveWorkloadDraft,
} from "@/lib/utils";
import { TRAFFIC_TEMPLATES, getTemplateTraffic } from "@/lib/trafficTemplates";
import {
  runElasticitySimulation,
  validateHourlyTraffic,
} from "@/lib/elasticitySimulator";
import WorkloadForm from "@/components/advisor/WorkloadForm";
import SimulatorConfig from "@/components/simulator/SimulatorConfig";
import SimulatorStats from "@/components/simulator/SimulatorStats";
import TrafficChart from "@/components/simulator/TrafficChart";
import InstanceChart from "@/components/simulator/InstanceChart";
import HourlyTable from "@/components/simulator/HourlyTable";
import ScalingExplanation from "@/components/simulator/ScalingExplanation";

function getDefaultInstanceForDraft(draft) {
  if (draft && draft.applicationType === "custom" && draft.osControl === "no") {
    return "paas";
  }
  return "smallVM";
}

export default function SimulatorPage() {
  const [savedDraft, setSavedDraft] = useState(null);
  const [activeWorkload, setActiveWorkload] = useState(null);
  const [selectedInstanceType, setSelectedInstanceType] = useState("smallVM");
  const [simulationResult, setSimulationResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSelectingWorkload, setIsSelectingWorkload] = useState(false);
  const [isCustomOverride, setIsCustomOverride] = useState(false);
  const [formValues, setFormValues] = useState(DEFAULT_WORKLOAD_DRAFT);
  const [loaded, setLoaded] = useState(false);

  function executeSimulation(workload, instanceType) {
    try {
      const result = runElasticitySimulation(
        workload.hourlyTraffic,
        instanceType
      );
      setSimulationResult(result);
      saveElasticityDraft(workload.hourlyTraffic, result);
      setErrorMessage("");
    } catch (err) {
      setErrorMessage(err.message || "Unable to run elasticity simulation.");
      setSimulationResult(null);
    }
  }

  useEffect(() => {
    const draft = loadWorkloadDraft();
    if (draft) {
      setSavedDraft(draft);
      setFormValues(draft);
      const trafficCheck = validateHourlyTraffic(draft.hourlyTraffic);
      const name =
        typeof draft.workloadName === "string"
          ? draft.workloadName.trim()
          : "";
      if (trafficCheck.valid && name) {
        const defaultInstance = getDefaultInstanceForDraft(draft);
        const workload = {
          workloadName: name,
          hourlyTraffic: trafficCheck.values,
        };
        setActiveWorkload(workload);
        setSelectedInstanceType(defaultInstance);
        setIsCustomOverride(false);
        executeSimulation(workload, defaultInstance);
        setIsSelectingWorkload(false);
        setLoaded(true);
        return;
      }
    }

    setIsSelectingWorkload(true);
    setLoaded(true);
  }, []);

  function handleInstanceTypeChange(nextInstanceType) {
    setSelectedInstanceType(nextInstanceType);
    if (activeWorkload) {
      executeSimulation(activeWorkload, nextInstanceType);
    }
  }

  function handleRunSimulation() {
    if (activeWorkload) {
      executeSimulation(activeWorkload, selectedInstanceType);
    }
  }

  function handleReset() {
    if (savedDraft) {
      const trafficCheck = validateHourlyTraffic(savedDraft.hourlyTraffic);
      const name =
        typeof savedDraft.workloadName === "string"
          ? savedDraft.workloadName.trim()
          : "";
      if (trafficCheck.valid && name) {
        const defaultInstance = getDefaultInstanceForDraft(savedDraft);
        const workload = {
          workloadName: name,
          hourlyTraffic: trafficCheck.values,
        };
        setActiveWorkload(workload);
        setSelectedInstanceType(defaultInstance);
        setIsCustomOverride(false);
        setIsSelectingWorkload(false);
        executeSimulation(workload, defaultInstance);
        return;
      }
    }

    setActiveWorkload(null);
    setSimulationResult(null);
    setSelectedInstanceType("smallVM");
    setIsCustomOverride(false);
    setIsSelectingWorkload(true);
  }

  function handleImportTemplate(templateId) {
    const template = TRAFFIC_TEMPLATES[templateId];
    if (!template) {
      return;
    }

    const workload = {
      workloadName: template.label,
      hourlyTraffic: getTemplateTraffic(templateId),
    };
    setActiveWorkload(workload);
    setIsCustomOverride(Boolean(savedDraft));
    setIsSelectingWorkload(false);
    executeSimulation(workload, selectedInstanceType);
  }

  function handleWorkloadFormSubmit(submittedValues) {
    const nextDraft = {
      ...DEFAULT_WORKLOAD_DRAFT,
      ...submittedValues,
    };

    if (!savedDraft) {
      saveWorkloadDraft(nextDraft);
      setSavedDraft(nextDraft);
    }

    const trafficCheck = validateHourlyTraffic(nextDraft.hourlyTraffic);
    if (!trafficCheck.valid) {
      setErrorMessage(trafficCheck.error);
      return;
    }

    const workload = {
      workloadName: nextDraft.workloadName.trim(),
      hourlyTraffic: trafficCheck.values,
    };
    const nextInstance = getDefaultInstanceForDraft(nextDraft);
    setFormValues(nextDraft);
    setActiveWorkload(workload);
    setSelectedInstanceType(nextInstance);
    setIsCustomOverride(Boolean(savedDraft));
    setIsSelectingWorkload(false);
    executeSimulation(workload, nextInstance);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
            <Activity className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Elasticity Simulator
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Compare 24-hour fixed provisioning against one-hour delayed
              elastic scaling, inspect SLA breaches and evaluate compute-only
              savings.
            </p>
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

      {!loaded ? null : isSelectingWorkload || !activeWorkload ? (
        <div className="space-y-6">
          <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Import or Create a Workload
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <Info className="h-3.5 w-3.5 shrink-0 text-accent-light" />
                  <span>
                    Import a 24-hour preset template below or enter custom
                    workload details.
                  </span>
                </p>
              </div>

              {activeWorkload && (
                <button
                  type="button"
                  onClick={() => setIsSelectingWorkload(false)}
                  className="w-fit rounded-lg border border-border bg-background/60 px-3.5 py-2 text-xs font-medium text-muted hover:text-foreground"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {Object.values(TRAFFIC_TEMPLATES).map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => handleImportTemplate(template.id)}
                  className="rounded-lg border border-border-subtle bg-surface-elevated/70 p-4 text-left transition-colors hover:border-accent-light/50 hover:bg-accent/15"
                >
                  <p className="text-sm font-semibold text-foreground">
                    Import {template.label} Template
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {template.description}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <WorkloadForm
            values={formValues}
            onChange={setFormValues}
            onGenerate={handleWorkloadFormSubmit}
            mode="estimator"
            submitLabel="Run Simulation With Workload"
          />
        </div>
      ) : (
        simulationResult && (
          <div className="space-y-6">
            <SimulatorConfig
              workloadName={activeWorkload.workloadName}
              selectedInstanceType={selectedInstanceType}
              onInstanceTypeChange={handleInstanceTypeChange}
              onRunSimulation={handleRunSimulation}
              onReset={handleReset}
              onEditWorkload={() => setIsSelectingWorkload(true)}
              isCustomOverride={isCustomOverride}
            />

            <SimulatorStats result={simulationResult} />

            <div className="grid gap-6 xl:grid-cols-2">
              <TrafficChart hourlyResults={simulationResult.hourlyResults} />
              <InstanceChart hourlyResults={simulationResult.hourlyResults} />
            </div>

            <HourlyTable hourlyResults={simulationResult.hourlyResults} />

            <ScalingExplanation />
          </div>
        )
      )}
    </div>
  );
}
