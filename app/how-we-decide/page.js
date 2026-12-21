import Link from "next/link";
import { ArrowRight, BookOpen, Cloud, Layers, ShieldCheck } from "lucide-react";

const SERVICE_MODELS = [
  {
    name: "SaaS (Software as a Service)",
    rule: "Rule 1: Application Type is Ready-made software",
    summary:
      "The cloud provider delivers and manages the complete software application, runtime and underlying servers.",
    whenRecommended:
      "Recommended when your team wants to adopt existing off-the-shelf software rather than building and maintaining custom application code.",
  },
  {
    name: "IaaS (Infrastructure as a Service)",
    rule: "Rule 2: Application Type is Custom application and OS-level control is Yes",
    summary:
      "The cloud provider supplies virtualised compute, storage and networking, while your team manages the operating system, runtime and application.",
    whenRecommended:
      "Recommended when you are building a custom application and need direct access to operating system settings, custom system packages or low-level networking.",
  },
  {
    name: "PaaS (Platform as a Service)",
    rule: "Rule 3: Application Type is Custom application and OS-level control is No",
    summary:
      "The cloud provider manages the operating system, security patches and runtime environment so developers can focus on application code.",
    whenRecommended:
      "Recommended when you are building a custom application and do not need operating system level administration.",
  },
];

const DEPLOYMENT_MODELS = [
  {
    priority: "Priority 1",
    name: "Community Cloud",
    condition:
      "Infrastructure is shared by multiple organisations with common requirements (Shared Multi-Organisation is Yes).",
    summary:
      "Cloud infrastructure provisioned for exclusive use by a group of organisations that share common policies, compliance needs or academic goals.",
    why: "Checked first because multi-organisation governance requires shared infrastructure regardless of individual application preferences.",
  },
  {
    priority: "Priority 2",
    name: "Private Cloud",
    condition:
      "Multi-organisation sharing is No, and all data must remain on campus.",
    summary:
      "Dedicated cloud environment operated strictly for one institution, hosted on campus or within dedicated private infrastructure.",
    why: "Checked before Hybrid and Public Cloud because strict full-campus data residency does not allow data to leave institutional control.",
  },
  {
    priority: "Priority 3",
    name: "Hybrid Cloud",
    condition:
      "Multi-organisation sharing is No, and only sensitive data must remain on campus.",
    summary:
      "Combines private on-campus infrastructure for sensitive records with public cloud resources for general application workloads.",
    why: "Gives institutions local protection for confidential records while using public cloud elasticity for non-sensitive traffic.",
  },
  {
    priority: "Priority 4",
    name: "Public Cloud",
    condition:
      "Multi-organisation sharing is No, and there are no campus data restrictions.",
    summary:
      "Managed cloud infrastructure operated by an external provider and accessed over the internet.",
    why: "Selected as the default when no sharing or campus residency restrictions apply, offering fast setup and minimal hardware overhead.",
  },
];

export default function HowWeDecidePage() {
  return (
    <div className="space-y-8">
      {/* Page Intro */}
      <section className="rounded-xl border border-border bg-surface p-6">
        <div className="flex items-start gap-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              How We Decide
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">
              CloudWise uses a transparent, rule-based decision engine so every
              recommendation can be traced directly back to your workload
              inputs.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-lg border border-border-subtle bg-surface-elevated/70 p-4 text-sm text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
          <div>
            <p className="font-medium text-foreground">
              Why recommendations depend on workload requirements
            </p>
            <p className="mt-1 leading-relaxed">
              No single cloud model fits every project. A team building custom
              software needs a different level of control than a team deploying
              ready-made tools, and an institution with strict campus data rules
              cannot use the same hosting model as an unrestricted public web
              application. Evaluating software ownership, OS control, data
              location and sharing rules ensures the architecture fits real
              operational constraints.
            </p>
          </div>
        </div>
      </section>

      {/* Section 1: Service Models */}
      <section aria-labelledby="service-models-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Layers className="h-5 w-5 text-accent-light" />
          <h2
            id="service-models-heading"
            className="text-lg font-semibold text-foreground"
          >
            Service Models
          </h2>
        </div>
        <p className="text-sm text-muted">
          CloudWise evaluates your application type and operating system control
          requirement using three deterministic rules in order:
        </p>

        <div className="grid gap-4 lg:grid-cols-3">
          {SERVICE_MODELS.map((model) => (
            <article
              key={model.name}
              className="flex flex-col rounded-xl border border-border bg-surface p-5"
            >
              <span className="inline-block w-fit rounded-md border border-border-subtle bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent-light">
                {model.rule}
              </span>
              <h3 className="mt-3 text-base font-semibold text-foreground">
                {model.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {model.summary}
              </p>
              <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-foreground/90">
                {model.whenRecommended}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Section 2: Deployment Models */}
      <section aria-labelledby="deployment-models-heading" className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Cloud className="h-5 w-5 text-accent-light" />
          <h2
            id="deployment-models-heading"
            className="text-lg font-semibold text-foreground"
          >
            Deployment Models (Priority Order)
          </h2>
        </div>
        <p className="text-sm text-muted">
          Deployment rules are checked strictly from Priority 1 to Priority 4.
          The first matching condition determines the recommended deployment
          model:
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          {DEPLOYMENT_MODELS.map((model) => (
            <article
              key={model.name}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-foreground">
                  {model.name}
                </h3>
                <span className="rounded-md border border-border-subtle bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-accent-light">
                  {model.priority}
                </span>
              </div>

              <p className="mt-2 text-xs font-medium text-accent-light/90">
                Condition: {model.condition}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {model.summary}
              </p>
              <p className="mt-3 border-t border-border pt-3 text-xs leading-relaxed text-foreground/90">
                {model.why}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <Link
          href="/advisor"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent/90"
        >
          <span>Try the Cloud Advisor</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
