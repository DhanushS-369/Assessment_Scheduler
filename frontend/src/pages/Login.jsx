import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(username, password);
    if (success) {
      const role = localStorage.getItem('role');
      if (role === 'admin') navigate('/admin');
      if (role === 'rep') navigate('/rep');
    } else {
      alert('Login failed. Please check credentials.');
    }
  };

  return (
    <div className="flex h-[70vh] items-center justify-center">
      <div className="card w-full max-w-sm px-6 py-10 sm:px-10 border-t-4 border-blue-600">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight text-center mb-1">Sign in</h2>
        <p className="text-sm text-gray-500 text-center mb-8">Access the scheduling portal</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="label-text">Username</label>
            <input 
              type="text" 
              className="input-field" 
              required
              value={username} onChange={e => setUsername(e.target.value)} 
            />
          </div>
          <div>
            <label className="label-text">Password</label>
            <input 
              type="password" 
              className="input-field" 
              required
              value={password} onChange={e => setPassword(e.target.value)} 
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
