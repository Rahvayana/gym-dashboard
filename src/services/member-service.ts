import api from './api';
import { 
  ApiResponse, 
  PaginatedResponse, 
  Member, 
  MemberListParams,
  CreateMemberRequest,
  UpdateMemberRequest,
  MemberStats
} from '@/types';

export const memberService = {
  getMembers: async (params?: MemberListParams): Promise<PaginatedResponse<Member>> => {
    const { data } = await api.get<ApiResponse<{ items: Member[]; totalItems: number; totalPages: number; page: number; limit: number }>>('/members', { params });
    return {
      data: data.data.items,
      pagination: {
        page: data.data.page,
        limit: data.data.limit,
        total: data.data.totalItems,
        total_pages: data.data.totalPages
      }
    };
  },

  // Fetch all members across all pages
  getAllMembers: async (params?: MemberListParams): Promise<PaginatedResponse<Member>> => {
    // First, get the first page to know total pages
    const firstPage = await api.get<ApiResponse<{ items: Member[]; totalItems: number; totalPages: number; page: number; limit: number }>>('/members', { params: { ...params, page: 1 } });

    const totalPages = firstPage.data.data.totalPages;
    const allItems = [...firstPage.data.data.items];

    // Fetch remaining pages in parallel
    if (totalPages > 1) {
      const promises = [];
      for (let page = 2; page <= totalPages; page++) {
        promises.push(api.get<ApiResponse<{ items: Member[]; totalItems: number; totalPages: number; page: number; limit: number }>>('/members', { params: { ...params, page } }));
      }

      const responses = await Promise.all(promises);
      responses.forEach(response => {
        allItems.push(...response.data.data.items);
      });
    }

    return {
      data: allItems,
      pagination: {
        page: 1,
        limit: allItems.length,
        total: firstPage.data.data.totalItems,
        total_pages: 1
      }
    };
  },

  getMemberById: async (id: number): Promise<Member> => {
    const { data } = await api.get<ApiResponse<Member>>(`/members/${id}`);
    return data.data;
  },

  getMemberStats: async (id: number): Promise<MemberStats> => {
    const { data } = await api.get<ApiResponse<MemberStats>>(`/members/${id}/stats`);
    return data.data;
  },

  getMemberByCode: async (code: string): Promise<Member> => {
    const { data } = await api.get<ApiResponse<Member>>(`/members/code/${code}`);
    return data.data;
  },

  createMember: async (member: CreateMemberRequest): Promise<Member> => {
    const { data } = await api.post<ApiResponse<Member>>('/members', member);
    return data.data;
  },

  updateMember: async (id: number, member: UpdateMemberRequest): Promise<Member> => {
    const { data } = await api.put<ApiResponse<Member>>(`/members/${id}`, member);
    return data.data;
  },

  deleteMember: async (id: number): Promise<void> => {
    await api.delete(`/members/${id}`);
  },

  uploadPhoto: async (id: number, file: File): Promise<{ photo_url: string }> => {
    const formData = new FormData();
    formData.append('photo', file);
    const { data } = await api.post<ApiResponse<{ photo_url: string }>>(`/members/${id}/photo`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data.data;
  },
};