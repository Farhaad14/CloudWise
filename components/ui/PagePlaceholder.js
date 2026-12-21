import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";

export default function PagePlaceholder({
  icon: Icon,
  title,
  description,
  plannedNote = "This module will be implemented in a later development step.",
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-accent/20 text-accent-light ring-1 ring-accent-light/25">
            <Icon className="h-6 w-6" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
              {description}
            </p>

            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface-elevated px-4 py-3 text-sm text-muted">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
              <span>{plannedNote}</span>
            </div>

            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/60 px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-subtle hover:bg-surface-elevated"
              >
                <ArrowLeft className="h-4 w-4 text-accent-light" />
                <span>Back to Overview</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
