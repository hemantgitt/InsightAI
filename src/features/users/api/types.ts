export const ROLES = ['admin', 'manager', 'developer', 'designer', 'qa'] as const;
export const STATUSES = ['active', 'invited', 'inactive'] as const;

export type Role = (typeof ROLES)[number];
export type Status = (typeof STATUSES)[number];

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: Status;
  created_at: string;
};

export type UserFilters = {
  page?: number;
  limit?: number;
  roles?: string;
  search?: string;
  sort?: string;
};

export type UsersResponse = {
  total_users: number;
  users: User[];
};

export type UserCreatePayload = {
  name: string;
  email: string;
  role: Role;
};

export type UserUpdatePayload = {
  role?: Role;
  status?: Status;
};
