import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { expensesApi } from '../api/resources';
import { EXPENSE_CATEGORIES, Expense } from '../types';
import { formatCurrency, formatDate, toDateInputValue } from '../lib/format';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(toDateInputValue(new Date()));
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    expensesApi
      .list({ category: categoryFilter || undefined })
      .then(setExpenses)
      .finally(() => setLoading(false));
  };

  useEffect(load, [categoryFilter]);

  const total = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await expensesApi.create({
        category,
        description: description || undefined,
        amount: Number(amount) || 0,
        date,
        notes: notes || undefined,
      });
      toast.success('Expense recorded');
      setDescription('');
      setAmount('');
      setNotes('');
      setShowForm(false);
      load();
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message?.toString() || 'Could not add expense'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await expensesApi.remove(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">
            Record cabana, restaurant and general business expenses.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          <Plus size={16} /> Add Expense
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card grid grid-cols-2 gap-4">
          <div>
            <label className="label">Category</label>
            <select
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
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
            <label className="label">Description</label>
            <input
              className="input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Monthly grocery restock"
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
          <div>
            <label className="label">Notes</label>
            <input
              className="input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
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
              Save Expense
            </button>
          </div>
        </form>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <select
            className="input w-auto"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <p className="text-sm text-ink-muted">
            Total:{' '}
            <span className="font-semibold text-ink">
              {formatCurrency(total)}
            </span>
          </p>
        </div>

        {loading ? (
          <p className="text-sm text-ink-faint py-8 text-center">Loading…</p>
        ) : expenses.length === 0 ? (
          <p className="text-sm text-ink-faint py-8 text-center">
            No expenses recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-black/[0.05]">
            {expenses.map((e) => (
              <div
                key={e._id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink">
                    {e.category}
                  </p>
                  {e.description && (
                    <p className="text-xs text-ink-muted">{e.description}</p>
                  )}
                  <p className="text-xs text-ink-faint">
                    {formatDate(e.date)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="section-title">
                    {formatCurrency(e.amount)}
                  </span>
                  <button
                    onClick={() => handleDelete(e._id)}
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
    </div>
  );
}
