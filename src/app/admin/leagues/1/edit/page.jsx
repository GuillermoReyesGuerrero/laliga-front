'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

const STATUS_OPTS = [
  { value: 'draft', label: 'Borrador' },
  { value: 'active', label: 'Activa' },
  { value: 'archived', label: 'Archivada' },
];

export default function EditLeaguePage() {
  return (
    <RoleGate allow={['admin']}>
      <EditLeagueContent />
    </RoleGate>
  );
}

function EditLeagueContent() {
  const { token } = useAuth();
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({ name: '', season: '', rules_url: '', status: 'draft' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true); setMsg('');
      try {
        const l = await apiFetch(`/leagues/${id}`, { token });
        setForm({
          name: l.name || '',
          season: l.season || '',
          rules_url: l.rules_url || '',
          status: l.status || 'draft'
        });
      } catch {
        setMsg('No se pudo cargar la liga');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id, token]);

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setMsg('El nombre es requerido'); return; }
    setMsg('');
    try {
      await apiFetch(`/leagues/${id}`, {
        method: 'PATCH',
        token,
        body: {
          name: form.name.trim(),
          season: form.season || null,
          rules_url: form.rules_url || null,
          status: form.status
        }
      });
      setMsg('Liga actualizada');
      router.push('/admin/leagues');
    } catch {
      setMsg('No se pudo guardar');
    }
  };

  return (
    <div>
      <button className="btn" onClick={() => router.push('/admin/leagues')}>← Ligas</button>
      <div className="space" />
      <h1>Editar liga</h1>
      {loading && <p>Cargando…</p>}
      {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

      {!loading && (
        <form onSubmit={save} className="card">
          <div className="row">
            <label style={{ minWidth: 120 }}>Nombre</label>
            <input className="input" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })}/>
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 120 }}>Temporada</label>
            <input className="input" placeholder="Apertura 2025" value={form.season} onChange={e=>setForm({ ...form, season: e.target.value })}/>
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 120 }}>URL Reglamento</label>
            <input className="input" placeholder="https://..." value={form.rules_url} onChange={e=>setForm({ ...form, rules_url: e.target.value })}/>
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 120 }}>Estatus</label>
            <select className="input" value={form.status} onChange={e=>setForm({ ...form, status: e.target.value })}>
              {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div className="space" />
          <button className="btn">Guardar cambios</button>
        </form>
      )}
    </div>
  );
}
