import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { reservationsApi } from '../../api/resources';
import {
  CABANAS,
  Reservation,
  RESERVATION_STATUSES,
} from '../../types';
import { formatCurrency, formatDate } from '../../lib/format';
import { StatusBadge } from '../../components/StatusBadge';

export default function ReservationsList() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [cabana, setCabana] = useState('');

  const load = () => {
    setLoading(true);
    reservationsApi
      .list({
        search: search || undefined,
        status: status || undefined,
        cabana: cabana || undefined,
      })
      .then(setReservations)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timeout = setTimeout(load, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, cabana]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">
            Reservations
          </h1>
          <p className="page-subtitle">
            Manage bookings from reservation through check-out.
          </p>
        </div>
        <Link to="/reservations/new" className="btn-primary">
          <Plus size={16} /> New Reservation
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
            />
            <input
              className="input pl-9"
              placeholder="Search guest, contact, reservation no."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-auto"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {RESERVATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            className="input w-auto"
            value={cabana}
            onChange={(e) => setCabana(e.target.value)}
          >
            <option value="">All cabanas</option>
            {CABANAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-ink-faint py-8 text-center">Loading…</p>
        ) : reservations.length === 0 ? (
          <p className="text-sm text-ink-faint py-8 text-center">
            No reservations found.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-ink-faint border-b border-black/[0.06]">
                  <th className="px-6 py-2 font-medium">Reservation</th>
                  <th className="px-6 py-2 font-medium">Guest</th>
                  <th className="px-6 py-2 font-medium">Cabana</th>
                  <th className="px-6 py-2 font-medium">Check-in</th>
                  <th className="px-6 py-2 font-medium">Check-out</th>
                  <th className="px-6 py-2 font-medium text-right">
                    Balance
                  </th>
                  <th className="px-6 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr
                    key={r._id}
                    className="border-b border-black/[0.04] last:border-0 hover:bg-black/[0.03] cursor-pointer"
                  >
                    <td className="px-6 py-3">
                      <Link
                        to={`/reservations/${r._id}`}
                        className="text-brand-600 font-medium hover:underline"
                      >
                        {r.reservationNo}
                      </Link>
                    </td>
                    <td className="px-6 py-3">
                      <p className="text-ink font-medium">
                        {r.guestName}
                      </p>
                      <p className="text-xs text-ink-faint">
                        {r.contactNumber}
                      </p>
                    </td>
                    <td className="px-6 py-3 text-ink-muted">{r.cabana}</td>
                    <td className="px-6 py-3 text-ink-muted">
                      {formatDate(r.checkInDate)}
                    </td>
                    <td className="px-6 py-3 text-ink-muted">
                      {formatDate(r.checkOutDate)}
                    </td>
                    <td className="px-6 py-3 text-right text-ink">
                      {formatCurrency(r.balance)}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
