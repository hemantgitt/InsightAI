// ============================================================
// User Service: browser-side API calls
// ============================================================
// Calls this app's route handlers (src/app/api/users/). The requests are
// same-origin, so the auth cookie goes along and no token code is needed here.
// Edit data.ts to change how users are stored, not this file.
// ============================================================

import { apiClient, toSearchParams } from '@/lib/api-client';
import type { UserCreatePayload, UserFilters, UsersResponse, UserUpdatePayload } from './types';

/** Like apiClient, but throws the server's own error message (e.g. "already exists"). */
async function request<T>(endpoint: string, init: RequestInit): Promise<T> {
  const res = await fetch(`/api${endpoint}`, {
    ...init,
    headers: { 'Content-Type': 'application/json' }
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string };

  if (!res.ok) {
    throw new Error(body.error ?? `Request failed (${res.status})`);
  }
  return body as T;
}

export async function getUsers(filters: UserFilters): Promise<UsersResponse> {
  return apiClient<UsersResponse>(`/users?${toSearchParams(filters)}`);
}

export async function createUser(data: UserCreatePayload) {
  return request('/users', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateUser(id: string, data: UserUpdatePayload) {
  return request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteUser(id: string) {
  return request(`/users/${id}`, { method: 'DELETE' });
}
