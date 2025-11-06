'use client';
import RoleGate from '@/components/RoleGate';
import { useAuth } from '@/components/AuthProvider';
import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function EditVenuePage() {
  return (
    <RoleGate allow={['admin']}>
      <EditVenueContent />
    </RoleGate>
  );
}

function EditVenueContent() {
  const { token } = useAuth();
  const { id } = useParams();
  const router = useRouter();

  const [form, setForm] = useState({ name: '', address: '', lat: '', lng: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true); setMsg('');
      try {
        const v = await apiFetch(`/venues/${id}`, { token });
        setForm({
          name: v.name || '',
          address: v.address || '',
          lat: v.lat ?? '',
          lng: v.lng ?? '',
        });
      } catch {
        setMsg('No se pudo cargar la sede');
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id, token]);

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setMsg('El nombre es requerido'); return; }
    setSaving(true); setMsg('');
    try {
      await apiFetch(`/venues/${id}`, {
        method: 'PATCH',
        token,
        body: {
          name: form.name.trim(),
          address: form.address || null,
          lat: form.lat !== '' ? Number(form.lat) : null,
          lng: form.lng !== '' ? Number(form.lng) : null,
        }
      });
      setMsg('Sede actualizada');
      router.push('/admin/venues');
    } catch {
      setMsg('No se pudo guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <button className="btn" onClick={() => router.push('/admin/venues')}>← Sedes</button>
      <div className="space" />
      <h1>Editar sede</h1>
      {loading && <p>Cargando…</p>}
      {msg && <p style={{ color: msg.includes('No se pudo') ? 'crimson' : 'green' }}>{msg}</p>}

      {!loading && (
        <form onSubmit={save} className="card">
          <div className="row">
            <label style={{ minWidth: 120 }}>Nombre</label>
            <input className="input" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })}/>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth: 120 }}>Dirección</label>
            <input className="input" value={form.address} onChange={e=>setForm({ ...form, address: e.target.value })}/>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth: 120 }}>Latitud</label>
            <input className="input" value={form.lat} onChange={e=>setForm({ ...form, lat: e.target.value })}/>
          </div>

          <div className="space" />
          <div className="row">
            <label style={{ minWidth: 120 }}>Longitud</label>
            <input className="input" value={form.lng} onChange={e=>setForm({ ...form, lng: e.target.value })}/>
          </div>

          <div className="space" />
          <button className="btn" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
        </form>
      )}
    </div>
  );
}
