import api from './api';
import { 
  ApiResponse, 
  PaginatedResponse, 
  Membership, 
  MembershipListParams,
  CreateMembershipRequest 
} from '@/types';
import { memberService } from './member-service';
import { format } from 'date-fns';

export const membershipService = {
  getMemberships: async (params?: MembershipListParams): Promise<PaginatedResponse<Membership>> => {
    const { data } = await api.get<ApiResponse<{
      items: Membership[];
      totalItems: number;
      totalPages: number;
      page: number;
      limit: number;
    }>>('/memberships', { params });
    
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

  getMembershipById: async (id: number): Promise<Membership> => {
    const { data } = await api.get<ApiResponse<Membership>>(`/memberships/${id}`);
    return data.data;
  },

  getMembershipsByMemberId: async (memberId: number): Promise<Membership[]> => {
    const { data } = await api.get<ApiResponse<Membership[]>>(`/members/${memberId}/memberships`);
    return data.data;
  },

  getActiveMembership: async (memberId: number): Promise<Membership | null> => {
    try {
      const { data } = await api.get<ApiResponse<Membership>>(`/memberships/member/${memberId}/active`);
      return data.data;
    } catch {
      return null;
    }
  },

  createMembership: async (membership: CreateMembershipRequest): Promise<Membership> => {
    const { data } = await api.post<ApiResponse<Membership>>('/memberships', membership);
    return data.data;
  },

  renewMembership: async (memberId: number, membership: CreateMembershipRequest): Promise<Membership> => {
    const { data } = await api.post<ApiResponse<Membership>>(`/memberships/member/${memberId}/renew`, membership);
    return data.data;
  },

  cancelMembership: async (id: number): Promise<void> => {
    await api.post(`/memberships/${id}/cancel`);
  },
};
