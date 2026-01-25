import api from './api';
import { ApiResponse, PaginatedResponse, Attendance, CheckInRequest } from '@/types';

export const attendanceService = {
  checkIn: async (request: CheckInRequest): Promise<Attendance> => {
    const { data } = await api.post<ApiResponse<Attendance>>('/attendance/check-in', request);
    return data.data;
  },

  checkOut: async (memberId: number): Promise<Attendance> => {
    const { data } = await api.post<ApiResponse<Attendance>>(`/attendance/check-out/${memberId}`);
    return data.data;
  },

  getAttendances: async (page = 1, limit = 10): Promise<PaginatedResponse<Attendance>> => {
    const { data } = await api.get<ApiResponse<{
      items: Attendance[];
      totalItems: number;
      totalPages: number;
      page: number;
      limit: number;
    }>>('/attendance', { params: { page, limit } });
    
    return {
      data: data.data.items,
      pagination: {
        page: data.data.page,
        limit: data.data.limit,
        total: data.data.totalItems,
        total_pages: data.data.totalPages,
      }
    };
  },
};
