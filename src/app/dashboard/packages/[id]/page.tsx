'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { packageService, membershipService } from '@/services';
import { useLanguage } from '@/contexts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Package,
  Calendar,
  Users,
  DollarSign,
  Award,
  FileText,
  CheckCircle,
  Clock,
} from 'lucide-react';
import { formatDate, formatCurrency } from '@/utils/format';
import { useState } from 'react';

export default function PackageDetailPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const packageId = Number(params.id);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Format package type to readable name
  const formatPackageType = (type: string) => {
    const typeMap: Record<string, string> = {
      '10_pt': '10 PT Sessions',
      '20_pt': '20 PT Sessions',
      '1_month': '1 Month',
      '2_months': '2 Months',
      '3_months': '3 Months',
      '6_months': '6 Months',
      '12_months': '12 Months',
      '1_year': '1 Year',
    };

    if (typeMap[type]) {
      return typeMap[type];
    }

    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const { data: pkg, isLoading } = useQuery({
    queryKey: ['package', packageId],
    queryFn: () => packageService.getPackageById(packageId),
    enabled: !!packageId,
  });

  const { data: membershipsData } = useQuery({
    queryKey: ['memberships', 'package', packageId],
    queryFn: () => membershipService.getMemberships({ packageId }),
    enabled: !!packageId,
  });

  const deleteMutation = useMutation({
    mutationFn: () => packageService.deletePackage(packageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      router.push('/dashboard/packages');
    },
  });

  const memberships = membershipsData?.data || [];

  // Calculate stats
  const activeMemberships = memberships.filter((m) => m.status === 'active').length;
  const totalRevenue = memberships.reduce((acc, m) => acc + (m.package?.price || 0), 0);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground mb-4">Package not found.</p>
        <Link href="/dashboard/packages">
          <Button variant="outline">{t('back')}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div className="flex items-center gap-6">
          <Link href="/dashboard/packages">
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 border border-muted/20 hover:bg-muted/50">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>

          <div className="flex items-center gap-5">
            {/* Icon */}
            <div className="h-20 w-20 rounded-2xl bg-primary/10 border-2 border-background shadow-lg flex items-center justify-center text-3xl">
              <Package className="h-10 w-10 text-primary" />
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">{pkg.packageName}</h1>
                <Badge variant={pkg.isActive ? 'success' : 'secondary'} className="text-sm px-3 py-1 uppercase tracking-wider rounded-full shadow-sm">
                  {pkg.isActive ? t('active') : t('inactive')}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground mt-1">
                <span className="text-sm">{formatPackageType(pkg.packageType)}</span>
                <span>•</span>
                <span className="text-sm">{t('created')} {formatDate(pkg.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 ml-16 md:ml-0">
          <Link href={`/dashboard/packages/${packageId}/edit`}>
            <Button className="shadow-sm shadow-primary/20">
              <Edit className="h-4 w-4 mr-2" />
              {t('edit')}
            </Button>
          </Link>
          <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4 mr-2" />
                {t('delete')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('delete')} {t('packages')}</DialogTitle>
                <DialogDescription>{t('delete_confirm', { name: pkg.packageName })}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>{t('cancel')}</Button>
                <Button variant="destructive" onClick={() => deleteMutation.mutate()} isLoading={deleteMutation.isPending}>
                  {t('delete')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Primary Section (Left 66%) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-3">
                  <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-bold">{activeMemberships}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Active Members</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full mb-3">
                  <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-2xl font-bold">{formatCurrency(totalRevenue).replace(',00', '')}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Revenue</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-3">
                  <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-2xl font-bold">{memberships.length}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Total Sold</p>
              </CardContent>
            </Card>
          </div>

          {/* Package Details */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-muted/50 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Package Information
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">Price</label>
                  <div className="flex items-center gap-2 font-bold text-lg text-primary">
                    <DollarSign className="h-5 w-5" />
                    {formatCurrency(pkg.price)}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">Duration</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Clock className="h-4 w-4 text-muted-foreground/70" />
                    {pkg.durationDays ? `${pkg.durationDays} days` : '-'}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">PT Sessions</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Award className="h-4 w-4 text-muted-foreground/70" />
                    {pkg.sessionCount || '0'} sessions
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">Status</label>
                  <div className="flex items-center gap-2">
                    <Badge variant={pkg.isActive ? 'success' : 'secondary'} className="rounded-full px-3">
                      {pkg.isActive ? t('active') : t('inactive')}
                    </Badge>
                  </div>
                </div>
                {pkg.description && (
                  <div className="space-y-1 col-span-1 md:col-span-2 pt-4">
                    <label className="text-xs font-medium text-muted-foreground uppercase">Description</label>
                    <p className="text-sm leading-relaxed">{pkg.description}</p>
                  </div>
                )}
                {pkg.benefits && (
                  <div className="space-y-1 col-span-1 md:col-span-2">
                    <label className="text-xs font-medium text-muted-foreground uppercase">Benefits</label>
                    <p className="text-sm leading-relaxed whitespace-pre-line">{pkg.benefits}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Memberships Using This Package */}
          <Card className="border-0 shadow-sm overflow-hidden">
            <CardHeader className="border-b border-muted/50 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Memberships Using This Package
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {memberships.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-medium">No memberships yet.</p>
                  <Button variant="link" className="text-primary mt-1" onClick={() => router.push('/dashboard/memberships/new')}>
                    Create First Membership
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="font-semibold">{t('members')}</TableHead>
                      <TableHead className="font-semibold">{t('start_date')}</TableHead>
                      <TableHead className="font-semibold">{t('end_date')}</TableHead>
                      <TableHead className="font-semibold">{t('status')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {memberships.map((m) => (
                      <TableRow key={m.id} className="hover:bg-muted/20">
                        <TableCell>
                          <Link href={`/dashboard/members/${m.memberId}`} className="font-medium hover:underline text-primary">
                            {m.member?.name || '-'}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(m.startDate)}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{formatDate(m.expiryDate)}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              m.status === 'active'
                                ? 'success'
                                : m.status === 'expired'
                                  ? 'destructive'
                                  : 'secondary'
                            }
                            className="capitalize rounded-full px-2.5"
                          >
                            {t(m.status as any)}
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

        {/* Secondary Section (Right 33%) */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="border-0 shadow-md bg-gradient-to-b from-card to-muted/20">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">{t('quick_actions')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <Link href={`/dashboard/memberships/new?package_id=${packageId}`} className="block mb-2">
                <Button className="w-full justify-start h-12 text-left shadow-sm" size="lg">
                  <Users className="h-5 w-5 mr-3 text-primary-foreground" />
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-sm">Sell Package</span>
                  </div>
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full justify-start h-12 text-left bg-card hover:bg-muted mb-2"
                size="lg"
                onClick={() => router.push('/dashboard/members')}
              >
                <Users className="h-5 w-5 mr-3 text-primary" />
                <div className="flex flex-col items-start">
                  <span className="font-semibold text-sm">View Members</span>
                </div>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
