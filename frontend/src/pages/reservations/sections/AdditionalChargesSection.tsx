import { FormEvent, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { additionalChargesApi } from '../../../api/resources';
import {
  ADDITIONAL_CHARGE_TYPES,
  AdditionalCharge,
  AdditionalChargeType,
} from '../../../types';
import { formatCurrency, formatDate, toDateInputValue } from '../../../lib/format';

export function AdditionalChargesSection({
  reservationId,
  onChange,
}: {
  reservationId: string;
  onChange?: () => void;
}) {
  const [charges, setCharges] = useState<AdditionalCharge[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [chargeType, setChargeType] = useState<AdditionalChargeType>(
    ADDITIONAL_CHARGE_TYPES[0]
  );
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(toDateInputValue(new Date()));
  const [saving, setSaving] = useState(false);

  const load = () => {
    additionalChargesApi.list(reservationId).then(setCharges);
  };

  useEffect(load, [reservationId]);

  const isOther = chargeType === 'Other';

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await additionalChargesApi.create({
        reservationId,
        chargeType,
        description: description || undefined,
        amount: Number(amount) || 0,
        date,
      });
      toast.success('Additional charge added');
      setDescription('');
      setAmount('');
      setShowForm(false);
      load();
      onChange?.();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message?.toString() || 'Could not add charge'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await additionalChargesApi.remove(id);
    load();
    onChange?.();
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="section-title">
          Additional Charges
        </h2>
        <button
          className="btn-secondary text-xs px-3 py-1.5"
          onClick={() => setShowForm((v) => !v)}
        >
          <Plus size={14} /> Add Charge
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-2 gap-3 items-end mb-4 bg-black/[0.03] rounded-2xl p-4"
        >
          <div>
            <label className="label">Type</label>
            <select
              className="input"
              value={chargeType}
              onChange={(e) => setChargeType(e.target.value as any)}
            >
              {ADDITIONAL_CHARGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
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
          <div className="col-span-2">
            <label className="label">
              Description{isOther ? ' (required for "Other")' : ' (optional)'}
            </label>
            <input
              className="input"
              required={isOther}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isOther ? 'e.g. Boat ride' : ''}
            />
          </div>
          <div>
            <label className="label">Amount</label>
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
          <div className="flex justify-end gap-2">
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

      {charges.length === 0 ? (
        <p className="text-sm text-ink-faint">No additional charges yet.</p>
      ) : (
        <div className="divide-y divide-black/[0.05]">
          {charges.map((c) => (
            <div
              key={c._id}
              className="flex items-center justify-between py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-ink">
                  {c.chargeType}
                  {c.description ? (
                    <span className="text-ink-faint font-normal">
                      {' '}
                      · {c.description}
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-ink-faint">{formatDate(c.date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-ink w-24 text-right">
                  {formatCurrency(c.amount)}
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
