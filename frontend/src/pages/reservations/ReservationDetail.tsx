import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { reservationsApi } from '../../api/resources';
import { FinalBillBreakdown, Reservation } from '../../types';
import { formatCurrency, formatDate } from '../../lib/format';
import { StatusBadge } from '../../components/StatusBadge';
import { RestaurantBillsSection } from './sections/RestaurantBillsSection';
import { AdditionalChargesSection } from './sections/AdditionalChargesSection';
import { CommissionsSection } from './sections/CommissionsSection';
import { FinalBillSection } from './sections/FinalBillSection';

export default function ReservationDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [finalBill, setFinalBill] = useState<FinalBillBreakdown | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    return Promise.all([
      reservationsApi.get(id),
      reservationsApi.finalBill(id),
    ]).then(([r, fb]) => {
      setReservation(r);
      setFinalBill(fb);
    });
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load()?.finally(() => setLoading(false));
  }, [load]);

  const refreshFinalBill = () => {
    if (!id) return;
    reservationsApi.finalBill(id).then(setFinalBill);
  };

  const runAction = async (
    action: () => Promise<Reservation>,
    successMessage: string
  ) => {
    setActionLoading(true);
    try {
      const updated = await action();
      setReservation(updated);
      toast.success(successMessage);
    } catch (err: any) {
      toast.error(err?.response?.data?.message?.toString() || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!window.confirm('Delete this reservation? This cannot be undone.')) {
      return;
    }
    await reservationsApi.remove(id);
    toast.success('Reservation deleted');
    navigate('/reservations');
  };

  if (loading || !reservation) {
    return <p className="text-sm text-ink-faint">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/reservations"
          className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink-light mb-3"
        >
          <ArrowLeft size={14} /> Back to reservations
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="page-title">
                {reservation.guestName}
              </h1>
              <StatusBadge status={reservation.status} />
            </div>
            <p className="page-subtitle">
              {reservation.reservationNo} · {reservation.cabana} ·{' '}
              {reservation.contactNumber}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/reservations/${reservation._id}/edit`}
              className="btn-secondary text-sm"
            >
              <Pencil size={14} /> Edit
            </Link>
            <button
              onClick={handleDelete}
              className="btn-danger text-sm"
              title="Delete reservation"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {reservation.status === 'Pending' && (
            <button
              className="btn-primary text-sm"
              disabled={actionLoading}
              onClick={() =>
                runAction(
                  () => reservationsApi.confirm(reservation._id),
                  'Reservation confirmed'
                )
              }
            >
              Confirm Reservation
            </button>
          )}
          {(reservation.status === 'Pending' ||
            reservation.status === 'Confirmed') && (
            <button
              className="btn-primary text-sm"
              disabled={actionLoading}
              onClick={() =>
                runAction(
                  () => reservationsApi.checkIn(reservation._id),
                  'Guest checked in'
                )
              }
            >
              Check In
            </button>
          )}
          {reservation.status === 'Checked In' && (
            <button
              className="btn-primary text-sm"
              disabled={actionLoading}
              onClick={() =>
                runAction(
                  () => reservationsApi.checkOut(reservation._id),
                  'Guest checked out'
                )
              }
            >
              Check Out
            </button>
          )}
          {reservation.status !== 'Checked Out' &&
            reservation.status !== 'Cancelled' && (
              <button
                className="btn-secondary text-sm"
                disabled={actionLoading}
                onClick={() =>
                  runAction(
                    () => reservationsApi.cancel(reservation._id),
                    'Reservation cancelled'
                  )
                }
              >
                Cancel Reservation
              </button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-sm font-semibold text-ink mb-4">
              Reservation Details
            </h2>
            <dl className="grid grid-cols-2 gap-y-4 text-sm">
              <div>
                <dt className="text-ink-faint text-xs">Reservation Date</dt>
                <dd className="text-ink font-medium">
                  {formatDate(reservation.reservationDate)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint text-xs">Booking Source</dt>
                <dd className="text-ink font-medium">
                  {reservation.bookingSource}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint text-xs">Check-in Date</dt>
                <dd className="text-ink font-medium">
                  {formatDate(reservation.checkInDate)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint text-xs">Check-out Date</dt>
                <dd className="text-ink font-medium">
                  {formatDate(reservation.checkOutDate)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint text-xs">Room Charge</dt>
                <dd className="text-ink font-medium">
                  {formatCurrency(reservation.roomCharge)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint text-xs">Advance Payment</dt>
                <dd className="text-ink font-medium">
                  {formatCurrency(reservation.advancePayment)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-faint text-xs">
                  Balance (Room only)
                </dt>
                <dd className="text-ink font-medium">
                  {formatCurrency(reservation.balance)}
                </dd>
              </div>
            </dl>
          </div>

          <RestaurantBillsSection
            reservationId={reservation._id}
            onChange={refreshFinalBill}
          />
          <AdditionalChargesSection
            reservationId={reservation._id}
            onChange={refreshFinalBill}
          />
          <CommissionsSection
            reservationId={reservation._id}
            defaultBookingSource={reservation.bookingSource}
            onChange={refreshFinalBill}
          />
        </div>

        <div className="space-y-6">
          {finalBill && <FinalBillSection bill={finalBill} />}
        </div>
      </div>
    </div>
  );
}
