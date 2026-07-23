import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck2,
  CalendarClock,
  DoorOpen,
  TrendingUp,
} from 'lucide-react';
import { reportsApi, reservationsApi } from '../api/resources';
import { MonthlyReport, Reservation } from '../types';
import { formatCurrency, formatDate } from '../lib/format';
import { StatusBadge } from '../components/StatusBadge';

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: any;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="card card-hover flex items-center gap-4">
      <div
        className="h-11 w-11 rounded-xl flex items-center justify-center bg-black/[0.03]"
      >
        <Icon size={19} strokeWidth={2} style={{ color: accent }} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          {label}
        </p>
        <p className="text-2xl font-semibold text-ink tracking-tight mt-0.5">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [inHouse, setInHouse] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    Promise.all([
      reportsApi.monthly(now.getFullYear(), now.getMonth() + 1),
      reservationsApi.list({ status: 'Checked In' }),
    ])
      .then(([reportData, reservations]) => {
        setReport(reportData);
        setInHouse(reservations);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Overview for{' '}
          {new Date().toLocaleDateString('en-GB', {
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      {loading ? (
        <p className="text-ink-faint text-sm">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={CalendarCheck2}
              label="Reservations this month"
              value={String(report?.reservationReport.totalReservations ?? 0)}
              accent="#3e8e7b"
            />
            <StatCard
              icon={DoorOpen}
              label="Currently checked in"
              value={String(inHouse.length)}
              accent="#2563eb"
            />
            <StatCard
              icon={CalendarClock}
              label="Check-outs this month"
              value={String(report?.reservationReport.totalCheckOuts ?? 0)}
              accent="#d97706"
            />
            <StatCard
              icon={TrendingUp}
              label="Net revenue this month"
              value={formatCurrency(report?.netRevenue)}
              accent="#0f766e"
            />
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Guests currently in-house</h2>
              <Link
                to="/reservations"
                className="text-sm text-brand-600 hover:text-brand-700 font-medium transition-colors"
              >
                View all reservations →
              </Link>
            </div>
            {inHouse.length === 0 ? (
              <p className="text-sm text-ink-faint">
                No guests currently checked in.
              </p>
            ) : (
              <div className="divide-y divide-black/[0.05]">
                {inHouse.map((r) => (
                  <Link
                    key={r._id}
                    to={`/reservations/${r._id}`}
                    className="flex items-center justify-between py-3 hover:bg-black/[0.02] -mx-2.5 px-2.5 rounded-xl transition-colors duration-200"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {r.guestName}{' '}
                        <span className="text-ink-faint font-normal">
                          · {r.reservationNo}
                        </span>
                      </p>
                      <p className="text-xs text-ink-muted">
                        {r.cabana} · Check-out {formatDate(r.checkOutDate)}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
