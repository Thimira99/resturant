import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { reservationsApi, restaurantBillsApi } from '../api/resources';
import { PAYMENT_STATUSES, Reservation, RestaurantBill } from '../types';
import { formatCurrency, formatDate, toDateInputValue } from '../lib/format';
import { StatusBadge } from '../components/StatusBadge';

export default function RestaurantBillsPage() {
  const [bills, setBills] = useState<RestaurantBill[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [reservationId, setReservationId] = useState('');
  const [billDate, setBillDate] = useState(toDateInputValue(new Date()));
  const [amount, setAmount] = useState('');
  const [paymentStatus, setPaymentStatus] = useState(PAYMENT_STATUSES[1]);
  const [saving, setSaving] = useState(false);

  const reservationById = new Map(reservations.map((r) => [r._id, r]));

  const load = () => {
    setLoading(true);
    Promise.all([restaurantBillsApi.list(), reservationsApi.list({})])
      .then(([b, r]) => {
        setBills(b);
        setReservations(r);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await restaurantBillsApi.create({
        reservationId: reservationId || undefined,
        billDate,
        totalBillAmount: Number(amount) || 0,
        paymentStatus,
      });
      toast.success('Restaurant bill added');
      setReservationId('');
      setAmount('');
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message?.toString() || 'Could not add bill');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await restaurantBillsApi.remove(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">
            Restaurant Bills
          </h1>
          <p className="page-subtitle">
            All restaurant bills, including walk-in customers with no
            reservation.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Add Bill
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Reservation (optional — leave blank for walk-in)</label>
            <select
              className="input"
              value={reservationId}
              onChange={(e) => setReservationId(e.target.value)}
            >
              <option value="">Walk-in (no reservation)</option>
              {reservations.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.reservationNo} — {r.guestName}
                </option>
              ))}
            </select>
          </div>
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
          <div className="col-span-2 flex justify-end gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              Save Bill
            </button>
          </div>
        </form>
      )}

      <div className="card">
        {loading ? (
          <p className="text-sm text-ink-faint py-8 text-center">Loading…</p>
        ) : bills.length === 0 ? (
          <p className="text-sm text-ink-faint py-8 text-center">
            No restaurant bills yet.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-ink-faint border-b border-black/[0.06]">
                  <th className="px-6 py-2 font-medium">Bill No.</th>
                  <th className="px-6 py-2 font-medium">Reservation</th>
                  <th className="px-6 py-2 font-medium">Date</th>
                  <th className="px-6 py-2 font-medium text-right">Amount</th>
                  <th className="px-6 py-2 font-medium">Status</th>
                  <th className="px-6 py-2 font-medium" />
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => {
                  const reservation = b.reservationId
                    ? reservationById.get(b.reservationId)
                    : undefined;
                  return (
                    <tr
                      key={b._id}
                      className="border-b border-black/[0.04] last:border-0 hover:bg-black/[0.03]"
                    >
                      <td className="px-6 py-3 font-medium text-ink">
                        {b.billNo}
                      </td>
                      <td className="px-6 py-3">
                        {reservation ? (
                          <Link
                            to={`/reservations/${reservation._id}`}
                            className="text-brand-600 hover:underline"
                          >
                            {reservation.reservationNo} — {reservation.guestName}
                          </Link>
                        ) : (
                          <span className="text-ink-faint">Walk-in</span>
                        )}
                      </td>
                      <td className="px-6 py-3 text-ink-muted">
                        {formatDate(b.billDate)}
                      </td>
                      <td className="px-6 py-3 text-right text-ink">
                        {formatCurrency(b.totalBillAmount)}
                      </td>
                      <td className="px-6 py-3">
                        <StatusBadge status={b.paymentStatus} />
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button
                          onClick={() => handleDelete(b._id)}
                          className="text-ink-faint hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
