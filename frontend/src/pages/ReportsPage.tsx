import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { reportsApi } from '../api/resources';
import { MonthlyReport } from '../types';
import { formatCurrency } from '../lib/format';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="section-title">{value}</span>
    </div>
  );
}

export default function ReportsPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportsApi
      .monthly(year, month)
      .then(setReport)
      .finally(() => setLoading(false));
  }, [year, month]);

  const chartData = report
    ? [
        { name: 'Room', value: report.revenueReport.roomRevenue },
        { name: 'Restaurant', value: report.revenueReport.restaurantRevenue },
        { name: 'Additional', value: report.revenueReport.additionalCharges },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">
            Monthly Reports
          </h1>
          <p className="page-subtitle">
            Reservation activity, revenue, commissions and net revenue.
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="input w-auto"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTH_NAMES.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            className="input w-auto"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {Array.from({ length: 6 }, (_, i) => now.getFullYear() - 3 + i).map(
              (y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {loading || !report ? (
        <p className="text-sm text-ink-faint">Loading…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card">
              <h2 className="text-sm font-semibold text-ink mb-2">
                Reservation Report
              </h2>
              <StatRow
                label="Total Reservations"
                value={String(report.reservationReport.totalReservations)}
              />
              <StatRow
                label="Total Check-ins"
                value={String(report.reservationReport.totalCheckIns)}
              />
              <StatRow
                label="Total Check-outs"
                value={String(report.reservationReport.totalCheckOuts)}
              />
            </div>

            <div className="card">
              <h2 className="text-sm font-semibold text-ink mb-2">
                Commission Report
              </h2>
              <StatRow
                label="Room Commissions"
                value={formatCurrency(
                  report.commissionReport.totalRoomCommissions
                )}
              />
              <StatRow
                label="Restaurant Commissions"
                value={formatCurrency(
                  report.commissionReport.totalRestaurantCommissions
                )}
              />
              <StatRow
                label="Total Commissions"
                value={formatCurrency(
                  report.commissionReport.totalCommissions
                )}
              />
            </div>

            <div className="card bg-ink text-white border-black/0">
              <h2 className="text-sm font-semibold mb-2 text-white/60">
                Net Revenue
              </h2>
              <p className="text-3xl font-semibold tracking-tight mt-4">
                {formatCurrency(report.netRevenue)}
              </p>
              <p className="text-xs text-white/50 mt-2">
                Gross Revenue − Total Commissions
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm">
                <span className="text-white/60">Total Expenses</span>
                <span className="font-semibold">
                  {formatCurrency(report.totalExpenses)}
                </span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-ink mb-1">
              Revenue Report
            </h2>
            <p className="text-xs text-ink-faint mb-4">
              Gross Revenue:{' '}
              <span className="font-semibold text-ink-light">
                {formatCurrency(report.revenueReport.grossRevenue)}
              </span>
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Bar dataKey="value" fill="#3e8e7b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
