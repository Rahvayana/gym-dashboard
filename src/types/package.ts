// Package types
export type MembershipPackage = {
  id: number;
  packageName: string;
  packageType: string;
  durationDays?: number;
  sessionCount?: number;
  price: number;
  description?: string;
  benefits?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PackageListParams = {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type CreatePackageRequest = {
  packageName: string;
  packageType: string;
  durationDays?: number;
  sessionCount?: number;
  price: number;
  description?: string;
  benefits?: string;
};

export type UpdatePackageRequest = {
  packageName?: string;
  packageType?: string;
  durationDays?: number;
  sessionCount?: number;
  price?: number;
  description?: string;
  benefits?: string;
  isActive?: boolean;
};
