'use client';
import { useAuth } from './AuthProvider';

export default function RoleGate({ allow = [], children, fallback = null }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando…</div>;
  if (!user) return fallback ?? <div>No autenticado</div>;
  if (allow.length && !allow.includes(user.role)) return <div>No autorizado</div>;
  return children;
}
