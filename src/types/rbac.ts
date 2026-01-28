// RBAC (Role-Based Access Control) Types

export type MenuItem = {
  id: string;
  name: string;
  path: string;
  icon?: string;
  parentId?: string | null;
  order: number;
  description?: string;
  children?: MenuItem[];
};

export type RoleTemplate = {
  role: 'admin' | 'receptionist' | 'trainer' | 'manager';
  menuIds: string[];
};

export type UserPermissions = {
  userId: number;
  role: string;
  grantedMenuIds: string[];
  effectivePermissions: string[];
};

export type PermissionUpdateRequest = {
  role: string;
  grantedMenuIds: string[];
};

export type MenuTreeItem = MenuItem & {
  checked: boolean;
  indeterminate?: boolean;
  children?: MenuTreeItem[];
};

// Helper type for form state
export type PermissionFormData = {
  role: 'admin' | 'receptionist' | 'trainer' | 'manager';
  selectedMenus: string[];
};
