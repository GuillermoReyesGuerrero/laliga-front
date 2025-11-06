'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const STATUS_OPTS = [
  { value: 'aprobado',  label: 'Aprobado' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'rechazado', label: 'Rechazado' },
];

export default function NewPlayerPage() {
  return (
    <RoleGate allow={['delegate']}>
      <NewPlayerContent />
    </RoleGate>
  );
}

function NewPlayerContent() {
  const { token } = useAuth();
  const router = useRouter();

  // Equipos del delegado (para agregar al roster si quiere)
  const [teams, setTeams] = useState([]);

  // Formulario
  const [form, setForm] = useState({
    display_name: '',
    position: '',
    birthdate: '',
    photo_url: '',
    team_id: '',      // opcional
    jersey: '',
    status: 'aprobado'
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const r = await apiFetch('/teams', { token });
        setTeams(r.items || []);
      } catch {
        setTeams([]);
      }
    })();
  }, [token]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMsg('');
    if (!form.display_name.trim()) { setMsg('El nombre es requerido'); return; }

    setSaving(true);
    try {
      // 1) Crear jugador
      const player = await apiFetch('/players', {
        method: 'POST',
        token,
        body: {
          display_name: form.display_name.trim(),
          position: form.position || null,
          birthdate: form.birthdate || null,
          photo_url: form.photo_url || null,
        }
      });

      // 2) Si eligió equipo, agregar al roster
      if (form.team_id) {
        await apiFetch(`/teams/${form.team_id}/roster`, {
          method: 'POST',
          token,
          body: {
            player_id: player.id,
            jersey: form.jersey ? Number(form.jersey) : null,
            status: form.status
          }
        });
      }

      setMsg('Jugador registrado correctamente');
      // Limpia y redirige (opcional: a la plantilla del equipo)
      const redirectToRoster = form.team_id ? `/delegate/teams/${form.team_id}/roster` : '/delegate/teams';
      router.push(redirectToRoster);
    } catch {
      setMsg('No se pudo registrar el jugador');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <button className="btn" onClick={() => router.push('/delegate/teams')}>← Volver</button>
      <div className="space" />
      <h1>Registrar jugador</h1>
      {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

      <form onSubmit={onSubmit} className="card">
        <h3>Datos del jugador</h3>
        <div className="row">
          <input
            className="input"
            placeholder="Nombre completo *"
            value={form.display_name}
            onChange={e=>setForm({ ...form, display_name: e.target.value })}
          />
        </div>

        <div className="space" />
        <div className="row">
          <input
            className="input"
            placeholder="Posición (ej. Portero, Defensa...)"
            value={form.position}
            onChange={e=>setForm({ ...form, position: e.target.value })}
          />
          <input
            className="input" type="date"
            value={form.birthdate}
            onChange={e=>setForm({ ...form, birthdate: e.target.value })}
          />
          <input
            className="input"
            placeholder="URL de foto (opcional)"
            value={form.photo_url}
            onChange={e=>setForm({ ...form, photo_url: e.target.value })}
          />
        </div>

        <div className="space" />
        <h3>Agregar a un equipo (opcional)</h3>
        <div className="row">
          <select
            className="input"
            value={form.team_id}
            onChange={e=>setForm({ ...form, team_id: e.target.value })}
          >
            <option value="">— No agregar ahora —</option>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name} (Liga {t.league_id}, Cat {t.category_id})</option>)}
          </select>

          <input
            className="input"
            placeholder="# (jersey)"
            value={form.jersey}
            onChange={e=>setForm({ ...form, jersey: e.target.value.replace(/\D/g,'') })}
            disabled={!form.team_id}
          />

          <select
            className="input"
            value={form.status}
            onChange={e=>setForm({ ...form, status: e.target.value })}
            disabled={!form.team_id}
          >
            {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div className="space" />
        <button className="btn" disabled={saving}>{saving ? 'Guardando…' : 'Registrar'}</button>
      </form>
    </div>
  );
}
