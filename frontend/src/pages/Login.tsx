import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(username, password);
      navigate('/', { replace: true });
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || 'Invalid username or password'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(600px circle at 50% 0%, rgba(62,142,123,0.10), transparent 60%)',
        }}
      />
      <div className="w-full max-w-sm relative animate-fadeIn">
        <div className="flex flex-col items-center mb-10">
          <div className="h-14 w-14 rounded-2xl bg-ink flex items-center justify-center text-white mb-5 shadow-elevated">
            <Receipt size={26} strokeWidth={2} />
          </div>
          <h1 className="text-[26px] font-semibold text-ink tracking-tight">
            Cabana Billing
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Sign in to manage your resort
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white/80 backdrop-blur-xl border border-black/[0.06] shadow-elevated p-7 space-y-5"
        >
          <div>
            <label className="label" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn-primary w-full mt-2"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="text-center text-xs text-ink-faint mt-6">
          Cabana Billing · Resort management
        </p>
      </div>
    </div>
  );
}
