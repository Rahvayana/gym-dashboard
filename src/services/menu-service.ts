// Menu & Permission Service
import { api } from './api';
import type {
  MenuItem,
  RoleTemplate,
  UserPermissions,
  PermissionUpdateRequest,
} from '@/types/rbac';
import type { PaginatedResponse, ApiResponse } from '@/types/api';

export const menuService = {
  /**
   * Get all menu items (flat list)
   */
  getAllMenus: async (): Promise<MenuItem[]> => {
    const { data } = await api.get<ApiResponse<MenuItem[]>>('/menus');
    return data.data;
  },

  /**
   * Get menu tree structure
   */
  getMenuTree: async (): Promise<MenuItem[]> => {
    const { data } = await api.get<ApiResponse<MenuItem[]>>('/menus/tree');
    return data.data;
  },

  /**
   * Get role template (default permissions for a role)
   */
  getRoleTemplate: async (role: string): Promise<RoleTemplate> => {
    const { data } = await api.get<ApiResponse<RoleTemplate>>(`/menus/roles/${role}`);
    return data.data;
  },

  /**
   * Get user's permissions (role + custom overrides)
   */
  getUserPermissions: async (userId: number): Promise<UserPermissions> => {
    const { data } = await api.get<ApiResponse<UserPermissions>>(`/users/${userId}/permissions`);
    return data.data;
  },

  /**
   * Update user's permissions (role + custom menu grants)
   */
  updateUserPermissions: async (
    userId: number,
    permissions: PermissionUpdateRequest
  ): Promise<UserPermissions> => {
    const { data } = await api.put<ApiResponse<UserPermissions>>(
      `/users/${userId}/permissions`,
      permissions
    );
    return data.data;
  },

  /**
   * Check if user has access to a specific menu
   */
  hasMenuAccess: async (userId: number, menuId: string): Promise<boolean> => {
    const permissions = await menuService.getUserPermissions(userId);
    return permissions.effectivePermissions.includes(menuId);
  },
};
