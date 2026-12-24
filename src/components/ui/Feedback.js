const ALERT_STYLES = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  info: 'border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]',
};

export function Alert({ type = 'info', children, className = '' }) {
  if (!children) return null;
  const role = type === 'error' || type === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`rounded-[10px] border px-4 py-3 text-sm ${
        ALERT_STYLES[type] || ALERT_STYLES.info
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({ title, description, action = null }) {
  return (
    <div className="rounded-[12px] border border-[#E5E5E5] bg-[#F7F7F7] px-6 py-10 text-center">
      <p className="text-base font-semibold text-[#111111]">{title}</p>
      {description && (
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#666666]">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingGrid({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-[12px] border border-[#E5E5E5] bg-white"
        >
          <div className="aspect-[4/3] w-full animate-pulse bg-[#F0F0F0]" />
          <div className="space-y-2.5 p-3.5">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#F0F0F0]" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-[#F0F0F0]" />
            <div className="h-4 w-1/4 animate-pulse rounded bg-[#F0F0F0]" />
          </div>
        </div>
      ))}
    </div>
  );
}

