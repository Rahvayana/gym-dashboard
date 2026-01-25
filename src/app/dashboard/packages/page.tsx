'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { packageService } from '@/services';
import { useLanguage } from '@/contexts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ServerDataTable,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';
import { Column } from '@/components/ui/server-data-table';
import { Plus, Edit, Trash2, Package, Search, X, ArrowUpDown, ArrowUp, ArrowDown, Eye } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import PackageFormDialog from './PackageFormDialog';
import { MembershipPackage } from '@/types';

export default function PackagesPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 10;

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

    // If it's already mapped, return it
    if (typeMap[type]) {
      return typeMap[type];
    }

    // Otherwise, format underscores to spaces and capitalize
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingPackage, setEditingPackage] = useState<MembershipPackage | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState<MembershipPackage | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['packages', { page, limit, search, status, sortBy, sortOrder }],
    queryFn: () =>
      packageService.getPackages({
        page,
        limit,
        search: search || undefined,
        isActive: status === 'all' ? undefined : status === 'active',
        sortBy,
        sortOrder,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => packageService.deletePackage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      setDeleteDialogOpen(false);
      setPackageToDelete(null);
    },
  });

  const packages = data?.data || [];
  const pagination = data?.pagination;

  const handleEdit = (pkg: MembershipPackage) => {
    setEditingPackage(pkg);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingPackage(null);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingPackage(null);
  };

  const handleDelete = (pkg: MembershipPackage) => {
    setPackageToDelete(pkg);
    setDeleteDialogOpen(true);
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setPage(1);
  };

  const handleSortChange = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const getSortIcon = (column: string) => {
    if (sortBy !== column) {
      return <ArrowUpDown className="h-4 w-4 opacity-30" />;
    }
    return sortOrder === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  const hasActiveFilters = search || status !== 'all';

  const columns: Column<MembershipPackage>[] = [
    {
      header: t('name'),
      accessorKey: 'packageName',
      sortable: true,
      cell: (pkg) => (
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Package className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-sm">{pkg.packageName}</p>
            {pkg.description && <p className="text-xs text-muted-foreground line-clamp-1">{pkg.description}</p>}
          </div>
        </div>
      ),
    },
    {
      header: t('type'),
      accessorKey: 'packageType',
      sortable: true,
      cell: (pkg) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
          {formatPackageType(pkg.packageType)}
        </span>
      ),
    },
    {
      header: t('duration_months'),
      accessorKey: 'durationDays',
      sortable: true,
      className: 'text-center',
      cell: (pkg) => (pkg.durationDays ? `${pkg.durationDays} ${t('days')}` : '-'),
    },
    {
      header: t('price'),
      accessorKey: 'price',
      sortable: true,
      className: 'text-right',
      cell: (pkg) => (
        <span className="font-medium text-primary">{formatCurrency(pkg.price)}</span>
      ),
    },
    {
      header: t('sessions'),
      accessorKey: 'sessionCount',
      sortable: true,
      className: 'text-center',
      cell: (pkg) => pkg.sessionCount || '-',
    },
    {
      header: t('status'),
      accessorKey: 'isActive',
      sortable: true,
      className: 'text-center',
      cell: (pkg) => (
        <div className="flex justify-center">
          <Badge variant={pkg.isActive ? 'success' : 'secondary'} className="rounded-full px-3">
            {pkg.isActive ? t('active') : t('inactive')}
          </Badge>
        </div>
      ),
    },
    {
      header: t('actions'),
      className: 'text-right',
      cell: (pkg) => (
        <TooltipProvider>
          <div className="flex items-center justify-end gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/packages/${pkg.id}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t('tooltip_view')}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => handleEdit(pkg)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t('tooltip_edit')}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => handleDelete(pkg)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t('delete')}</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('packages')}</h1>
          <p className="text-muted-foreground mt-1">{t('manage_packages')}</p>
        </div>
        <Button onClick={handleCreate} className="shadow-lg shadow-primary/20 transition-all hover:scale-105">
          <Plus className="h-4 w-4 mr-2" />
          {t('add_package')}
        </Button>
      </div>

      <Card className="border-0 shadow-sm overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                {t('package_list')}
              </CardTitle>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground hover:text-foreground h-8">
                  <X className="h-3 w-3 mr-2" />
                  Clear Filters
                </Button>
              )}
            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t('status')}</Label>
                <Select value={status} onValueChange={(value) => setStatus(value)}>
                  <SelectTrigger className="bg-muted/50 border-0 focus-visible:ring-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                {hasActiveFilters && (
                  <Button variant="ghost" onClick={clearFilters} className="w-full text-muted-foreground hover:text-primary">
                    <X className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border bg-card overflow-hidden">
            <ServerDataTable
              columns={columns}
              data={packages}
              page={page}
              pageCount={pagination?.total_pages || 1}
              total={pagination?.total || 0}
              onPageChange={setPage}
              isLoading={isLoading || isFetching}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
            />
          </div>
        </CardContent>
      </Card>

      <PackageFormDialog
        open={isFormOpen}
        onClose={handleFormClose}
        package_={editingPackage}
      />

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle>{t('delete_package')}</DialogTitle>
            <DialogDescription>
              {t('delete_confirm', { name: packageToDelete?.packageName || '' })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="border-muted-foreground/20">
              {t('cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={() => packageToDelete && deleteMutation.mutate(packageToDelete.id)}
              isLoading={deleteMutation.isPending}
              className="shadow-lg shadow-destructive/20"
            >
              {t('delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}