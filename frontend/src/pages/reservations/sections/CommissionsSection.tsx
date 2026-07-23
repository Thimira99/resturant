import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { commissionsApi } from '../../../api/resources';
import { BOOKING_SOURCES, Commission, CommissionType } from '../../../types';
import { formatCurrency, formatDate, toDateInputValue } from '../../../lib/format';

export function CommissionsSection({
  reservationId,
  defaultBookingSource,
  onChange,
}: {
  reservationId: string;
  defaultBookingSource?: string;
  onChange?: () => void;
}) {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<CommissionType>('room');
  const [bookingSource, setBookingSource] = useState(
    defaultBookingSource || BOOKING_SOURCES[0]
  );
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(toDateInputValue(new Date()));
  const [saving, setSaving] = useState(false);

  const load = () => {
    commissionsApi.list({ reservationId }).then(setCommissions);
  };

  useEffect(load, [reservationId]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await commissionsApi.create({
        reservationId,
        type,
        bookingSource: type === 'room' ? (bookingSource as any) : undefined,
        commissionAmount: Number(amount) || 0,
        date,
      });
      toast.success('Commission added');
      setAmount('');
      setShowForm(false);
      load();
      onChange?.();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message?.toString() || 'Could not add commission'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await commissionsApi.remove(id);
    load();
    onChange?.();
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">Commissions</h2>
        <button
          className="btn-secondary text-xs px-3 py-1.5"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus size={14} /> Add Commission
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-2 gap-3 items-end mb-4 bg-black/[0.03] rounded-2xl p-4"
        >
          <div>
            <label className="label">Commission Type</label>
            <select
              className="input"
              value={type}
              onChange={(e) => setType(e.target.value as CommissionType)}
            >
              <option value="room">Room Commission</option>
              <option value="restaurant">Restaurant Commission</option>
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              required
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          {type === 'room' && (
            <div>
              <label className="label">Booking Source</label>
              <select
                className="input"
                value={bookingSource}
                onChange={(e) => setBookingSource(e.target.value)}
              >
                {BOOKING_SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="label">Commission Amount</label>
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
          <div className="col-span-2 flex justify-end gap-2">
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

      {commissions.length === 0 ? (
        <p className="text-sm text-ink-faint">No commissions recorded yet.</p>
      ) : (
        <div className="divide-y divide-black/[0.05]">
          {commissions.map((c) => (
            <div
              key={c._id}
              className="flex items-center justify-between py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-ink capitalize">
                  {c.type} commission
                  {c.bookingSource ? (
                    <span className="text-ink-faint font-normal">
                      {' '}
                      · {c.bookingSource}
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-ink-faint">{formatDate(c.date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-ink w-24 text-right">
                  {formatCurrency(c.commissionAmount)}
                </span>
                <button
                  onClick={() => handleDelete(c._id)}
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
