import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { restaurantBillsApi } from '../../../api/resources';
import { PAYMENT_STATUSES, RestaurantBill } from '../../../types';
import { formatCurrency, formatDate, toDateInputValue } from '../../../lib/format';
import { StatusBadge } from '../../../components/StatusBadge';

export function RestaurantBillsSection({
  reservationId,
  onChange,
}: {
  reservationId: string;
  onChange?: () => void;
}) {
  const [bills, setBills] = useState<RestaurantBill[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [billDate, setBillDate] = useState(toDateInputValue(new Date()));
  const [amount, setAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState(PAYMENT_STATUSES[1]);
  const [saving, setSaving] = useState(false);

  const load = () => {
    restaurantBillsApi.list(reservationId).then(setBills);
  };

  useEffect(load, [reservationId]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await restaurantBillsApi.create({
        reservationId,
        billDate,
        totalBillAmount: Number(amount) || 0,
        paymentStatus,
      });
      toast.success('Restaurant bill added');
      setAmount('');
      setShowForm(false);
      load();
      onChange?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.message?.toString() || 'Could not add bill');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await restaurantBillsApi.remove(id);
    load();
    onChange?.();
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">
          Restaurant Bills
        </h2>
        <button
          className="btn-secondary text-xs px-3 py-1.5"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus size={14} /> Add Bill
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-3 gap-3 items-end mb-4 bg-black/[0.03] rounded-2xl p-4"
        >
          <div>
            <label className="label">Bill Date</label>
            <input
              type="date"
              required
              className="input"
              value={billDate}
              onChange={(e) => setBillDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Total Amount</label>
            <input
              type="number"
              min={0}
              step="0.01"
              required
              className="input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Payment Status</label>
            <select
              className="input"
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value as any)}
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-3 flex justify-end gap-2">
            <button
              type="button"
              className="btn-secondary text-xs px-3 py-1.5"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary text-xs px-3 py-1.5"
              disabled={saving}
            >
              Save
            </button>
          </div>
        </form>
      )}

      {bills.length === 0 ? (
        <p className="text-sm text-ink-faint">No restaurant bills yet.</p>
      ) : (
        <div className="divide-y divide-black/[0.05]">
          {bills.map((b) => (
            <div
              key={b._id}
              className="flex items-center justify-between py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-ink">
                  {b.billNo}
                </p>
                <p className="text-xs text-ink-faint">
                  {formatDate(b.billDate)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={b.paymentStatus} />
                <span className="text-sm font-medium text-ink w-24 text-right">
                  {formatCurrency(b.totalBillAmount)}
                </span>
                <button
                  onClick={() => handleDelete(b._id)}
                  className="text-ink-faint hover:text-red-500 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
