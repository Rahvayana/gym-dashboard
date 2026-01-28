import { Member } from './member';
import { Membership } from './membership';

export type DashboardRevenueTrendItem = {
  month: string;
  revenue: number;
};

export type NewMembershipsTrendItem = {
  month: string;
  count: number;
};

export type DashboardStats = {
  totalMembers: number;
  activeMemberships: number;
  checkInsToday: number;
  monthlyRevenue: number;
  recentMembers: Member[];
  expiringMemberships: Membership[];
  revenueTrend?: DashboardRevenueTrendItem[];
  newMembershipsTrend?: NewMembershipsTrendItem[];
};
