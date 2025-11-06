'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

const STATUS = [
  { value: 'programado', label: 'Programado' },
  { value: 'en_juego',   label: 'En juego' },
  { value: 'finalizado', label: 'Finalizado' },
];

export default function EditMatchPage() {
  return (
    <RoleGate allow={['admin']}>
      <EditMatchContent />
    </RoleGate>
  );
}

function EditMatchContent() {
  const { token } = useAuth();
  const { id } = useParams();
  const router = useRouter();

  const [match, setMatch] = useState(null);
  const [venues, setVenues] = useState([]);
  const [form, setForm] = useState({
    status: 'programado',
    starts_at: '',
    referee_name: '',
    venue_id: '',
    home_score: '',
    away_score: '',
  });
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadVenues = async () => {
    try {
      const r = await apiFetch('/venues', { token });
      setVenues(r.items || r);
    } catch { setVenues([]); }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true); setMsg('');
      try {
        await loadVenues();
        const m = await apiFetch(`/matches/${id}`, { token });
        setMatch(m);
        setForm({
          status: m.status || 'programado',
          starts_at: m.starts_at ? m.starts_at.replace(' ', 'T').slice(0,16) : '',
          referee_name: m.referee_name || '',
          venue_id: m.venue_id || '',
          home_score: (m.home_score ?? '') === null ? '' : m.home_score,
          away_score: (m.away_score ?? '') === null ? '' : m.away_score,
        });
      } catch {
        setMsg('No se pudo cargar el partido');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id, token]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg('');
    try {
      await apiFetch(`/matches/${id}`, {
        method: 'PATCH',
        token,
        body: {
          status: form.status,
          starts_at: form.starts_at || null,
          referee_name: form.referee_name || null,
          venue_id: form.venue_id ? Number(form.venue_id) : null,
          home_score: form.home_score !== '' ? Number(form.home_score) : null,
          away_score: form.away_score !== '' ? Number(form.away_score) : null,
        }
      });
      setMsg('Partido actualizado');
      router.push('/admin/matches');
    } catch {
      setMsg('No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <button className="btn" onClick={() => router.push('/admin/matches')}>← Partidos</button>
      <div className="space" />
      <h1>Editar partido</h1>
      {loading && <p>Cargando…</p>}
      {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

      {!loading && match && (
        <form onSubmit={save} className="card">
          <p><strong>{match.home_team_name}</strong> vs <strong>{match.away_team_name}</strong></p>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth:140 }}>Estatus</label>
            <select className="input" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
              {STATUS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth:140 }}>Fecha y hora</label>
            <input className="input" type="datetime-local" value={form.starts_at} onChange={e=>setForm({...form, starts_at:e.target.value})}/>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth:140 }}>Sede</label>
            <select className="input" value={form.venue_id} onChange={e=>setForm({...form, venue_id:e.target.value})}>
              <option value="">—</option>
              {venues.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth:140 }}>Árbitro</label>
            <input className="input" placeholder="Nombre árbitro" value={form.referee_name} onChange={e=>setForm({...form, referee_name:e.target.value})}/>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth:140 }}>Marcador</label>
            <input className="input" style={{ maxWidth:120 }} placeholder="Local" value={form.home_score} onChange={e=>setForm({...form, home_score:e.target.value.replace(/\D/g,'')})}/>
            <span>—</span>
            <input className="input" style={{ maxWidth:120 }} placeholder="Visitante" value={form.away_score} onChange={e=>setForm({...form, away_score:e.target.value.replace(/\D/g,'')})}/>
          </div>

          <div className="space" />
          <button className="btn" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </form>
      )}
    </div>
  );
}
