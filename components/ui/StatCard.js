export default function StatCard({ label, value, subtitle, icon: Icon }) {
  return (
    <div className="glass-panel rounded-xl p-5 transition-colors hover:border-border-subtle">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted">{label}</p>
        {Icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/20 text-accent-light ring-1 ring-accent-light/20">
            <Icon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <p className="mt-3 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
    </div>
  );
}
