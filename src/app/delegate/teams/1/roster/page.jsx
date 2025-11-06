'use client';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';

const STATUS_OPTS = [
    { value: 'pendiente', label: 'Pendiente' },
    { value: 'aprobado', label: 'Aprobado' },
    { value: 'rechazado', label: 'Rechazado' },
];

export default function TeamRosterPage() {
    const { teamId } = useParams();
    const { token } = useAuth();
    const router = useRouter();

    const [teamInfo, setTeamInfo] = useState(null);
    const [roster, setRoster] = useState([]);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState('');

    const [search, setSearch] = useState('');
    const [results, setResults] = useState([]);
    const [loadingSearch, setLoadingSearch] = useState(false);

    // Form crear jugador + agregar
    const [newPlayer, setNewPlayer] = useState({
        display_name: '', position: '', birthdate: '', jersey: '', status: 'aprobado'
    });

    const title = useMemo(() => teamInfo ? `Plantilla — ${teamInfo.name}` : 'Plantilla', [teamInfo]);

    const loadAll = async () => {
        setLoading(true);
        setMsg('');
        try {
            const [tInfo, rList] = await Promise.all([
                apiFetch(`/teams/${teamId}`, { token }),
                apiFetch(`/teams/${teamId}/roster`, { token })
            ]);
            setTeamInfo(tInfo);
            setRoster(rList.items || []);
        } catch (e) {
            setMsg('No se pudo cargar la plantilla');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (teamId) loadAll(); /* eslint-disable-next-line */ }, [teamId]);

    const createPlayerAndAdd = async (e) => {
        e.preventDefault();
        setMsg('');
        try {
            if (!newPlayer.display_name) {
                setMsg('Nombre del jugador es requerido');
                return;
            }
            // 1) Crear jugador
            const player = await apiFetch('/players', {
                method: 'POST',
                token,
                body: {
                    display_name: newPlayer.display_name,
                    position: newPlayer.position || null,
                    birthdate: newPlayer.birthdate || null,
                }
            });
            // 2) Agregar al roster
            await apiFetch(`/teams/${teamId}/roster`, {
                method: 'POST',
                token,
                body: {
                    player_id: player.id,
                    jersey: newPlayer.jersey ? Number(newPlayer.jersey) : null,
                    status: newPlayer.status
                }
            });
            // 3) Limpiar y recargar
            setNewPlayer({ display_name: '', position: '', birthdate: '', jersey: '', status: 'aprobado' });
            await loadAll();
            setMsg('Jugador agregado a la plantilla');
        } catch (e) {
            setMsg('No se pudo agregar el jugador');
        }
    };

    const updateMember = async (player_id, changes) => {
        setMsg('');
        try {
            await apiFetch(`/teams/${teamId}/roster/${player_id}`, {
                method: 'PATCH',
                token,
                body: changes
            });
            await loadAll();
        } catch (e) {
            setMsg('No se pudo actualizar al jugador');
        }
    };

    const removeMember = async (player_id) => {
        if (!confirm('¿Eliminar este jugador de la plantilla?')) return;
        setMsg('');
        try {
            await apiFetch(`/teams/${teamId}/roster/${player_id}`, {
                method: 'DELETE',
                token
            });
            await loadAll();
        } catch (e) {
            setMsg('No se pudo eliminar al jugador');
        }
    };

    const doSearch = async () => {
        setLoadingSearch(true);
        setResults([]);
        try {
            const r = await apiFetch('/players' + (search ? `?search=${encodeURIComponent(search)}` : ''), { token });
            setResults(r.items || []);
        } catch (e) {
            setResults([]);
        } finally {
            setLoadingSearch(false);
        }
    };

    const addExisting = async (player_id) => {
        setMsg('');
        try {
            await apiFetch(`/teams/${teamId}/roster`, {
                method: 'POST',
                token,
                body: { player_id, status: 'aprobado' }
            });
            await loadAll();
            setMsg('Jugador agregado a la plantilla');
        } catch (e) {
            setMsg('No se pudo agregar el jugador existente');
        }
    };

    return (
        <div>
            <button className="btn" onClick={() => router.push('/delegate/teams')}>← Mis equipos</button>
            <div className="space" />
            <h1>{title}</h1>

            {loading && <p>Cargando…</p>}
            {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

            {/* Formulario: crear jugador + agregar a plantilla */}
            <div className="card">
                <h3>Agregar jugador nuevo</h3>
                <form onSubmit={createPlayerAndAdd}>
                    <div className="row">
                        <input
                            className="input" placeholder="Nombre completo"
                            value={newPlayer.display_name}
                            onChange={e => setNewPlayer({ ...newPlayer, display_name: e.target.value })}
                        />
                    </div>
                    <div className="space" />
                    <div className="row">
                        <input
                            className="input" placeholder="Posición (Opcional: Portero, Defensa...)"
                            value={newPlayer.position}
                            onChange={e => setNewPlayer({ ...newPlayer, position: e.target.value })}
                        />
                        <input
                            className="input" type="date" placeholder="Fecha de nacimiento"
                            value={newPlayer.birthdate}
                            onChange={e => setNewPlayer({ ...newPlayer, birthdate: e.target.value })}
                        />
                    </div>
                    <div className="space" />
                    <div className="row">
                        <input
                            className="input" placeholder="Número (jersey)"
                            value={newPlayer.jersey}
                            onChange={e => setNewPlayer({ ...newPlayer, jersey: e.target.value.replace(/\D/g, '') })}
                        />
                        <select
                            className="input"
                            value={newPlayer.status}
                            onChange={e => setNewPlayer({ ...newPlayer, status: e.target.value })}
                        >
                            {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                        <button className="btn">Agregar</button>
                    </div>
                </form>
            </div>

            <div className="card">
                <h3>Agregar jugador EXISTENTE</h3>
                <div className="row">
                    <input
                        className="input"
                        placeholder="Buscar por nombre (mínimo 2 letras)"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <button className="btn" onClick={doSearch} disabled={loadingSearch || search.trim().length < 2}>
                        {loadingSearch ? 'Buscando…' : 'Buscar'}
                    </button>
                </div>
                <div className="space" />
                {!results.length ? <p style={{ color: '#6b7280' }}>Sin resultados</p> : (
                    <ul>
                        {results.map(p => (
                            <li key={p.id} className="row" style={{ justifyContent: 'space-between' }}>
                                <span><strong>{p.display_name}</strong> {p.position ? `— ${p.position}` : ''}</span>
                                <button className="btn" onClick={() => addExisting(p.id)}>Agregar a mi equipo</button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Lista de plantilla */}
            <div className="card">
                <h3>Plantilla</h3>
                {!roster.length && <p>No hay jugadores aún.</p>}
                {roster.map(m => (
                    <MemberRow
                        key={m.player_id}
                        member={m}
                        onChange={(changes) => updateMember(m.player_id, changes)}
                        onRemove={() => removeMember(m.player_id)}
                    />
                ))}
            </div>
        </div>
    );
}

function MemberRow({ member, onChange, onRemove }) {
    const [local, setLocal] = useState({
        jersey: member.jersey ?? '',
        status: member.status ?? 'pendiente'
    });
    const modified = String(local.jersey ?? '') !== String(member.jersey ?? '') || local.status !== member.status;

    return (
        <div className="row" style={{ gap: 12, alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ minWidth: 180 }}>{member.display_name}</strong>
            <span style={{ color: '#6b7280', minWidth: 120 }}>{member.position || '—'}</span>
            <input
                className="input" style={{ maxWidth: 90 }}
                placeholder="#"
                value={local.jersey}
                onChange={e => setLocal({ ...local, jersey: e.target.value.replace(/\D/g, '') })}
            />
            <select
                className="input" style={{ maxWidth: 180 }}
                value={local.status}
                onChange={e => setLocal({ ...local, status: e.target.value })}
            >
                {STATUS_OPTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <button className="btn" disabled={!modified} onClick={() => onChange({ jersey: local.jersey ? Number(local.jersey) : null, status: local.status })}>
                Guardar
            </button>
            <button className="btn" style={{ background: '#991b1b' }} onClick={onRemove}>
                Quitar
            </button>
        </div>
    );
}
