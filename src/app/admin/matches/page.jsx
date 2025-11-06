'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

const STATUS = [
  { value: 'programado', label: 'Programado' },
  { value: 'en_juego',   label: 'En juego' },
  { value: 'finalizado', label: 'Finalizado' },
];

export default function AdminMatchesPage() {
  return (
    <RoleGate allow={['admin']}>
      <MatchesContent />
    </RoleGate>
  );
}

function MatchesContent() {
  const { token } = useAuth();

  // Filtros
  const [leagues, setLeagues] = useState([]);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({ league_id: '', category_id: '' });

  // Data
  const [teams, setTeams] = useState([]);
  const [venues, setVenues] = useState([]);
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Form crear partido
  const [form, setForm] = useState({
    league_id: '',
    category_id: '',
    home_team_id: '',
    away_team_id: '',
    venue_id: '',
    starts_at: '',
    referee_name: '',
  });
  const [saving, setSaving] = useState(false);

  const canCreate = useMemo(() =>
    form.league_id && form.category_id && form.home_team_id && form.away_team_id && form.home_team_id !== form.away_team_id
  , [form]);

  // Cargar catálogos
  const loadLeagues = async () => {
    try {
      const r = await apiFetch('/public/leagues');
      setLeagues(r.items || []);
    } catch { setLeagues([]); }
  };
  const loadCategories = async (leagueId) => {
    if (!leagueId) { setCats([]); return; }
    try {
      const r = await apiFetch(`/public/leagues/${leagueId}/categories`);
      setCats(r.items || []);
    } catch { setCats([]); }
  };
  const loadTeams = async (league_id, category_id) => {
    if (!league_id || !category_id) { setTeams([]); return; }
    try {
      const qs = `?league_id=${league_id}&category_id=${category_id}`;
      const r = await apiFetch(`/teams${qs}`, { token });
      setTeams(r.items || []);
    } catch { setTeams([]); }
  };
  const loadVenues = async () => {
    try {
      const r = await apiFetch('/venues', { token });
      setVenues(r.items || r); // tu endpoint devuelve items
    } catch { setVenues([]); }
  };
  const loadMatches = async (f = filters) => {
    setLoading(true); setMsg('');
    try {
      const qs = new URLSearchParams();
      if (f.league_id) qs.append('league_id', f.league_id);
      if (f.category_id) qs.append('category_id', f.category_id);
      const r = await apiFetch(`/matches${qs.toString() ? `?${qs}` : ''}`, { token });
      setRows(r.items || []);
    } catch {
      setMsg('No se pudo cargar la jornada');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeagues();
    loadVenues();
    loadMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cuando cambie liga/categoría en filtros => recargar matches y catálogos dependientes
  const onFilterLeague = async (league_id) => {
    const f = { league_id, category_id: '' };
    setFilters(f);
    await loadCategories(league_id);
    setTeams([]);
    loadMatches(f);
  };
  const onFilterCategory = async (category_id) => {
    const f = { ...filters, category_id };
    setFilters(f);
    await loadTeams(filters.league_id, category_id);
    loadMatches(f);
  };

  // Crear partido
  const onFormLeague = async (league_id) => {
    setForm(s => ({ ...s, league_id, category_id: '', home_team_id: '', away_team_id: '' }));
    await loadCategories(league_id);
    setTeams([]);
  };
  const onFormCategory = async (category_id) => {
    const league_id = form.league_id;
    setForm(s => ({ ...s, category_id, home_team_id: '', away_team_id: '' }));
    await loadTeams(league_id, category_id);
  };
  const createMatch = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!canCreate) { setMsg('Completa liga, categoría y equipos (no repetidos)'); return; }
    setSaving(true);
    try {
      await apiFetch('/matches', {
        method: 'POST',
        token,
        body: {
          league_id: Number(form.league_id),
          category_id: Number(form.category_id),
          home_team_id: Number(form.home_team_id),
          away_team_id: Number(form.away_team_id),
          venue_id: form.venue_id ? Number(form.venue_id) : null,
          starts_at: form.starts_at || null,
          referee_name: form.referee_name || null,
        }
      });
      setForm({ league_id:'', category_id:'', home_team_id:'', away_team_id:'', venue_id:'', starts_at:'', referee_name:'' });
      await loadMatches(filters);
      setMsg('Partido programado');
    } catch {
      setMsg('No se pudo crear el partido');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('¿Eliminar este partido?')) return;
    setMsg('');
    try {
      await apiFetch(`/matches/${id}`, { method: 'DELETE', token });
      await loadMatches(filters);
      setMsg('Partido eliminado');
    } catch {
      setMsg('No se pudo eliminar');
    }
  };

  return (
    <div>
      <h1>Programación de partidos</h1>

      {/* Filtros */}
      <div className="card">
        <h3>Filtros</h3>
        <div className="row">
          <select className="input" value={filters.league_id} onChange={e=>onFilterLeague(e.target.value)}>
            <option value="">Liga (todas)</option>
            {leagues.map(l => <option key={l.id} value={l.id}>{l.name}{l.season ? ` — ${l.season}` : ''}</option>)}
          </select>
          <select className="input" value={filters.category_id} onChange={e=>onFilterCategory(e.target.value)} disabled={!filters.league_id}>
            <option value="">{!filters.league_id ? 'Seleccione liga' : 'Categoría (todas)'}</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {/* Crear partido */}
      <form onSubmit={createMatch} className="card">
        <h3>Crear partido</h3>
        <div className="row">
          <select className="input" value={form.league_id} onChange={e=>onFormLeague(e.target.value)}>
            <option value="">Selecciona liga</option>
            {leagues.map(l => <option key={l.id} value={l.id}>{l.name}{l.season ? ` — ${l.season}` : ''}</option>)}
          </select>
          <select className="input" value={form.category_id} onChange={e=>onFormCategory(e.target.value)} disabled={!form.league_id}>
            <option value="">{!form.league_id ? 'Liga primero' : 'Selecciona categoría'}</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="space" />
        <div className="row">
          <select className="input" value={form.home_team_id} onChange={e=>setForm({...form, home_team_id:e.target.value})} disabled={!teams.length}>
            <option value="">{teams.length ? 'Local' : 'Selecciona liga/categoría'}</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select className="input" value={form.away_team_id} onChange={e=>setForm({...form, away_team_id:e.target.value})} disabled={!teams.length}>
            <option value="">{teams.length ? 'Visitante' : 'Selecciona liga/categoría'}</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div className="space" />
        <div className="row">
          <select className="input" value={form.venue_id} onChange={e=>setForm({...form, venue_id:e.target.value})}>
            <option value="">Sede (opcional)</option>
            {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <input className="input" type="datetime-local" value={form.starts_at} onChange={e=>setForm({...form, starts_at:e.target.value})}/>
          <input className="input" placeholder="Árbitro (opcional)" value={form.referee_name} onChange={e=>setForm({...form, referee_name:e.target.value})}/>
          <button className="btn" disabled={!canCreate || saving}>{saving ? 'Guardando…' : 'Crear'}</button>
        </div>
        {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}
      </form>

      {/* Listado */}
      <div className="card">
        <h3>Jornada</h3>
        {loading && <p>Cargando…</p>}
        {!loading && !rows.length && <p>No hay partidos con esos filtros.</p>}
        {!!rows.length && rows.map(m => (
          <div key={m.id} className="row" style={{ justifyContent:'space-between', marginBottom:8 }}>
            <div>
              <strong>{m.home_team_name} vs {m.away_team_name}</strong>
              <div style={{ color:'#6b7280' }}>
                {m.starts_at || 'Por definir'} — {m.venue_name || 'Sede TBA'} — {m.status}
              </div>
            </div>
            <div>
              <Link className="btn" href={`/admin/matches/${m.id}/edit`}>Editar</Link>
              <button className="btn" style={{ marginLeft:8, background:'#991b1b' }} onClick={()=>remove(m.id)}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
