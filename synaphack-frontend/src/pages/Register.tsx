import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type RegisterResp = { token: string; user: { id: string; name: string; email: string; role: 'USER' | 'ADMIN' } };

export function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const body = {
      name: String(data.get('name') || ''),
      email: String(data.get('email') || ''),
      password: String(data.get('password') || ''),
    };
    try {
      const resp = await api<RegisterResp>('/auth/register', { method: 'POST', body: JSON.stringify(body) });
      login(resp.token, resp.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-sm mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Register</h1>
      {error && <p className="text-red-700">{error}</p>}
      <form className="grid gap-3" onSubmit={onSubmit}>
        <input name="name" placeholder="Name" className="border rounded px-3 py-2" required />
        <input name="email" type="email" placeholder="Email" className="border rounded px-3 py-2" required />
        <input name="password" type="password" placeholder="Password" className="border rounded px-3 py-2" required />
        <button className="rounded bg-blue-600 px-4 py-2 text-white">Create account</button>
      </form>
    </div>
  );
}
