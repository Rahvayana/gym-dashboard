import { Attendance } from './attendance';

// Member types
export type Member = {
  id: number;
  memberCode: string;
  name: string;
  email: string;
  phone: string;
  nik?: string;
  dateOfBirth?: string;
  gender: string;
  address?: string;
  emergencyContact?: string;
  emergencyContactPhone?: string;
  photoPath?: string;
  status: 'active' | 'inactive';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  // Computed fields from backend
  currentMembership?: any;
  activeAttendance?: Attendance;
};

export type MemberListParams = {
  page?: number;
  limit?: number;
  search?: string;
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  sort?: string;
  order?: 'asc' | 'desc';
  expiringBefore?: string;
};

export type CreateMemberRequest = {
  name: string;
  email: string;
  phone: string;
  nik?: string;
  dateOfBirth?: string;
  gender: 'male' | 'female' | 'other';
  address?: string;
  emergencyContact?: string;
  emergencyContactPhone?: string;
  notes?: string;
  photo?: string;
};

export type UpdateMemberRequest = {
  name?: string;
  email?: string;
  phone?: string;
  nik?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  emergencyContact?: string;
  emergencyContactPhone?: string;
  status?: 'active' | 'inactive';
  notes?: string;
  photo?: string;
};

export type MemberStats = {
  totalVisits: number;
  totalSpent: number;
  activeMemberships: number;
  lastVisitDate?: string;
  membershipExpiryDate?: string;
};
