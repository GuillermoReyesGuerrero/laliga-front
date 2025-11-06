'use client';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/AuthProvider';

export default function MatchesPage() {
  const { token } = useAuth(); // si no hay token, puede usar público
  const [list, setList] = useState([]);
  const [filters, setFilters] = useState({ league_id:'', category_id:'' });
  const [err, setErr] = useState('');

  const load = async () => {
    setErr('');
    const qs = new URLSearchParams();
    if (filters.league_id) qs.append('league_id', filters.league_id);
    if (filters.category_id) qs.append('category_id', filters.category_id);
    const base = token ? '/matches' : '/public/matches';
    try {
      const r = await apiFetch(`${base}${qs.toString() ? `?${qs}` : ''}`, { token });
      setList(r.items || []);
    } catch (e) {
      setErr('No se pudo cargar la jornada');
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  return (
    <div>
      <h1>Jornada</h1>
      <div className="card">
        <div className="row">
          <input className="input" placeholder="Liga ID" value={filters.league_id} onChange={e=>setFilters({...filters, league_id:e.target.value})}/>
          <input className="input" placeholder="Categoría ID" value={filters.category_id} onChange={e=>setFilters({...filters, category_id:e.target.value})}/>
          <button className="btn" onClick={load}>Filtrar</button>
        </div>
      </div>
      {err && <p style={{color:'crimson'}}>{err}</p>}
      {list.map(m => (
        <div className="card" key={m.id}>
          <div><strong>{m.home_team_name} vs {m.away_team_name}</strong></div>
          <div>{m.starts_at || 'Por definir'} — {m.venue_name || 'Sede TBA'}</div>
          <div>Estatus: {m.status} — Marcador: {m.home_score} - {m.away_score}</div>
        </div>
      ))}
      {!list.length && <p>No hay partidos con esos filtros.</p>}
    </div>
  );
}
