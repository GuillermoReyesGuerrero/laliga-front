'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';

export default function EditTeamPage() {
  const { teamId } = useParams();
  const { token } = useAuth();
  const router = useRouter();

  const [team, setTeam] = useState(null);
  const [form, setForm] = useState({ name: '', league_id: '', category_id: '' });

  const [leagues, setLeagues] = useState([]); // <- LIGAS PÚBLICAS
  const [cats, setCats] = useState([]);       // <- CATEGORÍAS DE LA LIGA SELECCIONADA

  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Cargar catálogos públicos (ligas)
  const loadLeagues = async () => {
    try {
      const r = await apiFetch('/public/leagues');
      setLeagues(r.items || []);
    } catch {
      setLeagues([]);
    }
  };

  // Cargar categorías de una liga
  const loadCategories = async (leagueId) => {
    if (!leagueId) { setCats([]); return; }
    try {
      const r = await apiFetch(`/public/leagues/${leagueId}/categories`);
      setCats(r.items || []);
    } catch {
      setCats([]);
    }
  };

  // Cargar datos del equipo + catálogos
  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      setMsg('');
      try {
        await loadLeagues();
        const t = await apiFetch(`/teams/${teamId}`, { token });
        setTeam(t);

        const league_id = t.league_id || '';
        const category_id = t.category_id || '';

        setForm({
          name: t.name || '',
          league_id,
          category_id,
        });

        await loadCategories(league_id);
      } catch (e) {
        setMsg('No se pudo cargar el equipo');
      } finally {
        setLoading(false);
      }
    }
    if (teamId) loadAll();
  }, [teamId, token]);

  // Cambiar liga → refrescar categorías y limpiar categoría seleccionada
  const onChangeLeague = async (league_id) => {
    setForm(f => ({ ...f, league_id, category_id: '' }));
    await loadCategories(league_id);
  };

  const save = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const body = {
        name: form.name || null,
        league_id: form.league_id ? Number(form.league_id) : null,
        category_id: form.category_id ? Number(form.category_id) : null,
      };
      await apiFetch(`/teams/${teamId}`, { method: 'PATCH', token, body });
      setMsg('Equipo actualizado');
      router.push('/delegate/teams');
    } catch {
      setMsg('No se pudo guardar los cambios');
    }
  };

  return (
    <div>
      <button className="btn" onClick={() => router.push('/delegate/teams')}>← Mis equipos</button>
      <div className="space" />
      <h1>Editar equipo</h1>
      {loading && <p>Cargando…</p>}
      {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

      {!loading && team && (
        <form onSubmit={save} className="card">
          {/* Nombre */}
          <div className="row">
            <label style={{minWidth:120}}>Nombre</label>
            <input
              className="input"
              value={form.name}
              onChange={e=>setForm({...form, name: e.target.value})}
              placeholder="Nombre del equipo"
            />
          </div>

          <div className="space" />

          {/* Selector de Liga */}
          <div className="row">
            <label style={{minWidth:120}}>Liga</label>
            <select
              className="input"
              value={form.league_id}
              onChange={e=>onChangeLeague(e.target.value)}
            >
              <option value="">Selecciona liga</option>
              {leagues.map(l => (
                <option key={l.id} value={l.id}>
                  {l.name}{l.season ? ` — ${l.season}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="space" />

          {/* Selector de Categoría (dependiente de Liga) */}
          <div className="row">
            <label style={{minWidth:120}}>Categoría</label>
            <select
              className="input"
              value={form.category_id}
              onChange={e=>setForm({...form, category_id: e.target.value})}
              disabled={!form.league_id || !cats.length}
            >
              <option value="">{!form.league_id ? 'Selecciona una liga primero' : (cats.length ? 'Selecciona' : 'Sin categorías')}</option>
              {cats.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space" />
          <button className="btn">Guardar cambios</button>
        </form>
      )}
    </div>
  );
}
