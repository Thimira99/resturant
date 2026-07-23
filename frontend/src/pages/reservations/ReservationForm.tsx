import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { reservationsApi } from '../../api/resources';
import {
  BOOKING_SOURCES,
  CABANAS,
  RESERVATION_STATUSES,
} from '../../types';
import { formatCurrency, toDateInputValue } from '../../lib/format';

interface FormState {
  reservationDate: string;
  guestName: string;
  contactNumber: string;
  cabana: string;
  checkInDate: string;
  checkOutDate: string;
  roomCharge: string;
  advancePayment: string;
  bookingSource: string;
  status: string;
}

const EMPTY_FORM: FormState = {
  reservationDate: toDateInputValue(new Date()),
  guestName: '',
  contactNumber: '',
  cabana: CABANAS[0],
  checkInDate: '',
  checkOutDate: '',
  roomCharge: '',
  advancePayment: '0',
  bookingSource: BOOKING_SOURCES[0],
  status: RESERVATION_STATUSES[0],
};

export default function ReservationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    reservationsApi
      .get(id)
      .then((r) =>
        setForm({
          reservationDate: toDateInputValue(r.reservationDate),
          guestName: r.guestName,
          contactNumber: r.contactNumber,
          cabana: r.cabana,
          checkInDate: toDateInputValue(r.checkInDate),
          checkOutDate: toDateInputValue(r.checkOutDate),
          roomCharge: String(r.roomCharge),
          advancePayment: String(r.advancePayment),
          bookingSource: r.bookingSource,
          status: r.status,
        })
      )
      .finally(() => setLoading(false));
  }, [id]);

  const update = (patch: Partial<FormState>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  const roomCharge = Number(form.roomCharge) || 0;
  const advancePayment = Number(form.advancePayment) || 0;
  const previewBalance = roomCharge - advancePayment;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        reservationDate: form.reservationDate,
        guestName: form.guestName,
        contactNumber: form.contactNumber,
        cabana: form.cabana as any,
        checkInDate: form.checkInDate,
        checkOutDate: form.checkOutDate,
        roomCharge,
        advancePayment,
        bookingSource: form.bookingSource as any,
        status: form.status as any,
      };

      if (isEdit && id) {
        await reservationsApi.update(id, payload);
        toast.success('Reservation updated');
        navigate(`/reservations/${id}`);
      } else {
        const created = await reservationsApi.create(payload);
        toast.success('Reservation created');
        navigate(`/reservations/${created._id}`);
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message?.toString() ||
          'Could not save reservation'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-ink-faint">Loading…</p>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link
          to={isEdit ? `/reservations/${id}` : '/reservations'}
          className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink-light mb-3"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        <h1 className="page-title">
          {isEdit ? 'Edit Reservation' : 'New Reservation'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Reservation Date</label>
            <input
              type="date"
              required
              className="input"
              value={form.reservationDate}
              onChange={(e) => update({ reservationDate: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Cabana</label>
            <select
              className="input"
              value={form.cabana}
              onChange={(e) => update({ cabana: e.target.value })}
            >
              {CABANAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Guest Name</label>
            <input
              required
              className="input"
              value={form.guestName}
              onChange={(e) => update({ guestName: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Contact Number</label>
            <input
              required
              className="input"
              value={form.contactNumber}
              onChange={(e) => update({ contactNumber: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Check-in Date</label>
            <input
              type="date"
              required
              className="input"
              value={form.checkInDate}
              onChange={(e) => update({ checkInDate: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Check-out Date</label>
            <input
              type="date"
              required
              className="input"
              value={form.checkOutDate}
              onChange={(e) => update({ checkOutDate: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Room Charge</label>
            <input
              type="number"
              min={0}
              step="0.01"
              required
              className="input"
              value={form.roomCharge}
              onChange={(e) => update({ roomCharge: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Advance Payment</label>
            <input
              type="number"
              min={0}
              step="0.01"
              className="input"
              value={form.advancePayment}
              onChange={(e) => update({ advancePayment: e.target.value })}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-black/[0.03] px-4 py-3.5 flex items-center justify-between">
          <span className="text-sm text-ink-muted">
            Balance (auto-calculated)
          </span>
          <span className="section-title">
            {formatCurrency(previewBalance)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Booking Source</label>
            <select
              className="input"
              value={form.bookingSource}
              onChange={(e) => update({ bookingSource: e.target.value })}
            >
              {BOOKING_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Reservation Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) => update({ status: e.target.value })}
            >
              {RESERVATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            to={isEdit ? `/reservations/${id}` : '/reservations'}
            className="btn-secondary"
          >
            Cancel
          </Link>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Reservation'}
          </button>
        </div>
      </form>
    </div>
  );
}
