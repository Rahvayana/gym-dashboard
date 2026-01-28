// Revenue Report Types
export type RevenueReportPeriod = {
  startDate: string;
  endDate: string;
  groupBy: 'day' | 'week' | 'month';
};

export type RevenueReportSummary = {
  totalRevenue: number;
  membershipRevenue: number;
  ptSessionRevenue: number;
  transactionCount: number;
};

export type RevenueTrendItem = {
  period: string;
  totalRevenue: number;
  membershipRevenue: number;
  ptSessionRevenue: number;
  transactionCount: number;
};

export type PaymentMethodBreakdown = {
  method: string;
  method_display: string;
  amount: number;
  percentage: number;
  count: number;
};

export type RevenueReport = {
  period: RevenueReportPeriod;
  summary: RevenueReportSummary;
  trends: RevenueTrendItem[];
  paymentMethods: PaymentMethodBreakdown[];
};

export type RevenueReportParams = {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'week' | 'month';
};

// Member Statistics Types
export type MemberReportPeriod = {
  startDate: string;
  endDate: string;
};

export type MemberReportSummary = {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  newMembers: number;
  renewedMemberships: number;
  expiredMemberships: number;
};

export type MembershipStatusBreakdown = {
  status: string;
  count: number;
  percentage: number;
};

export type MemberTrendItem = {
  period: string;
  newMembers: number;
  activeMembers: number;
  expiredMemberships: number;
};

export type PopularPackage = {
  packageName: string;
  packageType: string;
  activeCount: number;
};

export type MemberReport = {
  period: MemberReportPeriod;
  summary: MemberReportSummary;
  membershipStatus: MembershipStatusBreakdown[];
  trends: MemberTrendItem[];
  popularPackages: PopularPackage[];
};

export type MemberReportParams = {
  startDate?: string;
  endDate?: string;
};

// Attendance Report Types
export type AttendanceReportPeriod = {
  startDate: string;
  endDate: string;
};

export type AttendanceReportSummary = {
  totalCheckIns: number;
  uniqueMembers: number;
  averageDailyCheckIns: number;
  peakDay: string;
};

export type AttendanceDailyTrend = {
  date: string;
  totalCheckIns: number;
  uniqueMembers: number;
  peakHour: string;
  peakHourCount: number;
};

export type DayOfWeekAnalysis = {
  day: string;
  totalCheckIns: number;
  averageCheckIns: number;
  uniqueMembers: number;
};

export type HourlyDistribution = {
  hour: string;
  checkIns: number;
};

export type AttendanceReport = {
  period: AttendanceReportPeriod;
  summary: AttendanceReportSummary;
  dailyTrends: AttendanceDailyTrend[];
  dayOfWeekAnalysis: DayOfWeekAnalysis[];
  hourlyDistribution: HourlyDistribution[];
};

export type AttendanceReportParams = {
  startDate?: string;
  endDate?: string;
};

// PT Session Report Types
export type PTSessionReportPeriod = {
  startDate: string;
  endDate: string;
};

export type PTSessionReportSummary = {
  totalSessions: number;
  completedSessions: number;
  cancelledSessions: number;
  noShowSessions: number;
  completionRate: number;
  totalRevenue: number;
};

export type TrainerPerformance = {
  trainerId: number;
  trainerName: string;
  totalSessions: number;
  completedSessions: number;
  completionRate: number;
  revenue: number;
  averageRating: number;
};

export type PTSessionTrend = {
  date: string;
  totalSessions: number;
  completedSessions: number;
  cancelledSessions: number;
  revenue: number;
};

export type TimeSlotDistribution = {
  slot: string;
  totalSessions: number;
  utilization: number;
};

export type PTSessionReport = {
  period: PTSessionReportPeriod;
  summary: PTSessionReportSummary;
  trainerPerformance: TrainerPerformance[];
  sessionTrends: PTSessionTrend[];
  timeSlotDistribution: TimeSlotDistribution[];
};

export type PTSessionReportParams = {
  startDate?: string;
  endDate?: string;
};
