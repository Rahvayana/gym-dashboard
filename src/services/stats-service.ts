import api from './api';
import { ApiResponse, DashboardStats } from '@/types';

export const statsService = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    const { data } = await api.get<ApiResponse<DashboardStats>>('/stats/dashboard');
    return data.data;
  },
};
