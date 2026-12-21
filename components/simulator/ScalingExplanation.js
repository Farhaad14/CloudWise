import { BookOpen } from "lucide-react";
import { CONFIG } from "@/lib/config";

export default function ScalingExplanation() {
  const targetPercent = Math.round(CONFIG.targetUtilisation * 100);

  const topics = [
    {
      title: "1. What is elasticity?",
      text: "Elasticity is the ability of cloud infrastructure to add compute instances when traffic rises and remove idle instances when traffic drops.",
    },
    {
      title: "2. What is fixed provisioning?",
      text: "Fixed provisioning finds the single busiest hour of the day and keeps that peak number of instances running across all 24 hours: fixedCost = fixedInstances * hourlyPrice * 24.",
    },
    {
      title: "3. What is elastic provisioning?",
      text: `Elastic provisioning starts with ${CONFIG.minInstances} instance at hour 00 and adjusts the instance count each hour based on demand using: required = max(${CONFIG.minInstances}, ceil(requests / (capacity * ${CONFIG.targetUtilisation}))).`,
    },
    {
      title: "4. Why does a one-hour scale-up delay exist?",
      text: `Booting a virtual machine or container and passing health checks takes time. In this simulation (delay = ${CONFIG.scaleUpDelay} hour), scaling requested in hour h becomes active in hour h + 1: active[h] = required[h - 1].`,
    },
    {
      title: "5. What is an SLA breach?",
      text: `Available capacity at target ${targetPercent}% utilisation is activeInstances * capacity * ${CONFIG.targetUtilisation}. Whenever incoming traffic exceeds available capacity during a sudden spike before new instances finish booting, an SLA breach occurs.`,
    },
    {
      title: "6. What is over-provisioning?",
      text: "Over-provisioning happens when more instances are running than the current hour requires. Waste is measured as: (sum(max(0, activeInstances - requiredInstances)) / sum(activeInstances)) * 100.",
    },
    {
      title: "7. How are infrastructure savings calculated?",
      text: "Savings compare compute-only costs over 24 hours: moneySaved = fixedCost - elasticCost, and savingsPercentage = (moneySaved / fixedCost) * 100. Storage and transfer costs are excluded because they do not change between fixed and elastic scaling.",
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <BookOpen className="h-4 w-4 text-accent-light" />
        <h2 className="text-base font-semibold text-foreground">
          How Elastic Scaling Works
        </h2>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {topics.map((topic) => (
          <div
            key={topic.title}
            className="rounded-lg border border-border bg-surface-elevated/60 p-4"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-light">
              {topic.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {topic.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
