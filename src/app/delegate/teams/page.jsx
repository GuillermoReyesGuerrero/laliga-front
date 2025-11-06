'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';

export default function TeamsPage() {
  return (
    <RoleGate allow={['delegate']}>
      <TeamsContent />
    </RoleGate>
  );
}

function TeamsContent() {
  const { token } = useAuth();
  const [teams, setTeams] = useState([]);
  const [form, setForm] = useState({ name: '', league_id: '', category_id: '' });
  const [msg, setMsg] = useState('');

  const load = () => {
    apiFetch('/teams', { token }).then(r => setTeams(r.items || [])).catch(() => setMsg('Error al cargar equipos'));
  };

  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await apiFetch('/teams', {
        method: 'POST', token, body: {
          name: form.name, league_id: Number(form.league_id), category_id: Number(form.category_id)
        }
      });
      setForm({ name: '', league_id: '', category_id: '' });
      load();
    } catch (e) {
      setMsg('No se pudo crear el equipo');
    }
  };

  return (
    <div>
      <h2>Mis equipos</h2>
      <form onSubmit={create} className="card">
        <div className="row">
          <input className="input" placeholder="Nombre del equipo" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="space" />
        <div className="row">
          <input className="input" placeholder="ID Liga" value={form.league_id} onChange={e => setForm({ ...form, league_id: e.target.value })} />
          <input className="input" placeholder="ID Categoría" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })} />
        </div>
        <div className="space" />
        <button className="btn">Crear equipo</button>
        {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
      </form>

      <div className="card">
        <ul>
          {teams.map(t => (
            <li key={t.id} className="row" style={{ justifyContent: 'space-between' }}>
              <span>#{t.id} — {t.name} (Liga {t.league_id}, Cat {t.category_id})</span>
              <div className="row">
                <a className="btn" href={`/delegate/teams/${t.id}/roster`}>Plantilla</a>
                <a className="btn" style={{ marginLeft: 8 }} href={`/delegate/teams/${t.id}/edit`}>Editar</a>
                <a className="btn" href="/delegate/players/new">+ Registrar jugador</a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
