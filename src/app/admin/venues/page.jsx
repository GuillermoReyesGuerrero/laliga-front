'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function AdminVenuesPage() {
  return (
    <RoleGate allow={['admin']}>
      <VenuesContent />
    </RoleGate>
  );
}

function VenuesContent() {
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Form crear
  const [form, setForm] = useState({ name: '', address: '', lat: '', lng: '' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true); setMsg('');
    try {
      const r = await apiFetch('/venues', { token });
      const items = Array.isArray(r) ? r : (r.items || []);
      setRows(items);
    } catch {
      setMsg('No se pudo cargar la lista de sedes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const createVenue = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setMsg('El nombre es requerido'); return; }
    setSaving(true); setMsg('');
    try {
      await apiFetch('/venues', {
        method: 'POST',
        token,
        body: {
          name: form.name.trim(),
          address: form.address || null,
          lat: form.lat ? Number(form.lat) : null,
          lng: form.lng ? Number(form.lng) : null,
        }
      });
      setForm({ name: '', address: '', lat: '', lng: '' });
      await load();
      setMsg('Sede creada');
    } catch {
      setMsg('No se pudo crear la sede');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('¿Eliminar esta sede?')) return;
    setMsg('');
    try {
      await apiFetch(`/venues/${id}`, { method: 'DELETE', token });
      await load();
      setMsg('Sede eliminada');
    } catch {
      setMsg('No se pudo eliminar');
    }
  };

  return (
    <div>
      <h1>Sedes</h1>

      {/* Crear */}
      <form onSubmit={createVenue} className="card">
        <h3>Crear sede</h3>
        <div className="row">
          <input
            className="input"
            placeholder="Nombre de la sede"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="input"
            placeholder="Dirección (opcional)"
            value={form.address}
            onChange={e => setForm({ ...form, address: e.target.value })}
          />
        </div>
        <div className="space" />
        <div className="row">
          <input
            className="input"
            placeholder="Latitud (opcional)"
            value={form.lat}
            onChange={e => setForm({ ...form, lat: e.target.value })}
          />
          <input
            className="input"
            placeholder="Longitud (opcional)"
            value={form.lng}
            onChange={e => setForm({ ...form, lng: e.target.value })}
          />
          <button className="btn" disabled={saving}>{saving ? 'Guardando…' : 'Crear'}</button>
        </div>
        {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}
      </form>

      {/* Lista */}
      <div className="card">
        <h3>Listado</h3>
        {loading && <p>Cargando…</p>}
        {!loading && !rows.length && <p>No hay sedes.</p>}
        {!!rows.length && (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign:'left' }}>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>ID</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Nombre</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Dirección</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Lat</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}>Lng</th>
                <th style={{ padding:8, borderBottom:'1px solid #eee' }}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(v => (
                <tr key={v.id}>
                  <td style={{ padding:8 }}>{v.id}</td>
                  <td style={{ padding:8 }}><strong>{v.name}</strong></td>
                  <td style={{ padding:8 }}>{v.address || '—'}</td>
                  <td style={{ padding:8 }}>{v.lat ?? '—'}</td>
                  <td style={{ padding:8 }}>{v.lng ?? '—'}</td>
                  <td style={{ padding:8, whiteSpace:'nowrap' }}>
                    <Link className="btn" href={`/admin/venues/${v.id}/edit`}>Editar</Link>
                    <button className="btn" style={{ marginLeft: 8, background:'#991b1b' }} onClick={() => remove(v.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
