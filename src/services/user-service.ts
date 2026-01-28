import api from './api';
import { ApiResponse, PaginatedResponse, UserType, UserListParams, CreateUserRequest, UpdateUserRequest, UserStats } from '@/types';

export const userService = {
  // Get all users with pagination and filters
  getUsers: async (params?: UserListParams): Promise<PaginatedResponse<UserType>> => {
    const { data } = await api.get<ApiResponse<{
      users: UserType[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }>>('/users', { params });

    return {
      data: data.data.users,
      pagination: {
        page: data.data.page,
        limit: data.data.limit,
        total: data.data.total,
        total_pages: data.data.totalPages,
      },
    };
  },

  // Get user by ID
  getUserById: async (id: number): Promise<UserType> => {
    const { data } = await api.get<ApiResponse<UserType>>(`/users/${id}`);
    return data.data;
  },

  // Create new user
  createUser: async (userData: CreateUserRequest): Promise<UserType> => {
    const { data } = await api.post<ApiResponse<UserType>>('/users', userData);
    return data.data;
  },

  // Update user
  updateUser: async (id: number, userData: UpdateUserRequest): Promise<UserType> => {
    const { data } = await api.put<ApiResponse<UserType>>(`/users/${id}`, userData);
    return data.data;
  },

  // Delete user
  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },

  // Toggle user active status
  toggleUserStatus: async (id: number, isActive: boolean): Promise<UserType> => {
    const { data } = await api.patch<ApiResponse<UserType>>(`/users/${id}/status`, {
      is_active: isActive,
    });
    return data.data;
  },

  // Get user statistics
  getUserStats: async (): Promise<UserStats> => {
    const { data } = await api.get<ApiResponse<UserStats>>('/users/stats');
    return data.data;
  },

  // Reset user password
  resetPassword: async (id: number, newPassword: string): Promise<void> => {
    await api.post(`/users/${id}/reset-password`, { password: newPassword });
  },
};
