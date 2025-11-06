'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

const GENDERS = [
  { value: '', label: 'Sin especificar' },
  { value: 'Varonil', label: 'Varonil' },
  { value: 'Femenil', label: 'Femenil' },
  { value: 'Mixto', label: 'Mixto' },
];

export default function EditCategoryPage() {
  return (
    <RoleGate allow={['admin']}>
      <EditCategoryContent />
    </RoleGate>
  );
}

function EditCategoryContent() {
  const { token } = useAuth();
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({
    league_id: '',
    name: '',
    gender: '',
    age_limit: '',
    capacity: '',
  });
  const [leagues, setLeagues] = useState([]);
  const leagueOptions = useMemo(() => leagues.map(l => ({
    value: String(l.id),
    label: `${l.name}${l.season ? ` — ${l.season}` : ''}`
  })), [leagues]);

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadLeagues = async () => {
    try {
      const r = await apiFetch('/public/leagues');
      setLeagues(r.items || []);
    } catch {
      setLeagues([]);
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true); setMsg('');
      try {
        await loadLeagues();
        const c = await apiFetch(`/categories/${id}`, { token });
        setForm({
          league_id: String(c.league_id || ''),
          name: c.name || '',
          gender: c.gender || '',
          age_limit: c.age_limit ?? '',
          capacity: c.capacity ?? '',
        });
      } catch {
        setMsg('No se pudo cargar la categoría');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id, token]);

  const save = async (e) => {
    e.preventDefault();
    if (!form.league_id) { setMsg('Selecciona una liga'); return; }
    if (!form.name.trim()) { setMsg('El nombre es requerido'); return; }
    setMsg('');
    try {
      await apiFetch(`/categories/${id}`, {
        method: 'PATCH',
        token,
        body: {
          league_id: Number(form.league_id),
          name: form.name.trim(),
          gender: form.gender || null,
          age_limit: form.age_limit !== '' ? Number(form.age_limit) : null,
          capacity: form.capacity !== '' ? Number(form.capacity) : null,
        }
      });
      setMsg('Categoría actualizada');
      router.push('/admin/categories');
    } catch {
      setMsg('No se pudo guardar');
    }
  };

  return (
    <div>
      <button className="btn" onClick={() => router.push('/admin/categories')}>← Categorías</button>
      <div className="space" />
      <h1>Editar categoría</h1>
      {loading && <p>Cargando…</p>}
      {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

      {!loading && (
        <form onSubmit={save} className="card">
          <div className="row">
            <label style={{ minWidth: 140 }}>Liga</label>
            <select
              className="input"
              value={form.league_id}
              onChange={e => setForm({ ...form, league_id: e.target.value })}
            >
              <option value="">Selecciona liga</option>
              {leagueOptions.map(l => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 140 }}>Nombre</label>
            <input className="input" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })}/>
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 140 }}>Género</label>
            <select className="input" value={form.gender} onChange={e=>setForm({ ...form, gender: e.target.value })}>
              {GENDERS.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 140 }}>Límite de edad</label>
            <input
              className="input"
              placeholder="Ej. 18"
              value={form.age_limit}
              onChange={e=>setForm({ ...form, age_limit: e.target.value.replace(/\D/g,'') })}
            />
          </div>

          <div className="space" />

          <div className="row">
            <label style={{ minWidth: 140 }}>Cupo</label>
            <input
              className="input"
              placeholder="Número de equipos"
              value={form.capacity}
              onChange={e=>setForm({ ...form, capacity: e.target.value.replace(/\D/g,'') })}
            />
          </div>

          <div className="space" />
          <button className="btn">Guardar cambios</button>
        </form>
      )}
    </div>
  );
}
