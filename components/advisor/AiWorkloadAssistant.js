"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from "lucide-react";

const MAX_DESCRIPTION_LENGTH = 2000;

const EXAMPLE_PROMPTS = [
  {
    label: "College ERP",
    text: "I want to build a college ERP for 5,000 students. It will manage attendance, fees and examination results. Most students use it in the morning and during exam results. I need around 100 GB of storage.",
  },
  {
    label: "Food Delivery",
    text: "I am building a custom food delivery application with 50,000 users and high lunch and evening traffic. It needs around 250 GB of storage and 1,000 GB of monthly data usage.",
  },
  {
    label: "Campus Banking App",
    text: "We want to build a banking application for 10,000 users. All data must remain on campus and we need full control over the operating system.",
  },
  {
    label: "Vague Example",
    text: "I need a simple web app for my project.",
  },
];

export default function AiWorkloadAssistant({
  hasExistingValues,
  onApplyParsedWorkload,
}) {
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [pendingResult, setPendingResult] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  async function handleGenerate(event) {
    event.preventDefault();
    const trimmed = description.trim();

    if (!trimmed) {
      setErrorMessage("Please describe your application first.");
      setStatusMessage("");
      return;
    }

    setIsLoading(true);
    setErrorMessage("");
    setStatusMessage("");
    setPendingResult(null);

    try {
      const response = await fetch("/api/ai/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrorMessage(
          data.message ||
            "We could not understand your description. Please try again."
        );
        return;
      }

      if (hasExistingValues) {
        setPendingResult(data);
        return;
      }

      applyResult(data);
    } catch {
      setErrorMessage(
        "We could not understand your description. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function applyResult(result) {
    onApplyParsedWorkload(result);
    setPendingResult(null);

    const filledCount = result.generatedFields?.length || 0;
    const missingCount = result.missingFields?.length || 0;

    if (filledCount === 0) {
      setStatusMessage(
        "We could not find enough details in your description. Please fill in the highlighted fields below."
      );
    } else if (missingCount > 0) {
      setStatusMessage(
        `Filled ${filledCount} field(s) from your description. Please review your details and complete the ${missingCount} remaining field(s).`
      );
    } else {
      setStatusMessage(
        "All form fields were filled from your description. Please review your details before clicking Generate Recommendation."
      );
    }
  }

  function handleConfirmReplace() {
    if (pendingResult) {
      applyResult(pendingResult);
    }
  }

  return (
    <section className="glass-panel rounded-xl p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-foreground ring-1 ring-white/20">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-foreground sm:text-lg">
            Describe Your Workload
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">
            Tell us about your application in simple English. AI will fill in
            the workload form for you.
          </p>
        </div>
      </div>

      <form onSubmit={handleGenerate} className="mt-4 space-y-3.5">
        <div>
          <label
            htmlFor="ai-workload-description"
            className="block text-sm font-medium text-foreground"
          >
            Describe your application
          </label>
          <textarea
            id="ai-workload-description"
            rows={4}
            maxLength={MAX_DESCRIPTION_LENGTH}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errorMessage) setErrorMessage("");
            }}
            placeholder="I want to build a college ERP for 5,000 students. It will manage attendance, fees and examination results. Most students use it in the morning and during exam results. I need around 100 GB of storage."
            className="mt-1.5 w-full resize-y rounded-lg border border-border bg-background/70 px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted/60 focus:border-accent-light focus:outline-none"
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted">Try an example:</span>
              {EXAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt.label}
                  type="button"
                  onClick={() => {
                    setDescription(prompt.text);
                    setErrorMessage("");
                    setStatusMessage("");
                    setPendingResult(null);
                  }}
                  className="rounded-full border border-border bg-surface-elevated/60 px-2.5 py-1 text-xs text-muted transition-colors hover:border-border-subtle hover:text-foreground"
                >
                  {prompt.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] text-muted">
              {description.length} / {MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            AI only fills what you clearly mention. Unknown fields stay blank
            for you to review.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="liquid-glass-btn inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium text-foreground disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate Workload</span>
              </>
            )}
          </button>
        </div>
      </form>

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 sm:text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {pendingResult && (
        <div
          role="alertdialog"
          aria-label="Confirm replacing existing form details"
          className="mt-4 rounded-lg border border-amber-400/40 bg-amber-500/10 p-4"
        >
          <p className="text-sm font-medium text-amber-100">
            Replace your existing form details?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-100/80">
            You already have details entered in the form below. Confirming will
            replace them with the extracted values while leaving unknown fields
            blank.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleConfirmReplace}
              className="rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-medium text-white hover:bg-white/25"
            >
              Replace Form
            </button>
            <button
              type="button"
              onClick={() => setPendingResult(null)}
              className="rounded-full border border-border bg-surface-elevated/60 px-4 py-1.5 text-xs font-medium text-muted hover:text-foreground"
            >
              Keep My Details
            </button>
          </div>
        </div>
      )}

      {statusMessage && !errorMessage && !pendingResult && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2.5 text-xs text-foreground/90 sm:text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
          <span>{statusMessage}</span>
        </div>
      )}
    </section>
  );
}
