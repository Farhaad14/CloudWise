"use client";

import { useState } from "react";
import { AlertCircle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getTemplateTraffic } from "@/lib/trafficTemplates";
import {
  generateRecommendation,
  validateWorkloadInput,
} from "@/lib/recommendation";
import { validateCostInput } from "@/lib/costCalculator";
import TrafficInput from "@/components/advisor/TrafficInput";

const APPLICATION_TYPES = [
  {
    value: "custom",
    label: "Custom application",
    hint: "Built and maintained by your team.",
  },
  {
    value: "ready-made",
    label: "Ready-made software",
    hint: "Existing off-the-shelf software product.",
  },
];

const DATA_LOCATIONS = [
  {
    value: "public-ok",
    label: "No campus restriction. Public cloud is acceptable.",
  },
  {
    value: "all-on-campus",
    label: "All data must remain on campus.",
  },
  {
    value: "sensitive-on-campus",
    label: "Only sensitive data must remain on campus.",
  },
];

function FieldStatusBadge({ field, aiMeta }) {
  if (!aiMeta) {
    return null;
  }
  if (aiMeta.generatedFields?.includes(field)) {
    return (
      <span className="ml-2 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-foreground">
        AI generated
      </span>
    );
  }
  if (aiMeta.missingFields?.includes(field)) {
    return (
      <span className="ml-2 inline-flex items-center rounded-full border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
        Needs input
      </span>
    );
  }
  return null;
}

