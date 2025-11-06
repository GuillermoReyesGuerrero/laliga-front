'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const GENDERS = [
  { value: '', label: 'Sin especificar' },
  { value: 'Varonil', label: 'Varonil' },
  { value: 'Femenil', label: 'Femenil' },
  { value: 'Mixto', label: 'Mixto' },
];

export default function AdminCategoriesPage() {
  return (
    <RoleGate allow={['admin']}>
      <CategoriesContent />
    </RoleGate>
  );
}

function CategoriesContent() {
  const { token } = useAuth();

  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Catálogo de ligas para el selector
  const [leagues, setLeagues] = useState([]);
  const leagueMap = useMemo(() => Object.fromEntries(leagues.map(l => [l.id, l])), [leagues]);

  // Form crear
  const [form, setForm] = useState({
    league_id: '',
    name: '',
    gender: '',
    age_limit: '',
    capacity: ''
  });
  const [saving, setSaving] = useState(false);

  const loadLeagues = async () => {
    try {
      const r = await apiFetch('/public/leagues');
      setLeagues(r.items || []);
    } catch {
      setLeagues([]);
    }
  };

  const load = async () => {
    setLoading(true); setMsg('');
    try {
      const r = await apiFetch('/categories', { token });
      const items = Array.isArray(r) ? r : (r.items || []);
      setRows(items);
    } catch {
      setMsg('No se pudo cargar la lista de categorías');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLeagues(); load(); /* eslint-disable-next-line */ }, []);

  const createCategory = async (e) => {
    e.preventDefault();
    if (!form.league_id) { setMsg('Selecciona una liga'); return; }
    if (!form.name.trim()) { setMsg('El nombre es requerido'); return; }
    setSaving(true); setMsg('');
    try {
      await apiFetch('/categories', {
        method: 'POST',
        token,
        body: {
          league_id: Number(form.league_id),
          name: form.name.trim(),
          gender: form.gender || null,
          age_limit: form.age_limit ? Number(form.age_limit) : null,
          capacity: form.capacity ? Number(form.capacity) : null
        }
      });
      setForm({ league_id: '', name: '', gender: '', age_limit: '', capacity: '' });
      await load();
      setMsg('Categoría creada');
    } catch {
      setMsg('No se pudo crear la categoría');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('¿Eliminar esta categoría?')) return;
    setMsg('');
    try {
      await apiFetch(`/categories/${id}`, { method: 'DELETE', token });
      await load();
      setMsg('Categoría eliminada');
    } catch {
      setMsg('No se pudo eliminar');
    }
  };

  return (
    <div>
      <h1>Categorías</h1>

      {/* Crear */}
      <form onSubmit={createCategory} className="card">
        <h3>Crear categoría</h3>
        <div className="row">
          <select
            className="input"
            value={form.league_id}
            onChange={e => setForm({ ...form, league_id: e.target.value })}
          >
            <option value="">Selecciona liga</option>
            {leagues.map(l => (
              <option key={l.id} value={l.id}>
                {l.name}{l.season ? ` — ${l.season}` : ''}
              </option>
            ))}
          </select>

          <input
            className="input"
            placeholder="Nombre de la categoría"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />

          <select
            className="input"
            value={form.gender}
            onChange={e => setForm({ ...form, gender: e.target.value })}
          >
            {GENDERS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
          </select>
        </div>

        <div className="space" />
        <div className="row">
          <input
            className="input"
            placeholder="Límite de edad (opcional)"
            value={form.age_limit}
            onChange={e => setForm({ ...form, age_limit: e.target.value.replace(/\D/g, '') })}
          />
          <input
            className="input"
            placeholder="Cupo de equipos (opcional)"
            value={form.capacity}
            onChange={e => setForm({ ...form, capacity: e.target.value.replace(/\D/g, '') })}
          />
          <button className="btn" disabled={saving}>{saving ? 'Guardando…' : 'Crear'}</button>
        </div>

        {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}
      </form>

      {/* Lista */}
      <div className="card">
        <h3>Listado</h3>
        {loading && <p>Cargando…</p>}
        {!loading && !rows.length && <p>No hay categorías aún.</p>}
        {!!rows.length && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign:'left' }}>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>ID</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Liga</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Nombre</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Género</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Edad</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Cupo</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(c => (
                <tr key={c.id}>
                  <td style={{ padding:8 }}>{c.id}</td>
                  <td style={{ padding:8 }}>
                    {leagueMap[c.league_id]?.name || `Liga #${c.league_id}`}
                    {leagueMap[c.league_id]?.season ? ` — ${leagueMap[c.league_id].season}` : ''}
                  </td>
                  <td style={{ padding:8 }}><strong>{c.name}</strong></td>
                  <td style={{ padding:8 }}>{c.gender || '—'}</td>
                  <td style={{ padding:8 }}>{c.age_limit ?? '—'}</td>
                  <td style={{ padding:8 }}>{c.capacity ?? '—'}</td>
                  <td style={{ padding:8, whiteSpace:'nowrap' }}>
                    <Link className="btn" href={`/admin/categories/${c.id}/edit`}>Editar</Link>
                    <button className="btn" style={{ marginLeft: 8, background:'#991b1b' }} onClick={() => remove(c.id)}>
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
