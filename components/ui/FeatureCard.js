import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function FeatureCard({
  icon: Icon,
  title,
  description,
  buttonLabel,
  href,
}) {
  return (
    <section className="glass-panel flex flex-col rounded-xl p-6 transition-colors hover:border-border-subtle">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
        <Icon className="h-5 w-5" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {description}
      </p>

      <div className="mt-5 pt-2">
        <Link
          href={href}
          className="liquid-glass-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-foreground"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="h-4 w-4 text-accent-light" />
        </Link>
      </div>
    </section>
  );
}
