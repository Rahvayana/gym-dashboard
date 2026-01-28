import { Member } from './member';
import { MembershipPackage } from './package';

// Membership types
export type Membership = {
  id: number;
  memberId: number;
  packageId: number;
  startDate: string;
  expiryDate: string;
  remainingPtSessions: number;
  status: 'active' | 'expired' | 'cancelled' | 'pending' | 'suspended';
  paymentMethod?: string;
  amountPaid?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  member?: Member;
  package?: MembershipPackage;
};

export type MembershipListParams = {
  page?: number;
  limit?: number;
  status?: string;
  memberId?: number;
  memberName?: string;
  packageId?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type CreateMembershipRequest = {
  memberId: number;
  packageId: number;
  startDate?: string;
  paymentMethod: string;
  amount: number;  notes?: string;
};