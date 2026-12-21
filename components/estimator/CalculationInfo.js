import { BookOpen } from "lucide-react";
import { CONFIG } from "@/lib/config";
import { formatINR } from "@/lib/utils";

export default function CalculationInfo() {
  const utilisationPercent = Math.round(CONFIG.targetUtilisation * 100);
  const discountPercent = Math.round(CONFIG.rates.reservedDiscount * 100);
  const monthlyAmortisedHardware = CONFIG.rates.onPremisePurchase / 36;

  const rules = [
    {
      title: `${utilisationPercent}% Target Utilisation`,
      detail: `To keep headroom for traffic spikes, each compute instance or server is planned at ${utilisationPercent}% of its rated capacity (capacity * ${CONFIG.targetUtilisation}).`,
    },
    {
      title: "Instance Calculation",
      detail: `Required instances = max(${CONFIG.minInstances}, ceil(Peak Requests / (Instance Capacity * ${CONFIG.targetUtilisation}))). At least ${CONFIG.minInstances} instance is always provisioned.`,
    },
    {
      title: `${CONFIG.hoursPerMonth} Billing Hours`,
      detail: `Monthly cloud compute is billed across ${CONFIG.daysPerMonth} days * 24 hours = ${CONFIG.hoursPerMonth} hours per month. For IaaS, Small (${formatINR(CONFIG.rates.smallVM, 0)}/hr), Medium (${formatINR(CONFIG.rates.mediumVM, 0)}/hr) and Large (${formatINR(CONFIG.rates.largeVM, 0)}/hr) VMs are evaluated to pick the cheapest option, preferring fewer instances on a tie.`,
    },
    {
      title: "Reserved Instance Discount",
      detail: `Reserved IaaS applies a ${discountPercent}% discount to the selected on-demand VM compute cost, and all reserved instances are billed for the full ${CONFIG.hoursPerMonth} hours.`,
    },
    {
      title: "Storage & Data Transfer Charges",
      detail: `Storage costs ${formatINR(CONFIG.rates.storagePerGB, 0)}/GB-month and outbound data transfer costs ${formatINR(CONFIG.rates.transferPerGB, 0)}/GB. Both are added to every hosting option.`,
    },
    {
      title: "On-Premise Amortisation",
      detail: `Each on-premise server uses the Large VM capacity (${CONFIG.capacity.largeVM} req/s). Its ${formatINR(CONFIG.rates.onPremisePurchase, 0)} one-time purchase cost is amortised over 36 months (${formatINR(monthlyAmortisedHardware, 2)}/month) plus ${formatINR(CONFIG.rates.onPremiseMaintenance, 0)}/month upkeep per server.`,
    },
  ];

  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <BookOpen className="h-4 w-4 text-accent-light" />
        <h2 className="text-base font-semibold text-foreground">
          How We Calculate Costs
        </h2>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rules.map((rule) => (
          <div
            key={rule.title}
            className="rounded-lg border border-border bg-surface-elevated/60 p-4"
          >
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-light">
              {rule.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {rule.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
