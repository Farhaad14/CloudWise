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
    <section className="flex flex-col rounded-xl border border-border bg-surface p-6 transition-colors hover:border-border-subtle">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent-light ring-1 ring-accent-light/20">
        <Icon className="h-5 w-5" />
      </div>

      <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
        {description}
      </p>

      <div className="mt-5 pt-2">
        <Link
          href={href}
          className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-accent-light/40 hover:bg-accent/20"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="h-4 w-4 text-accent-light" />
        </Link>
      </div>
    </section>
  );
}
