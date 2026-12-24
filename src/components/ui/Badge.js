const VARIANT_CLASSES = {
  neutral: 'border-[#E5E5E5] bg-[#F7F7F7] text-[#111111]',
  dark: 'border-[#111111] bg-[#111111] text-white',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  danger: 'border-red-200 bg-red-50 text-red-700',
};

export function getStatusVariant(status) {
  switch (String(status || '').toLowerCase()) {
    case 'paid':
    case 'succeeded':
    case 'delivered':
    case 'active':
      return 'success';
    case 'pending':
    case 'processing':
    case 'shipped':
      return 'warning';
    case 'failed':
    case 'cancelled':
    case 'blocked':
      return 'danger';
    default:
      return 'neutral';
  }
}

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

