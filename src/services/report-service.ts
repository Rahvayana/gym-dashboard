import api from './api';
import {
  RevenueReport,
  MemberReport,
  RevenueReportParams,
  MemberReportParams,
  AttendanceReport,
  AttendanceReportParams,
  PTSessionReport,
  PTSessionReportParams,
} from '@/types';

export const reportService = {
  // Revenue Reports
  getRevenueReport: async (params?: RevenueReportParams): Promise<RevenueReport> => {
    const { data } = await api.get<RevenueReport>('/reports/revenue', { params });
    return data;
  },

  // Member Statistics
  getMemberReport: async (params?: MemberReportParams): Promise<MemberReport> => {
    const { data } = await api.get<MemberReport>('/reports/members', { params });
    return data;
  },

  // Attendance Reports
  getAttendanceReport: async (params?: AttendanceReportParams): Promise<AttendanceReport> => {
    const { data } = await api.get<AttendanceReport>('/reports/attendance', { params });
    return data;
  },

  // PT Session Reports
  getPTSessionReport: async (params?: PTSessionReportParams): Promise<PTSessionReport> => {
    const { data } = await api.get<PTSessionReport>('/reports/pt-sessions', { params });
    return data;
  },
};
