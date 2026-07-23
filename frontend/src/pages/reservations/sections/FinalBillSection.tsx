import { FinalBillBreakdown } from '../../../types';
import { formatCurrency } from '../../../lib/format';

function Row({
  label,
  value,
  emphasis,
  negative,
}: {
  label: string;
  value: number;
  emphasis?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className={
        emphasis
          ? 'flex items-center justify-between py-3 border-t border-black/[0.08] mt-1'
          : 'flex items-center justify-between py-1.5'
      }
    >
      <span
        className={
          emphasis
            ? 'text-sm font-semibold text-ink'
            : 'text-sm text-ink-muted'
        }
      >
        {label}
      </span>
      <span
        className={
          emphasis
            ? 'text-base font-bold text-ink'
            : `text-sm font-medium ${negative ? 'text-red-500' : 'text-ink'}`
        }
      >
        {negative ? '− ' : ''}
        {formatCurrency(value)}
      </span>
    </div>
  );
}

export function FinalBillSection({ bill }: { bill: FinalBillBreakdown }) {
  return (
    <div className="card">
      <h2 className="text-sm font-semibold text-ink mb-1">
        Final Bill
      </h2>
      <p className="text-xs text-ink-faint mb-4">
        Calculated automatically from room charge, restaurant bills,
        additional charges, advance payment and commissions.
      </p>

      <Row label="Room Charge" value={bill.roomCharge} />
      <Row label="Restaurant Bills" value={bill.restaurantBillsTotal} />
      <Row label="Additional Charges" value={bill.additionalChargesTotal} />
      <Row label="Gross Total" value={bill.grossTotal} emphasis />

      <div className="mt-4">
        <Row label="Advance Payment" value={bill.advancePayment} negative />
        <Row label="Room Commission" value={bill.roomCommission} negative />
        <Row
          label="Restaurant Commission"
          value={bill.restaurantCommission}
          negative
        />
        <Row label="Final Balance" value={bill.finalBalance} emphasis />
      </div>
    </div>
  );
}
