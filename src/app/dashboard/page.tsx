'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, Badge, Button } from '@/components/ui';
import { statsService } from '@/services';
import { useLanguage } from '@/contexts';
import { Users, CreditCard, UserCheck, TrendingUp, Eye, DollarSign, UserPlus } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/format';
import Link from 'next/link';
import { getMembershipStatusColor } from '@/utils/helpers';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const { t } = useLanguage();
  const { data: statsData, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => statsService.getDashboardStats(),
  });

  // Format revenue to compact format (e.g., 5 Juta, 10 Mil)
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

  const stats = [
    {
      title: t('total_members'),
      value: statsData?.totalMembers || 0,
      icon: <Users className="h-5 w-5 text-primary" />, // Added text-primary for accent
      description: t('total_members'),
    },
    {
      title: t('active_memberships'),
      value: statsData?.activeMemberships || 0,
      icon: <CreditCard className="h-5 w-5 text-primary" />,
      description: t('active_memberships'),
    },
    {
      title: t('check_ins_today'),
      value: statsData?.checkInsToday || 0,
      icon: <UserCheck className="h-5 w-5 text-primary" />,
      description: t('check_ins_today'),
    },
    {
      title: t('monthly_revenue'),
      value: formatCurrency(statsData?.monthlyRevenue || 0),
      icon: <TrendingUp className="h-5 w-5 text-primary" />,
      description: t('monthly_revenue'),
    },
  ];

  const recentMembers = statsData?.recentMembers || [];
  const expiringMemberships = statsData?.expiringMemberships || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('dashboard')}</h1>
        <p className="text-muted-foreground mt-2">{t('welcome_msg')}</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <div className="p-2 bg-primary/10 rounded-full">{stat.icon}</div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-8 w-24 bg-muted animate-pulse rounded"></div>
              ) : (
                <div className="text-3xl font-bold">{stat.value}</div>
              )}
              {/* <p className="text-xs text-muted-foreground mt-1">{stat.description}</p> */}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Graphs Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Revenue Trend - Line Chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600 dark:text-green-400" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[300px] w-full bg-muted animate-pulse rounded-md"></div>
            ) : !statsData?.revenueTrend || statsData.revenueTrend.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[300px] text-center text-muted-foreground">
                <TrendingUp className="h-12 w-12 mb-3 opacity-50" />
                <p className="text-sm">No revenue data available</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={statsData.revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    tickFormatter={formatCompactRevenue}
                  />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* New Memberships Trend - Bar Chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              New Memberships
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[300px] w-full bg-muted animate-pulse rounded-md"></div>
            ) : !statsData?.newMembershipsTrend || statsData.newMembershipsTrend.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[300px] text-center text-muted-foreground">
                <UserPlus className="h-12 w-12 mb-3 opacity-50" />
                <p className="text-sm">No membership data available</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statsData.newMembershipsTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="month"
                    className="text-xs"
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <YAxis
                    tick={{ fill: 'hsl(var(--muted-foreground))' }}
                  />
                  <Tooltip
                    formatter={(value: number) => `${value} members`}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="hsl(var(--primary))"
                    radius={[8, 8, 0, 0]}
                    className="hover:opacity-80 transition-opacity duration-200 cursor-pointer"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-sm col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t('recent_members')}</CardTitle>
            <Link href="/dashboard/members">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                {t('view_all')}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 w-full bg-muted animate-pulse rounded-md"></div>
                ))}
              </div>
            ) : recentMembers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <Users className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">{t('no_recent_members')}</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>{t('name')}</TableHead>
                    <TableHead>{t('joined')}</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentMembers.map((member) => (
                    <TableRow key={member.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                            {member.name.charAt(0)}
                          </div>
                          {member.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(member.createdAt)}</TableCell>
                      <TableCell>
                        <Link href={`/dashboard/members/${member.id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm col-span-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">{t('expiring_memberships')}</CardTitle>
            <Link href="/dashboard/memberships">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                {t('view_all')}
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 w-full bg-muted animate-pulse rounded-md"></div>
                ))}
              </div>
            ) : expiringMemberships.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                <CreditCard className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm">{t('no_expiring_memberships')}</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>{t('name')}</TableHead>
                    <TableHead>{t('expires')}</TableHead>
                    <TableHead>{t('status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expiringMemberships.map((membership) => (
                    <TableRow key={membership.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">
                         <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground text-xs font-bold">
                            {membership.member?.name.charAt(0)}
                          </div>
                          {membership.member?.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(membership.expiryDate)}</TableCell>
                      <TableCell>
                        <Badge variant={getMembershipStatusColor(membership.status)}>
                          {membership.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