export default function WorkloadForm({
  values,
  onChange,
  onGenerate,
  mode = "advisor",
  submitLabel,
  aiMeta = null,
  onAiFieldEdit,
}) {
  const [errors, setErrors] = useState({});
  const isAdvisorMode = mode === "advisor";
  const resolvedSubmitLabel =
    submitLabel ||
    (isAdvisorMode ? "Generate Recommendation" : "Calculate Costs");

  function isMissingField(field) {
    return Boolean(aiMeta?.missingFields?.includes(field));
  }

  function updateField(field, value) {
    onChange({
      ...values,
      [field]: value,
    });

    if (onAiFieldEdit) {
      onAiFieldEdit(field);
    }

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleTrafficPatternChange(patternId) {
    onChange({
      ...values,
      trafficPattern: patternId,
      hourlyTraffic: getTemplateTraffic(patternId),
    });

    if (onAiFieldEdit) {
      onAiFieldEdit("trafficPattern");
    }

    if (errors.hourlyTraffic) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.hourlyTraffic;
        return next;
      });
    }
  }

  function handleHourChange(hourIndex, nextValue) {
    const updated = [...values.hourlyTraffic];
    updated[hourIndex] = nextValue;
    onChange({
      ...values,
      hourlyTraffic: updated,
    });

    if (onAiFieldEdit) {
      onAiFieldEdit("trafficPattern");
    }

    if (errors.hourlyTraffic) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.hourlyTraffic;
        return next;
      });
    }
  }

  function handleBulkTrafficChange(nextTraffic) {
    onChange({
      ...values,
      hourlyTraffic: nextTraffic,
    });

    if (onAiFieldEdit) {
      onAiFieldEdit("trafficPattern");
    }

    if (errors.hourlyTraffic) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.hourlyTraffic;
        return next;
      });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validation = isAdvisorMode
      ? validateWorkloadInput(values)
      : validateCostInput(values);

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    if (isAdvisorMode) {
      const recommendation = generateRecommendation(values);
      onGenerate(recommendation);
    } else {
      onGenerate(values);
    }
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {aiMeta && (
        <div className="rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-xs leading-relaxed text-foreground/90 sm:text-sm">
          <p className="font-semibold text-foreground">Review your details</p>
          <p className="mt-0.5 text-xs text-muted">
            Fields marked <span className="text-foreground">AI generated</span>{" "}
            were filled from your description. Fields marked{" "}
            <span className="text-amber-200">Needs input</span> still require
            your choice. You can edit any field before clicking{" "}
            {resolvedSubmitLabel}.
          </p>
        </div>
      )}

      {hasErrors && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>
            Please fix the highlighted fields before generating a recommendation.
          </span>
        </div>
      )}

      {/* Section 1: Basic Information */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-foreground">
          1. Basic Information
        </h2>
        <p className="mt-1 text-xs text-muted">
          Identify your workload and the type of software you plan to run.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="workloadName"
              className="flex flex-wrap items-center text-sm font-medium text-foreground"
            >
              <span>Workload Name</span>
              <FieldStatusBadge field="workloadName" aiMeta={aiMeta} />
            </label>
            <input
              id="workloadName"
              type="text"
              value={values.workloadName}
              onChange={(e) => updateField("workloadName", e.target.value)}
              placeholder="College ERP"
              className={cn(
                "mt-1.5 w-full rounded-lg border bg-background/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none",
                isMissingField("workloadName")
                  ? "border-amber-400/50"
                  : "border-border"
              )}
            />
            {errors.workloadName && (
              <p className="mt-1.5 text-xs text-rose-400">
                {errors.workloadName}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <span className="flex flex-wrap items-center text-sm font-medium text-foreground">
              <span>Application Type</span>
              <FieldStatusBadge field="applicationType" aiMeta={aiMeta} />
            </span>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {APPLICATION_TYPES.map((type) => {
                const selected = values.applicationType === type.value;
                return (
                  <label
                    key={type.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-colors",
                      selected
                        ? "border-accent-light/50 bg-accent/20"
                        : "border-border bg-surface-elevated/50 hover:border-border-subtle"
                    )}
                  >
                    <input
                      type="radio"
                      name="applicationType"
                      value={type.value}
                      checked={selected}
                      onChange={() => updateField("applicationType", type.value)}
                      className="mt-1 accent-accent-light"
                    />
                    <span>
                      <span className="block text-sm font-medium text-foreground">
                        {type.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {type.hint}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.applicationType && (
              <p className="mt-1.5 text-xs text-rose-400">
                {errors.applicationType}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="expectedUsers"
              className="flex flex-wrap items-center text-sm font-medium text-foreground"
            >
              <span>Number of users</span>
              <FieldStatusBadge field="expectedUsers" aiMeta={aiMeta} />
            </label>
            <input
              id="expectedUsers"
              type="number"
              min="1"
              step="1"
              value={values.expectedUsers}
              onChange={(e) => updateField("expectedUsers", e.target.value)}
              placeholder="500"
              className={cn(
                "mt-1.5 w-full rounded-lg border bg-background/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none",
                isMissingField("expectedUsers")
                  ? "border-amber-400/50"
                  : "border-border"
              )}
            />
            {errors.expectedUsers && (
              <p className="mt-1.5 text-xs text-rose-400">
                {errors.expectedUsers}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Traffic Requirements */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="flex flex-wrap items-center text-base font-semibold text-foreground">
          <span>2. Traffic Requirements</span>
          <FieldStatusBadge field="trafficPattern" aiMeta={aiMeta} />
        </h2>
        <p className="mt-1 text-xs text-muted">
          Specify expected hourly requests per second across a 24-hour day.
        </p>
        {aiMeta?.trafficNote && (
          <p
            className={cn(
              "mt-2 rounded-lg border px-3 py-2 text-xs",
              isMissingField("trafficPattern")
                ? "border-amber-400/40 bg-amber-500/10 text-amber-100"
                : "border-white/15 bg-white/5 text-foreground/85"
            )}
          >
            {aiMeta.trafficNote}
          </p>
        )}

        <div className="mt-5">
          <TrafficInput
            trafficPattern={values.trafficPattern}
            hourlyTraffic={values.hourlyTraffic}
            onPatternChange={handleTrafficPatternChange}
            onHourChange={handleHourChange}
            onBulkChange={handleBulkTrafficChange}
            error={errors.hourlyTraffic}
          />
        </div>
      </section>

      {/* Section 3: Infrastructure Requirements */}
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-foreground">
          3. Infrastructure Requirements
        </h2>
        <p className="mt-1 text-xs text-muted">
          Estimate storage, monthly outbound traffic and system-level access
          needs.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="storageGB"
              className="flex flex-wrap items-center text-sm font-medium text-foreground"
            >
              <span>Storage needed (GB)</span>
              <FieldStatusBadge field="storageGB" aiMeta={aiMeta} />
            </label>
            <input
              id="storageGB"
              type="number"
              min="0"
              step="any"
              value={values.storageGB}
              onChange={(e) => updateField("storageGB", e.target.value)}
              placeholder="100"
              className={cn(
                "mt-1.5 w-full rounded-lg border bg-background/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none",
                isMissingField("storageGB")
                  ? "border-amber-400/50"
                  : "border-border"
              )}
            />
            {errors.storageGB && (
              <p className="mt-1.5 text-xs text-rose-400">
                {errors.storageGB}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="transferOutGB"
              className="flex flex-wrap items-center text-sm font-medium text-foreground"
            >
              <span>Monthly data usage (GB)</span>
              <FieldStatusBadge field="transferOutGB" aiMeta={aiMeta} />
            </label>
            <input
              id="transferOutGB"
              type="number"
              min="0"
              step="any"
              value={values.transferOutGB}
              onChange={(e) => updateField("transferOutGB", e.target.value)}
              placeholder="250"
              className={cn(
                "mt-1.5 w-full rounded-lg border bg-background/70 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none",
                isMissingField("transferOutGB")
                  ? "border-amber-400/50"
                  : "border-border"
              )}
            />
            {errors.transferOutGB && (
              <p className="mt-1.5 text-xs text-rose-400">
                {errors.transferOutGB}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <span className="flex flex-wrap items-center text-sm font-medium text-foreground">
              <span>Do you need control over the operating system?</span>
              <FieldStatusBadge field="osControl" aiMeta={aiMeta} />
            </span>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {[
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
              ].map((option) => {
                const selected = values.osControl === option.value;
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
                      selected
                        ? "border-accent-light/50 bg-accent/20 font-medium text-foreground"
                        : "border-border bg-surface-elevated/50 text-muted hover:border-border-subtle hover:text-foreground"
                    )}
                  >
                    <input
                      type="radio"
                      name="osControl"
                      value={option.value}
                      checked={selected}
                      onChange={() => updateField("osControl", option.value)}
                      className="accent-accent-light"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
            {errors.osControl && (
              <p className="mt-1.5 text-xs text-rose-400">
                {errors.osControl}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Section 4: Data Location Requirements (Advisor mode only) */}
      {isAdvisorMode && (
        <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-base font-semibold text-foreground">
            4. Data Location Requirements
          </h2>
          <p className="mt-1 text-xs text-muted">
            Specify campus residency policies and multi-organisation sharing
            needs.
          </p>

          <div className="mt-5 space-y-5">
            <div>
              <span className="flex flex-wrap items-center text-sm font-medium text-foreground">
                <span>Should data stay on campus?</span>
                <FieldStatusBadge field="dataLocation" aiMeta={aiMeta} />
              </span>
              <div className="mt-2 space-y-2.5">
                {DATA_LOCATIONS.map((option) => {
                  const selected = values.dataLocation === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
                        selected
                          ? "border-accent-light/50 bg-accent/20 font-medium text-foreground"
                          : "border-border bg-surface-elevated/50 text-muted hover:border-border-subtle hover:text-foreground"
                      )}
                    >
                      <input
                        type="radio"
                        name="dataLocation"
                        value={option.value}
                        checked={selected}
                        onChange={() =>
                          updateField("dataLocation", option.value)
                        }
                        className="accent-accent-light"
                      />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
              {errors.dataLocation && (
                <p className="mt-1.5 text-xs text-rose-400">
                  {errors.dataLocation}
                </p>
              )}
            </div>

            <div>
              <span className="flex flex-wrap items-center text-sm font-medium text-foreground">
                <span>
                  Is the infrastructure shared by multiple organisations with
                  common requirements?
                </span>
                <FieldStatusBadge field="sharedMultiOrg" aiMeta={aiMeta} />
              </span>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {[
                  { value: "yes", label: "Yes" },
                  { value: "no", label: "No" },
                ].map((option) => {
                  const selected = values.sharedMultiOrg === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
                        selected
                          ? "border-accent-light/50 bg-accent/20 font-medium text-foreground"
                          : "border-border bg-surface-elevated/50 text-muted hover:border-border-subtle hover:text-foreground"
                      )}
                    >
                      <input
                        type="radio"
                        name="sharedMultiOrg"
                        value={option.value}
                        checked={selected}
                        onChange={() =>
                          updateField("sharedMultiOrg", option.value)
                        }
                        className="accent-accent-light"
                      />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
              {errors.sharedMultiOrg && (
                <p className="mt-1.5 text-xs text-rose-400">
                  {errors.sharedMultiOrg}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent/90"
        >
          <span>{resolvedSubmitLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}
