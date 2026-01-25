// API response types
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  error?: string;
};

export type PaginatedResponse<T> = {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};

// Auth types
export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  user: UserType;
};

export type UserType = {
  id: number;
  username: string;
  email: string;
  name: string;
  role: 'admin' | 'receptionist' | 'trainer' | 'manager';
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type RegisterUserRequest = {
  username: string;
  email: string;
  password: string;
  fullName: string;
  role: 'admin' | 'receptionist' | 'trainer' | 'manager';
};

export type ChangePasswordRequest = {
  oldPassword: string;
  newPassword: string;
};
