import api from './api';
import { 
  ApiResponse, 
  PaginatedResponse, 
  MembershipPackage, 
  PackageListParams,
  CreatePackageRequest,
  UpdatePackageRequest 
} from '@/types';

export const packageService = {
  getPackages: async (params?: PackageListParams): Promise<PaginatedResponse<MembershipPackage>> => {
    const { data } = await api.get<ApiResponse<{ packages: MembershipPackage[]; pagination: any }>>('/packages', { params });
    return {
      data: data.data.packages,
      pagination: data.data.pagination
    };
  },

  getPackageById: async (id: number): Promise<MembershipPackage> => {
    const { data } = await api.get<ApiResponse<MembershipPackage>>(`/packages/${id}`);
    return data.data;
  },

  getActivePackages: async (): Promise<PaginatedResponse<MembershipPackage>> => {
    const { data } = await api.get<ApiResponse<{
      packages: MembershipPackage[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        total_pages: number;
      };
    }>>('/packages', { params: { isActive: true, limit: 100 } });
    
    return {
      data: data.data.packages,
      pagination: {
        page: data.data.pagination.page,
        limit: data.data.pagination.limit,
        total: data.data.pagination.total,
        total_pages: data.data.pagination.total_pages,
      }
    };
  },

  createPackage: async (pkg: CreatePackageRequest): Promise<MembershipPackage> => {
    const { data } = await api.post<ApiResponse<MembershipPackage>>('/packages', pkg);
    return data.data;
  },

  updatePackage: async (id: number, pkg: UpdatePackageRequest): Promise<MembershipPackage> => {
    const { data } = await api.put<ApiResponse<MembershipPackage>>(`/packages/${id}`, pkg);
    return data.data;
  },

  deletePackage: async (id: number): Promise<void> => {
    await api.delete(`/packages/${id}`);
  },
};
