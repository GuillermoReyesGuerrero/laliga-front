const BASE = process.env.NEXT_PUBLIC_API_BASE_URL; // p.ej. http://localhost:3001/api

export async function apiFetch(path, { method = 'GET', token, body, headers } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(errText || `Error ${res.status}`);
  }
  return res.json();
}

export function qs(params = {}) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).length) q.append(k, v);
  });
  const s = q.toString();
  return s ? `?${s}` : '';
}
