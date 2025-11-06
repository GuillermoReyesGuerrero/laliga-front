import { apiFetch } from './api';

export async function loginRequest(username, password) {
  return apiFetch('/auth/login', { method: 'POST', body: { username, password } });
}
