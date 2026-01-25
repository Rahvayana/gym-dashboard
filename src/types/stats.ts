import { Member } from './member';
import { Membership } from './membership';

export type DashboardStats = {
  totalMembers: number;
  activeMemberships: number;
  checkInsToday: number;
  monthlyRevenue: number;
  recentMembers: Member[];
  expiringMemberships: Membership[];
};
