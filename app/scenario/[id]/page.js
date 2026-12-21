import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import {
  formatDatabaseError,
  getScenarioById,
  isValidUuid,
} from "@/lib/db";
import ScenarioDetailView from "@/components/scenarios/ScenarioDetailView";

function ScenarioErrorCard({ title, message }) {
  return (
    <section className="rounded-xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
        <div>
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{message}</p>
          <div className="mt-5">
            <Link
              href="/scenarios"
              className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent/20"
            >
              <ArrowLeft className="h-4 w-4 text-accent-light" />
              <span>Back to Saved Scenarios</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

async function ScenarioLoader({ params }) {
  await connection();
  const { id } = await params;

  if (!isValidUuid(id)) {
    return (
      <ScenarioErrorCard
        title="Invalid Scenario ID"
        message="The scenario identifier in this URL is not a valid UUID."
      />
    );
  }

  let scenario;
  try {
    scenario = await getScenarioById(id.trim());
  } catch (error) {
    const dbError = formatDatabaseError(error);
    return (
      <ScenarioErrorCard
        title="Unable to Load Scenario"
        message={dbError.message}
      />
    );
  }

  if (!scenario) {
    return (
      <ScenarioErrorCard
        title="Scenario Not Found"
        message="No saved scenario exists with this ID. It may have been deleted."
      />
    );
  }

  const serializedScenario = {
    ...scenario,
    created_at:
      scenario.created_at instanceof Date
        ? scenario.created_at.toISOString()
        : String(scenario.created_at),
  };

  return <ScenarioDetailView scenario={serializedScenario} />;
}

export default function ShareableScenarioPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-surface p-10 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin text-accent-light" />
          <span>Loading saved scenario...</span>
        </div>
      }
    >
      <ScenarioLoader params={params} />
    </Suspense>
  );
}
