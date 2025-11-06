'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const STATUS_OPTS = [
  { value: 'draft', label: 'Borrador' },
  { value: 'active', label: 'Activa' },
  { value: 'archived', label: 'Archivada' },
];

export default function AdminLeaguesPage() {
  return (
    <RoleGate allow={['admin']}>
      <LeaguesContent />
    </RoleGate>
  );
}

function LeaguesContent() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Form crear
  const [form, setForm] = useState({ name: '', season: '', rules_url: '', status: 'draft' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setMsg('');
    try {
      const r = await apiFetch('/leagues', { token });
      const items = Array.isArray(r) ? r : (r.items || []);
      setRows(items);
    } catch {
      setMsg('No se pudo cargar la lista de ligas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const createLeague = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setMsg('El nombre es requerido'); return; }
    setSaving(true); setMsg('');
    try {
      await apiFetch('/leagues', { method: 'POST', token, body: {
        name: form.name.trim(),
        season: form.season || null,
        rules_url: form.rules_url || null,
        status: form.status
      }});
      setForm({ name: '', season: '', rules_url: '', status: 'draft' });
      await load();
      setMsg('Liga creada');
    } catch {
      setMsg('No se pudo crear la liga');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('¿Eliminar esta liga? Esta acción no se puede deshacer.')) return;
    setMsg('');
    try {
      await apiFetch(`/leagues/${id}`, { method: 'DELETE', token });
      await load();
      setMsg('Liga eliminada');
    } catch {
      setMsg('No se pudo eliminar');
    }
  };

  return (
    <div>
      <h1>Ligas</h1>

      {/* Crear */}
      <form onSubmit={createLeague} className="card">
        <h3>Crear liga</h3>
        <div className="row">
          <input
            className="input"
            placeholder="Nombre de la liga"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space" />
        <div className="row">
          <input
            className="input"
            placeholder="Temporada (ej. Apertura 2025)"
            value={form.season}
            onChange={e => setForm({ ...form, season: e.target.value })}
          />
          <input
            className="input"
            placeholder="URL de reglamento (opcional)"
            value={form.rules_url}
            onChange={e => setForm({ ...form, rules_url: e.target.value })}
          />
          <select
            className="input"
            value={form.status}
            onChange={e => setForm({ ...form, status: e.target.value })}
          >
            {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button className="btn" disabled={saving}>{saving ? 'Guardando…' : 'Crear'}</button>
        </div>
        {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}
      </form>

      {/* Lista */}
      <div className="card">
        <h3>Listado</h3>
        {loading && <p>Cargando…</p>}
        {!loading && !rows.length && <p>No hay ligas creadas.</p>}
        {!!rows.length && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left' }}>
                <th style={{ padding: 8, borderBottom: '1px solid #eee' }}>ID</th>
                <th style={{ padding: 8, borderBottom: '1px solid #eee' }}>Nombre</th>
                <th style={{ padding: 8, borderBottom: '1px solid #eee' }}>Temporada</th>
                <th style={{ padding: 8, borderBottom: '1px solid #eee' }}>Estatus</th>
                <th style={{ padding: 8, borderBottom: '1px solid #eee' }}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(l => (
                <tr key={l.id}>
                  <td style={{ padding: 8 }}>{l.id}</td>
                  <td style={{ padding: 8 }}>
                    <div style={{ display:'flex', flexDirection:'column' }}>
                      <span><strong>{l.name}</strong></span>
                      {l.rules_url ? <a href={l.rules_url} target="_blank" rel="noreferrer">Reglamento</a> : <span style={{ color:'#9ca3af' }}>Sin reglamento</span>}
                    </div>
                  </td>
                  <td style={{ padding: 8 }}>{l.season || '—'}</td>
                  <td style={{ padding: 8 }}>{l.status}</td>
                  <td style={{ padding: 8, whiteSpace:'nowrap' }}>
                    <Link className="btn" href={`/admin/leagues/${l.id}/edit`}>Editar</Link>
                    <button className="btn" style={{ marginLeft: 8, background: '#991b1b' }} onClick={() => remove(l.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
