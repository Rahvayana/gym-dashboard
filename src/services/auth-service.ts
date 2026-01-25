import api from './api';
import { ApiResponse, LoginRequest, LoginResponse, UserType, ChangePasswordRequest, RegisterUserRequest } from '@/types';

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
    return data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getCurrentUser: async (): Promise<UserType> => {
    const { data } = await api.get<ApiResponse<UserType>>('/auth/me');
    return data.data;
  },

  changePassword: async (req: ChangePasswordRequest): Promise<void> => {
    await api.post('/auth/change-password', req);
  },

  register: async (req: RegisterUserRequest): Promise<UserType> => {
    const { data } = await api.post<ApiResponse<UserType>>('/auth/register', req);
    return data.data;
  },
};
