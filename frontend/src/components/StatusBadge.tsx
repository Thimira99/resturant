import clsx from 'clsx';

const STATUS_STYLES: Record<string, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  Confirmed: 'bg-blue-50 text-blue-700',
  'Checked In': 'bg-brand-50 text-brand-700',
  'Checked Out': 'bg-black/[0.05] text-ink-muted',
  Cancelled: 'bg-red-50 text-red-600',
  Paid: 'bg-brand-50 text-brand-700',
  Unpaid: 'bg-red-50 text-red-600',
  'Partially Paid': 'bg-amber-50 text-amber-700',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        'badge',
        STATUS_STYLES[status] || 'bg-black/[0.05] text-ink-muted'
      )}
    >
      {status}
    </span>
  );
}
