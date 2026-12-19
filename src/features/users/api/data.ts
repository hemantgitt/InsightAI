// ============================================================
// User Data: server-only data access (Supabase team_members)
// ============================================================
// This is the ONLY file that talks to the database for users.
// Route handlers (src/app/api/users/) and the server prefetch call these
// functions. The browser reaches them through the route handlers (service.ts).
// ============================================================

import 'server-only';
import { supabase } from '@/lib/supabase';
import {
  ROLES,
  STATUSES,
  type User,
  type UserCreatePayload,
  type UserFilters,
  type UsersResponse,
  type UserUpdatePayload
} from './types';

const TABLE = 'team_members';
const COLUMNS = 'id,name,email,role,status,created_at';
const SORTABLE_COLUMNS = ['name', 'email', 'role', 'status', 'created_at'];
const UNIQUE_VIOLATION = '23505';

/** An error with the HTTP status the route handler should answer with. */
export class UserError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

function parseSort(sort?: string): { column: string; ascending: boolean } | null {
  if (!sort) return null;
  try {
    const [first] = JSON.parse(sort) as { id?: string; desc?: boolean }[];
    if (first?.id && SORTABLE_COLUMNS.includes(first.id)) {
      return { column: first.id, ascending: !first.desc };
    }
  } catch {
    // Ignore a malformed sort value and fall back to the default order.
  }
  return null;
}

export async function getUsers(filters: UserFilters): Promise<UsersResponse> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(100, Math.max(1, filters.limit ?? 10));
  const from = (page - 1) * limit;

  let query = supabase.from(TABLE).select(COLUMNS, { count: 'exact' });

  // Search matches name or email. Characters that have a meaning in PostgREST filters are removed.
  const term = filters.search?.replace(/[,()*%_\\]/g, '').trim();
  if (term) {
    query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%`);
  }

  const roles = filters.roles?.split(',').filter(Boolean) ?? [];
  if (roles.length > 0) {
    query = query.in('role', roles);
  }

  // Newest first until a column header is used to sort.
  const sort = parseSort(filters.sort) ?? { column: 'created_at', ascending: false };
  query = query.order(sort.column, { ascending: sort.ascending });

  const { data, error, count } = await query.range(from, from + limit - 1);
  if (error) throw new UserError(error.message, 500);

  return { total_users: count ?? 0, users: data as User[] };
}

export async function createUser(data: UserCreatePayload): Promise<User> {
  const { data: row, error } = await supabase
    .from(TABLE)
    .insert({
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: data.role,
      status: 'invited'
    })
    .select(COLUMNS)
    .single();

  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      throw new UserError('A team member with this email already exists.', 409);
    }
    throw new UserError(error.message, 500);
  }

  return row as User;
}

export async function updateUser(id: string, patch: UserUpdatePayload): Promise<User> {
  const values: UserUpdatePayload = {};
  if (patch.role !== undefined) {
    if (!ROLES.includes(patch.role)) throw new UserError('Invalid role.', 400);
    values.role = patch.role;
  }
  if (patch.status !== undefined) {
    if (!STATUSES.includes(patch.status)) throw new UserError('Invalid status.', 400);
    values.status = patch.status;
  }
  if (Object.keys(values).length === 0) {
    throw new UserError('Nothing to update.', 400);
  }

  const { data, error } = await supabase.from(TABLE).update(values).eq('id', id).select(COLUMNS);

  if (error) throw new UserError(error.message, 500);
  // An update that matches no row is also the result of Row Level Security blocking it.
  if (!data || data.length === 0) throw new UserError('Team member not found.', 404);

  return data[0] as User;
}

export async function deleteUser(id: string): Promise<void> {
  const { data, error } = await supabase.from(TABLE).delete().eq('id', id).select('id');

  if (error) throw new UserError(error.message, 500);
  if (!data || data.length === 0) throw new UserError('Team member not found.', 404);
}
