'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  return (
    <RoleGate allow={['admin']}>
      <AdminContent />
    </RoleGate>
  );
}

function AdminContent() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    apiFetch('/users', { token }).then(r => setUsers(r.items || [])).catch(()=>setErr('Error cargando usuarios'));
  }, [token]);

  return (
    <div>
      <h1>Panel Admin</h1>
      <div className="card">
        <h3>Usuarios</h3>
        {err && <p style={{ color:'crimson' }}>{err}</p>}
        <ul>
          {users.map(u => (
            <li key={u.id}>{u.username} — {u.role} {u.active ? '' : '(inactivo)'}</li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h3>Accesos rápidos</h3>
        <ul>
          <li>CRUD Ligas/Categorías (puedes agregar páginas aquí)</li>
          <li>Programar Partidos</li>
          <li>Revisar Standings</li>
          <li><a href="/admin/leagues">Ligas</a></li>
          <li><a href="/admin/categories">Categorías</a></li>
          <li><a href="/admin/matches">Programar partidos</a></li>
          <li><a href="/admin/venues">Sedes</a></li>
          <li><a href="/public/today">Jornada de hoy</a></li>
        </ul>
      </div>
    </div>
  );
}
