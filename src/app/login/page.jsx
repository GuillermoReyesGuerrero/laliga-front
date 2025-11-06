'use client';
import { useState } from 'react';
import { loginRequest } from '@/lib/auth';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [username, setUser] = useState('');
  const [password, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const { login, user } = useAuth();
  const router = useRouter();

  if (user) router.replace('/');

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      const { token, user } = await loginRequest(username, password);
      login(token, user);
      router.replace('/');
    } catch (e) {
      setErr('Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '48px auto' }}>
      <h1>Entrar</h1>
      <form onSubmit={onSubmit} className="card">
        <label>Usuario</label>
        <input className="input" value={username} onChange={e=>setUser(e.target.value)} />
        <div className="space" />
        <label>Contraseña</label>
        <input className="input" type="password" value={password} onChange={e=>setPass(e.target.value)} />
        <div className="space" />
        <button className="btn" disabled={loading}>{loading ? 'Entrando…' : 'Entrar'}</button>
        {err && <p style={{ color: 'crimson' }}>{err}</p>}
      </form>
      <p style={{ color: '#6b7280' }}>Usa tu usuario delegado o el admin.</p>
    </div>
  );
}
