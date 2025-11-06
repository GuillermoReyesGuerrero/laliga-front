'use client';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

export default function PublicMatches() {
  const [leagues, setLeagues] = useState([]);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({
    league_id: '',
    category_id: '',
    date_from: '',
    date_to: '',
    live_only: false,
  });

  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // catálogos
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

  useEffect(() => {
    loadLeagues();
    fetchMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMatches = async () => {
    setLoading(true); setMsg('');
    try {
      const q = new URLSearchParams();
      if (filters.league_id) q.append('league_id', filters.league_id);
      if (filters.category_id) q.append('category_id', filters.category_id);
      if (filters.date_from) q.append('date_from', filters.date_from);
      if (filters.date_to) q.append('date_to', filters.date_to);
      if (filters.live_only) q.append('live_only', '1');

      const r = await apiFetch(`/public/matches${q.toString() ? `?${q}` : ''}`);
      setRows(r.items || []);
    } catch {
      setMsg('No se pudo cargar la jornada pública');
    } finally {
      setLoading(false);
    }
  };

  const onChangeLeague = async (league_id) => {
    setFilters(f => ({ ...f, league_id, category_id: '' }));
    await loadCategories(league_id);
  };

  return (
    <div>
      <h1>Jornada — Público</h1>

      <div className="card">
        <h3>Filtros</h3>
        <div className="row">
          <select className="input" value={filters.league_id} onChange={e=>onChangeLeague(e.target.value)}>
            <option value="">Liga (todas)</option>
            {leagues.map(l => <option key={l.id} value={l.id}>{l.name}{l.season ? ` — ${l.season}` : ''}</option>)}
          </select>
          <select className="input" value={filters.category_id} onChange={e=>setFilters({...filters, category_id:e.target.value})} disabled={!filters.league_id}>
            <option value="">{!filters.league_id ? 'Seleccione liga' : 'Categoría (todas)'}</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="space" />
        <div className="row">
          <input className="input" type="date" value={filters.date_from} onChange={e=>setFilters({...filters, date_from:e.target.value})}/>
          <input className="input" type="date" value={filters.date_to} onChange={e=>setFilters({...filters, date_to:e.target.value})}/>
          <label className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={filters.live_only} onChange={e=>setFilters({...filters, live_only:e.target.checked})}/>
            Solo en vivo
          </label>
          <button className="btn" onClick={fetchMatches}>Aplicar</button>
        </div>
      </div>

      {msg && <p style={{ color:'crimson' }}>{msg}</p>}
      {loading && <p>Cargando…</p>}

      {!!rows.length && rows.map(m => (
        <div className="card" key={m.id}>
          <div><strong>{m.home_team_name} vs {m.away_team_name}</strong></div>
          <div>{m.starts_at || 'Por definir'} — {m.venue_name || 'Sede TBA'}</div>
          <div>Estatus: {m.status} — Marcador: {m.home_score} - {m.away_score}</div>
        </div>
      ))}
      {!loading && !rows.length && <p>No hay partidos con esos filtros.</p>}
    </div>
  );
}
