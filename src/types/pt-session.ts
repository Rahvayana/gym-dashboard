import { Member } from './member';
import { Trainer } from './trainer';

// PT Session types
export type PTSession = {
  id: number;
  trainerId: number;
  memberId: number;
  membershipId?: number;
  sessionDate: string;
  sessionTime: string;
  durationMinutes: number;
  price: number;
  trainerFee: number;
  paymentMethod: string;
  sessionStatus: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  notes?: { String: string; Valid: boolean } | string;
  rating?: { Int64: number; Valid: boolean } | number;
  feedback?: { String: string; Valid: boolean } | string;
  createdAt: string;
  updatedAt: string;
  trainer?: Trainer;
  member?: Member;
};

export type PTSessionListParams = {
  page?: number;
  limit?: number;
  status?: string;
  trainerId?: number;
  memberId?: number;
  trainerName?: string;
  memberName?: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type CreatePTSessionRequest = {
  trainerId: number;
  memberId: number;
  membershipId?: number;
  sessionDate: string;
  sessionTime: string;
  durationMinutes: number;
  notes?: string;
  price?: number;
  paymentMethod?: string;
};

export type UpdatePTSessionRequest = {
  sessionTime?: string;
  durationMinutes?: number;
  sessionStatus?: string;
  notes?: string;
  rating?: number;
  feedback?: string;
};
