'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';
import { reportService } from '@/services';
import { useLanguage } from '@/contexts';
import {
  BarChart3,
  DollarSign,
  Users,
  Download,
  Calendar,
  TrendingUp,
  FileText,
  Package,
  CreditCard,
} from 'lucide-react';
import { formatCurrency, formatDate, formatChartDate } from '@/utils/format';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

type ReportTab = 'revenue' | 'members' | 'attendance' | 'pt-sessions';
type GroupBy = 'day' | 'week' | 'month';
type QuickDateRange = '7d' | '30d' | '90d' | '12m' | 'custom';

const COLORS = [
  'hsl(var(--primary))',      // Blue
  'hsl(142, 76%, 36%)',       // Green
  'hsl(25, 95%, 53%)',        // Orange
  'hsl(280, 65%, 60%)',       // Purple
  'hsl(340, 82%, 56%)',       // Pink
  'hsl(190, 90%, 50%)',       // Cyan
  'hsl(45, 93%, 47%)',        // Gold
  'hsl(var(--muted))',        // Gray
];

export default function ReportsPage() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<ReportTab>('revenue');
  const [quickDateRange, setQuickDateRange] = useState<QuickDateRange>('30d');
  const [groupBy, setGroupBy] = useState<GroupBy>('day');

  // Calculate date range
  const getDateRange = () => {
    const endDate = new Date();
    const startDate = new Date();

    switch (quickDateRange) {
      case '7d':
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(endDate.getDate() - 90);
        break;
      case '12m':
        startDate.setMonth(endDate.getMonth() - 12);
        break;
      default:
        startDate.setDate(endDate.getDate() - 30);
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };
  };

  const dateRange = getDateRange();

  // Fetch Revenue Report
  const { data: revenueReport, isLoading: revenueLoading } = useQuery({
    queryKey: ['revenue-report', dateRange.startDate, dateRange.endDate, groupBy],
    queryFn: () =>
      reportService.getRevenueReport({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        groupBy,
      }),
    enabled: activeTab === 'revenue',
  });

  // Fetch Member Report
  const { data: memberReport, isLoading: memberLoading } = useQuery({
    queryKey: ['member-report', dateRange.startDate, dateRange.endDate],
    queryFn: () =>
      reportService.getMemberReport({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
    enabled: activeTab === 'members',
  });

  // Fetch Attendance Report
  const { data: attendanceReport, isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendance-report', dateRange.startDate, dateRange.endDate],
    queryFn: () =>
      reportService.getAttendanceReport({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
    enabled: activeTab === 'attendance',
  });

  // Fetch PT Session Report
  const { data: ptSessionReport, isLoading: ptSessionLoading } = useQuery({
    queryKey: ['pt-session-report', dateRange.startDate, dateRange.endDate],
    queryFn: () =>
      reportService.getPTSessionReport({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
    enabled: activeTab === 'pt-sessions',
  });

  // Export to PDF
  const exportToPDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text(activeTab === 'revenue' ? 'Revenue Report' : 'Member Statistics Report', 14, 22);

    // Date range
    doc.setFontSize(10);
    const formattedStartDate = formatDate(dateRange.startDate);
    const formattedEndDate = formatDate(dateRange.endDate);
    doc.text(`Period: ${formattedStartDate} to ${formattedEndDate}`, 14, 30);

    if (activeTab === 'revenue' && revenueReport) {
      // Summary
      doc.setFontSize(12);
      doc.text('Summary', 14, 40);

      const summaryData = [
        ['Total Revenue', formatCurrency(revenueReport.summary.totalRevenue)],
        ['Membership Revenue', formatCurrency(revenueReport.summary.membershipRevenue)],
        ['PT Session Revenue', formatCurrency(revenueReport.summary.ptSessionRevenue)],
        ['Transactions', revenueReport.summary.transactionCount.toString()],
      ];

      autoTable(doc, {
        startY: 45,
        head: [['Metric', 'Value']],
        body: summaryData,
      });

      // Payment Methods
      const finalY = (doc as any).lastAutoTable?.finalY || 70;
      doc.text('Payment Methods', 14, finalY + 15);

      const paymentData = revenueReport.paymentMethods.map((pm) => [
        pm.method_display || '-',
        formatCurrency(pm.amount),
        `${pm.percentage.toFixed(1)}%`,
        pm.count.toString(),
      ]);

      autoTable(doc, {
        startY: finalY + 20,
        head: [['Method', 'Amount', 'Percentage', 'Count']],
        body: paymentData,
      });

      doc.save(`${activeTab}-report-${dateRange.startDate}-${dateRange.endDate}.pdf`);
    } else if (activeTab === 'members' && memberReport) {
      // Summary
      doc.setFontSize(12);
      doc.text('Summary', 14, 40);

      autoTable(doc, {
        startY: 45,
        head: [['Metric', 'Value']],
        body: [
          ['Total Members', memberReport.summary.totalMembers.toString()],
          ['Active Members', memberReport.summary.activeMembers.toString()],
          ['Inactive Members', memberReport.summary.inactiveMembers.toString()],
          ['New Members', memberReport.summary.newMembers.toString()],
          ['Renewed Memberships', memberReport.summary.renewedMemberships.toString()],
          ['Expired Memberships', memberReport.summary.expiredMemberships.toString()],
        ],
      });

      // Popular Packages
      const finalY = (doc as any).lastAutoTable?.finalY || 90;
      doc.text('Popular Packages', 14, finalY + 15);

      autoTable(doc, {
        startY: finalY + 20,
        head: [['Package', 'Active Count']],
        body: memberReport.popularPackages.map((pkg) => [pkg.packageName, pkg.activeCount.toString()]),
      });

      doc.save(`${activeTab}-report-${dateRange.startDate}-${dateRange.endDate}.pdf`);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    if (activeTab === 'revenue' && revenueReport) {
      // Summary sheet
      const summaryData = [
        ['Metric', 'Value'],
        ['Total Revenue', revenueReport.summary.totalRevenue],
        ['Membership Revenue', revenueReport.summary.membershipRevenue],
        ['PT Session Revenue', revenueReport.summary.ptSessionRevenue],
        ['Transactions', revenueReport.summary.transactionCount],
      ];
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

      // Trends sheet
      const trendsData = [
        ['Period', 'Total Revenue', 'Membership Revenue', 'PT Session Revenue', 'Transactions'],
        ...revenueReport.trends.map((t) => [
          t.period,
          t.totalRevenue,
          t.membershipRevenue,
          t.ptSessionRevenue,
          t.transactionCount,
        ]),
      ];
      const trendsWs = XLSX.utils.aoa_to_sheet(trendsData);
      XLSX.utils.book_append_sheet(wb, trendsWs, 'Trends');

      // Payment Methods sheet
      const paymentData = [
        ['Method', 'Amount', 'Percentage', 'Count'],
        ...revenueReport.paymentMethods.map((pm) => [pm.method_display, pm.amount, pm.percentage, pm.count]),
      ];
      const paymentWs = XLSX.utils.aoa_to_sheet(paymentData);
      XLSX.utils.book_append_sheet(wb, paymentWs, 'Payment Methods');
    } else if (activeTab === 'members' && memberReport) {
      // Summary sheet
      const summaryData = [
        ['Metric', 'Value'],
        ['Total Members', memberReport.summary.totalMembers],
        ['Active Members', memberReport.summary.activeMembers],
        ['Inactive Members', memberReport.summary.inactiveMembers],
        ['New Members', memberReport.summary.newMembers],
        ['Renewed Memberships', memberReport.summary.renewedMemberships],
        ['Expired Memberships', memberReport.summary.expiredMemberships],
      ];
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

      // Trends sheet
      const trendsData = [
        ['Period', 'New Members', 'Active Members', 'Expired Memberships'],
        ...memberReport.trends.map((t) => [t.period, t.newMembers, t.activeMembers, t.expiredMemberships]),
      ];
      const trendsWs = XLSX.utils.aoa_to_sheet(trendsData);
      XLSX.utils.book_append_sheet(wb, trendsWs, 'Trends');

      // Popular Packages sheet
      const packagesData = [
        ['Package', 'Type', 'Active Count'],
        ...memberReport.popularPackages.map((pkg) => [pkg.packageName, pkg.packageType, pkg.activeCount]),
      ];
      const packagesWs = XLSX.utils.aoa_to_sheet(packagesData);
      XLSX.utils.book_append_sheet(wb, packagesWs, 'Popular Packages');
    }

    XLSX.writeFile(wb, `${activeTab}-report-${dateRange.startDate}-${dateRange.endDate}.xlsx`);
  };

  const formatCompactRevenue = (value: number): string => {
    if (value >= 1000000) {
      const juta = value / 1000000;
      return `${juta.toFixed(juta % 1 === 0 ? 0 : 1)} Juta`;
    }
    if (value >= 1000) {
      const mil = value / 1000;
      return `${mil.toFixed(mil % 1 === 0 ? 0 : 1)} Mil`;
    }
    return value.toString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('reports')}</h1>
          <p className="text-muted-foreground mt-2">View analytics and reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportToPDF} className="gap-2">
            <FileText className="h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={exportToExcel} className="gap-2">
            <Download className="h-4 w-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-6">
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Select value={quickDateRange} onValueChange={(value) => setQuickDateRange(value as QuickDateRange)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                  <SelectItem value="90d">Last 90 Days</SelectItem>
                  <SelectItem value="12m">Last 12 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {activeTab === 'revenue' && (
              <div className="space-y-2">
                <Label>Group By</Label>
                <Select value={groupBy} onValueChange={(value) => setGroupBy(value as GroupBy)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Day</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="month">Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Period</Label>
              <div className="flex items-center gap-2 text-sm text-muted-foreground h-10 px-3 rounded-md border bg-muted/50">
                <Calendar className="h-4 w-4" />
                {dateRange.startDate} to {dateRange.endDate}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as ReportTab)} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 gap-2">
          <TabsTrigger value="revenue" className="gap-2">
            <DollarSign className="h-4 w-4" />
            Revenue
          </TabsTrigger>
          <TabsTrigger value="members" className="gap-2">
            <Users className="h-4 w-4" />
            Members
          </TabsTrigger>
          <TabsTrigger value="attendance" className="gap-2">
            <FileText className="h-4 w-4" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="pt-sessions" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            PT Sessions
          </TabsTrigger>
        </TabsList>

        {/* Revenue Reports Tab */}
        <TabsContent value="revenue" className="space-y-6">
          {revenueReport && (
            <>
              {/* Summary Cards */}
              <div className="grid gap-6 md:grid-cols-4">
                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                      <DollarSign className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(revenueReport.summary.totalRevenue)}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Membership Revenue</CardTitle>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                      <CreditCard className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(revenueReport.summary.membershipRevenue)}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">PT Session Revenue</CardTitle>
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                      <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(revenueReport.summary.ptSessionRevenue)}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Transactions</CardTitle>
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                      <BarChart3 className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{revenueReport.summary.transactionCount}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Trend Chart */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Revenue Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={revenueReport.trends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="period" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} tickFormatter={formatCompactRevenue} />
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="membershipRevenue" name="Membership Revenue" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="ptSessionRevenue" name="PT Session Revenue" fill="hsl(var(--secondary))" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Payment Methods Distribution */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Payment Methods</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={revenueReport.paymentMethods}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ method_display, percentage }) => `${method_display} (${percentage.toFixed(0)}%)`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="amount"
                        >
                          {revenueReport.paymentMethods.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Payment Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-5">
                      {revenueReport.paymentMethods
                        .filter((pm) => pm.amount > 0 && pm.method_display)
                        .map((pm, index) => (
                          <div key={pm.method} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-4 h-4 rounded-full shadow-sm"
                                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                ></div>
                                <span className="font-semibold text-sm">{pm.method_display}</span>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-sm">{formatCurrency(pm.amount)}</div>
                                <div className="text-xs text-muted-foreground">
                                  {pm.percentage.toFixed(1)}%
                                </div>
                              </div>
                            </div>
                            <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${pm.percentage}%`,
                                  backgroundColor: COLORS[index % COLORS.length],
                                }}
                              />
                            </div>
                            <div className="text-xs text-muted-foreground pl-7">
                              {pm.count} transaction{pm.count !== 1 ? 's' : ''}
                            </div>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* Member Statistics Tab */}
        <TabsContent value="members" className="space-y-6">
          {memberReport && (
            <>
              {/* Summary Cards */}
              <div className="grid gap-6 md:grid-cols-4">
                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                      <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{memberReport.summary.totalMembers}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Active Members</CardTitle>
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                      <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {memberReport.summary.activeMembers}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">New Members</CardTitle>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                      <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">+{memberReport.summary.newMembers}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Renewed</CardTitle>
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                      <CreditCard className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{memberReport.summary.renewedMemberships}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Membership Status Distribution */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Membership Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={memberReport.membershipStatus}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ status, percentage }) => `${status} (${percentage.toFixed(0)}%)`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {memberReport.membershipStatus.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Status Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-5">
                      {memberReport.membershipStatus.map((status, index) => (
                        <div key={status.status} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-4 h-4 rounded-full shadow-sm"
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              ></div>
                              <span className="font-semibold text-sm capitalize">{status.status}</span>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-sm">{status.count} members</div>
                              <div className="text-xs text-muted-foreground">{status.percentage.toFixed(1)}%</div>
                            </div>
                          </div>
                          <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${status.percentage}%`,
                                backgroundColor: COLORS[index % COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Popular Packages */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Popular Packages</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={memberReport.popularPackages} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="category" dataKey="packageName" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <YAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Bar dataKey="activeCount" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Attendance Reports Tab */}
        <TabsContent value="attendance" className="space-y-6">
          {attendanceReport && (
            <>
              {/* Summary Cards */}
              <div className="grid gap-6 md:grid-cols-4">
                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Check-ins</CardTitle>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                      <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{attendanceReport.summary.totalCheckIns}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Unique Members</CardTitle>
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                      <Users className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{attendanceReport.summary.uniqueMembers}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Avg Daily</CardTitle>
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                      <BarChart3 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{attendanceReport.summary.averageDailyCheckIns}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Peak Day</CardTitle>
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                      <TrendingUp className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{attendanceReport.summary.peakDay}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Attendance Trend Chart */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Daily Attendance Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={attendanceReport.dailyTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(value) => formatChartDate(value, language)}
                      />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip
                        labelFormatter={(value) => formatChartDate(value, language)}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="totalCheckIns" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ fill: 'hsl(var(--primary))' }} name="Total Check-ins" />
                      <Line type="monotone" dataKey="uniqueMembers" stroke="hsl(142, 76%, 36%)" strokeWidth={3} dot={{ fill: 'hsl(142, 76%, 36%)' }} name="Unique Members" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Day of Week Analysis & Hourly Distribution */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Day of Week Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={attendanceReport.dayOfWeekAnalysis} layout="horizontal">
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis type="category" dataKey="day" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Bar dataKey="totalCheckIns" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Hourly Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <AreaChart data={attendanceReport.hourlyDistribution}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="hour" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Area type="monotone" dataKey="checkIns" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.6} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>

        {/* PT Sessions Reports Tab */}
        <TabsContent value="pt-sessions" className="space-y-6">
          {ptSessionReport && (
            <>
              {/* Summary Cards */}
              <div className="grid gap-6 md:grid-cols-4">
                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total Sessions</CardTitle>
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                      <TrendingUp className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{ptSessionReport.summary.totalSessions}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
                    <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                      <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {ptSessionReport.summary.completionRate.toFixed(1)}%
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">PT Revenue</CardTitle>
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                      <DollarSign className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(ptSessionReport.summary.totalRevenue)}</div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Cancelled</CardTitle>
                    <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
                      <BarChart3 className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                      {ptSessionReport.summary.cancelledSessions}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {ptSessionReport.summary.noShowSessions} no-show
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Session Trends Chart */}
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle>Session Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={ptSessionReport.sessionTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        tickFormatter={(value) => formatChartDate(value, language)}
                      />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                      <Tooltip
                        labelFormatter={(value) => formatChartDate(value, language)}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="completedSessions" fill="hsl(142, 76%, 36%)" radius={[8, 8, 0, 0]} name="Completed" />
                      <Bar dataKey="cancelledSessions" fill="hsl(25, 95%, 53%)" radius={[8, 8, 0, 0]} name="Cancelled" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Trainer Performance & Time Slot Distribution */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Trainer Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {ptSessionReport.trainerPerformance.map((trainer, index) => (
                        <div key={trainer.trainerId} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                                {trainer.trainerName.charAt(0)}
                              </div>
                              <div>
                                <div className="font-semibold text-sm">{trainer.trainerName}</div>
                                <div className="text-xs text-muted-foreground">
                                  {trainer.totalSessions} sessions
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-sm">{trainer.completionRate.toFixed(0)}%</div>
                              <div className="text-xs text-muted-foreground">
                                {formatCurrency(trainer.revenue)}
                              </div>
                            </div>
                          </div>
                          <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70"
                              style={{ width: `${trainer.completionRate}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm">
                  <CardHeader>
                    <CardTitle>Time Slot Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={ptSessionReport.timeSlotDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ slot, totalSessions }) => `${slot.split(' - ')[0]} (${totalSessions})`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="totalSessions"
                        >
                          {ptSessionReport.timeSlotDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
