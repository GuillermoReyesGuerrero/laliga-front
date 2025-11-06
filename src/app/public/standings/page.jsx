'use client';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';

export default function PublicStandings() {
  const [leagues, setLeagues] = useState([]);
  const [cats, setCats] = useState([]);
  const [filters, setFilters] = useState({ league_id: '', category_id: '' });

  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const leagueName = useMemo(() => {
    const l = leagues.find(x => String(x.id) === String(filters.league_id));
    return l ? `${l.name}${l.season ? ` — ${l.season}` : ''}` : '';
  }, [leagues, filters.league_id]);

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

  useEffect(() => { loadLeagues(); }, []);

  const fetchStandings = async () => {
    if (!filters.league_id || !filters.category_id) { setMsg('Selecciona liga y categoría'); return; }
    setLoading(true); setMsg('');
    try {
      const q = new URLSearchParams({ league_id: filters.league_id, category_id: filters.category_id });
      const r = await apiFetch(`/public/standings?${q}`);
      setRows(r.items || []);
    } catch {
      setMsg('No se pudo cargar la tabla');
    } finally {
      setLoading(false);
    }
  };

  const onChangeLeague = async (league_id) => {
    setFilters({ league_id, category_id: '' });
    await loadCategories(league_id);
  };

  return (
    <div>
      <h1>Tabla de posiciones — Público</h1>

      <div className="card">
        <h3>Filtros</h3>
        <div className="row">
          <select className="input" value={filters.league_id} onChange={e=>onChangeLeague(e.target.value)}>
            <option value="">Selecciona liga</option>
            {leagues.map(l => <option key={l.id} value={l.id}>{l.name}{l.season ? ` — ${l.season}` : ''}</option>)}
          </select>
          <select className="input" value={filters.category_id} onChange={e=>setFilters({...filters, category_id:e.target.value})} disabled={!filters.league_id}>
            <option value="">{!filters.league_id ? 'Liga primero' : 'Selecciona categoría'}</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button className="btn" onClick={fetchStandings}>Ver tabla</button>
        </div>
      </div>

      {msg && <p style={{ color:'crimson' }}>{msg}</p>}
      {loading && <p>Cargando…</p>}

      {!!rows.length && (
        <div className="card">
          <h3>{leagueName} — {cats.find(c=>String(c.id)===String(filters.category_id))?.name || ''}</h3>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead>
              <tr style={{ textAlign:'left' }}>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>#</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Equipo</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>PJ</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>G</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>E</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>P</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>GF</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>GC</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>DG</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>PTS</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.team_id}>
                  <td style={{ padding:8 }}>{i+1}</td>
                  <td style={{ padding:8 }}><strong>{r.team_name}</strong></td>
                  <td style={{ padding:8 }}>{r.pj}</td>
                  <td style={{ padding:8 }}>{r.g}</td>
                  <td style={{ padding:8 }}>{r.e}</td>
                  <td style={{ padding:8 }}>{r.p}</td>
                  <td style={{ padding:8 }}>{r.gf}</td>
                  <td style={{ padding:8 }}>{r.gc}</td>
                  <td style={{ padding:8 }}>{r.dg}</td>
                  <td style={{ padding:8 }}>{r.pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !rows.length && (
        <p style={{ color:'#6b7280' }}>Selecciona liga y categoría y da clic en “Ver tabla”.</p>
      )}
    </div>
  );
}
