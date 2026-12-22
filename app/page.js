import {
  Activity,
  Bookmark,
  Calculator,
  Compass,
  IndianRupee,
  Layers,
  TrendingDown,
} from "lucide-react";
import HeroVideoSection from "@/components/landing/HeroVideoSection";
import WelcomeSection from "@/components/dashboard/WelcomeSection";
import StatCard from "@/components/ui/StatCard";
import FeatureCard from "@/components/ui/FeatureCard";

const OVERVIEW_STATS = [
  {
    label: "Saved Scenarios",
    value: "0",
    icon: Bookmark,
  },
  {
    label: "Estimated Monthly Spend",
    value: "₹0",
    icon: IndianRupee,
  },
  {
    label: "Recommended Service Model",
    value: "Not configured",
    icon: Layers,
  },
  {
    label: "Potential Cloud Savings",
    value: "Not calculated",
    icon: TrendingDown,
  },
];

const FEATURE_MODULES = [
  {
    icon: Compass,
    title: "Cloud Advisor",
    description:
      "Find the right cloud service and deployment model based on your workload requirements.",
    buttonLabel: "Explore Advisor",
    href: "/advisor",
  },
  {
    icon: Calculator,
    title: "Cost Estimator",
    description:
      "Compare monthly infrastructure costs across different cloud hosting options.",
    buttonLabel: "Calculate Costs",
    href: "/estimator",
  },
  {
    icon: Activity,
    title: "Elasticity Simulator",
    description:
      "Simulate traffic patterns and understand how automatic scaling affects infrastructure costs.",
    buttonLabel: "Open Simulator",
    href: "/simulator",
  },
];

const GETTING_STARTED_STEPS = [
  "Define your workload.",
  "Get a cloud recommendation.",
  "Compare infrastructure costs.",
  "Simulate elastic scaling.",
  "Save and compare scenarios.",
];

export default function HomePage() {
  return (
    <div>
      <HeroVideoSection />

      <div
        id="overview"
        className="mx-auto max-w-6xl space-y-10 px-4 py-14 sm:px-6 lg:px-8"
      >
        <WelcomeSection />

        {/* Overview Statistics */}
        <section aria-labelledby="overview-stats-heading">
          <h2
            id="overview-stats-heading"
            className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Overview Statistics
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OVERVIEW_STATS.map((stat) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                icon={stat.icon}
              />
            ))}
          </div>
        </section>

        {/* Main Feature Cards */}
        <section aria-labelledby="core-tools-heading">
          <h2
            id="core-tools-heading"
            className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Core Modules
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {FEATURE_MODULES.map((feature) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                buttonLabel={feature.buttonLabel}
                href={feature.href}
              />
            ))}
          </div>
        </section>

        {/* Getting Started */}
        <section
          aria-labelledby="getting-started-heading"
          className="glass-panel rounded-xl p-5 sm:p-6"
        >
          <h2
            id="getting-started-heading"
            className="text-sm font-semibold text-foreground"
          >
            Getting Started
          </h2>
          <ol className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {GETTING_STARTED_STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-2.5 rounded-lg border border-border bg-surface-elevated/50 px-3 py-2.5 text-xs text-muted"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-accent/25 font-semibold text-accent-light">
                  {index + 1}
                </span>
                <span className="leading-relaxed text-foreground/90">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
