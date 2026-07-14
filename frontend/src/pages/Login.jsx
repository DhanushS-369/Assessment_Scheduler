import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('Please fill in all fields.');
      return;
    }
    setLoading(true);
    const t = toast.loading('Signing in...');
    const success = await login(username, password);
    setLoading(false);
    if (success) {
      toast.success('Welcome back!', { id: t });
      const role = localStorage.getItem('role');
      if (role === 'admin') navigate('/admin');
      else if (role === 'rep') navigate('/rep');
    } else {
      toast.error('Invalid username or password.', { id: t });
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="h-12 w-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mb-4 shadow-md">
          AS
        </div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">AssessScheduler</h1>
        <p className="text-sm text-gray-500 mt-1">CSE Department Portal</p>
      </div>

      {/* Card */}
      <div className="card px-8 py-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Sign in to your account</h2>
        <p className="text-sm text-gray-500 mb-7">Enter your credentials to continue.</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="label-text">Username</label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              required
              className="input-field"
              placeholder="admin or rep_y2_n"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password" className="label-text">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-2"
          >
            {loading ? <><Loader2 className="animate-spin h-4 w-4 mr-2" /> Signing in…</> : 'Sign in'}
          </button>
        </form>
      </div>

      <p className="text-center mt-6 text-sm text-gray-500">
        <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">← Back to Timetable</Link>
      </p>
    </div>
  );
}
