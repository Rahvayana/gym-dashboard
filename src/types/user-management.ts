// User Management Types

import { UserType } from './api';

export type UserListParams = {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  is_active?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type CreateUserRequest = {
  username: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'receptionist' | 'trainer' | 'manager';
  phone?: string;
  grantedMenuIds?: string[];
};

export type UpdateUserRequest = {
  email?: string;
  name?: string;
  role?: 'admin' | 'receptionist' | 'trainer' | 'manager';
  phone?: string;
  is_active?: boolean;
  grantedMenuIds?: string[];
};

export type UserStats = {
  total_users: number;
  active_users: number;
  admins: number;
  managers: number;
  receptionists: number;
  trainers: number;
};
