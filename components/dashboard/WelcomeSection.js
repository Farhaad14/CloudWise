import NewScenarioButton from "@/components/ui/NewScenarioButton";

export default function WelcomeSection() {
  return (
    <section className="flex flex-col justify-between gap-5 rounded-xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-7">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Cloud Overview
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
          Understand your cloud requirements, estimate infrastructure costs and
          explore smarter scaling decisions.
        </p>
      </div>

      <div className="shrink-0">
        <NewScenarioButton label="Create New Scenario" />
      </div>
    </section>
  );
}
