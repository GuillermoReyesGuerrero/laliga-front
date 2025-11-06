'use client';
import { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useSearchParams, useRouter } from 'next/navigation';

function todayStr() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function PublicToday() {
  const search = useSearchParams();
  const router = useRouter();

  // Catálogos
  const [leagues, setLeagues] = useState([]);
  const [cats, setCats] = useState([]);

  // Filtros: liga/categoría opcionales (se pueden pasar por URL)
  const [filters, setFilters] = useState({
    league_id: search.get('league_id') || '',
    category_id: search.get('category_id') || '',
    date_from: todayStr(),
    date_to: todayStr(),
    live_only: !!search.get('live_only'),
  });

  // Datos
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Cargar ligas al montar
  useEffect(() => {
    (async () => {
      try {
        const r = await apiFetch('/public/leagues');
        setLeagues(r.items || []);
      } catch { /* ignore */ }
    })();
  }, []);

  // Si viene liga en URL, cargar sus categorías
  useEffect(() => {
    if (!filters.league_id) { setCats([]); return; }
    (async () => {
      try {
        const r = await apiFetch(`/public/leagues/${filters.league_id}/categories`);
        setCats(r.items || []);
      } catch { setCats([]); }
    })();
  }, [filters.league_id]);

  // Cargar “jornada de hoy” al montar y cuando cambie filtro relevante
  useEffect(() => { fetchMatches(); /* eslint-disable-next-line */ }, []);

  const fetchMatches = async () => {
    setLoading(true); setMsg('');
    try {
      const q = new URLSearchParams();
      if (filters.league_id) q.append('league_id', filters.league_id);
      if (filters.category_id) q.append('category_id', filters.category_id);
      q.append('date_from', filters.date_from);
      q.append('date_to', filters.date_to);
      if (filters.live_only) q.append('live_only', '1');

      const r = await apiFetch(`/public/matches?${q}`);
      setRows(r.items || []);
      // Mantén la URL compartible (actualiza query sin recargar)
      const share = new URLSearchParams(q);
      router.replace(`/public/today?${share.toString()}`);
    } catch {
      setMsg('No se pudo cargar la jornada de hoy');
    } finally {
      setLoading(false);
    }
  };

  const onChangeLeague = async (league_id) => {
    setFilters(f => ({ ...f, league_id, category_id: '' }));
    if (league_id) {
      try {
        const r = await apiFetch(`/public/leagues/${league_id}/categories`);
        setCats(r.items || []);
      } catch { setCats([]); }
    } else {
      setCats([]);
    }
  };

  const shareUrl = useMemo(() => {
    const url = new URL(window.location.href);
    const q = new URLSearchParams();
    if (filters.league_id) q.set('league_id', filters.league_id);
    if (filters.category_id) q.set('category_id', filters.category_id);
    if (filters.live_only) q.set('live_only', '1');
    q.set('date_from', filters.date_from);
    q.set('date_to', filters.date_to);
    url.search = q.toString();
    return url.toString();
  }, [filters]);

  const onShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Jornada de hoy',
          text: 'Checa la jornada de hoy',
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        alert('Enlace copiado al portapapeles');
      } else {
        // Fallback super básico
        const ok = window.prompt('Copia este enlace:', shareUrl);
        if (!ok) return;
      }
    } catch {
      // ignora cancelaciones
    }
  };

  return (
    <div>
      <h1>Jornada de hoy — Público</h1>

      <div className="card">
        <div className="row">
          <select
            className="input"
            value={filters.league_id}
            onChange={e => onChangeLeague(e.target.value)}
          >
            <option value="">Liga (todas)</option>
            {leagues.map(l => (
              <option key={l.id} value={l.id}>
                {l.name}{l.season ? ` — ${l.season}` : ''}
              </option>
            ))}
          </select>

          <select
            className="input"
            value={filters.category_id}
            onChange={e => setFilters({ ...filters, category_id: e.target.value })}
            disabled={!filters.league_id || !cats.length}
          >
            <option value="">
              {!filters.league_id ? 'Selecciona liga' : (cats.length ? 'Categoría (todas)' : 'Sin categorías')}
            </option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <label className="row" style={{ gap: 6 }}>
            <input
              type="checkbox"
              checked={filters.live_only}
              onChange={e => setFilters({ ...filters, live_only: e.target.checked })}
            />
            Solo en vivo
          </label>

          <button className="btn" onClick={fetchMatches}>Actualizar</button>
          <button className="btn" onClick={onShare}>Compartir</button>
        </div>

        <p style={{ color:'#6b7280', marginTop:8 }}>
          Mostrando: {filters.date_from} a {filters.date_to} {filters.live_only ? '— solo en vivo' : ''}
        </p>
      </div>

      {msg && <p style={{ color: 'crimson' }}>{msg}</p>}
      {loading && <p>Cargando…</p>}

      {!!rows.length && rows.map(m => (
        <div className="card" key={m.id}>
          <div><strong>{m.home_team_name} vs {m.away_team_name}</strong></div>
          <div>{m.starts_at || 'Por definir'} — {m.venue_name || 'Sede TBA'}</div>
          <div>Estatus: {m.status} — Marcador: {m.home_score} - {m.away_score}</div>
        </div>
      ))}

      {!loading && !rows.length && (
        <p style={{ color:'#6b7280' }}>No hay partidos programados para hoy con esos filtros.</p>
      )}
    </div>
  );
}
