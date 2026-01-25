'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
} from '@/components/ui';
import { Column } from '@/components/ui/server-data-table';
import { Plus, Edit, Trash2, Package } from 'lucide-react';
import { formatCurrency } from '@/utils/format';
import PackageFormDialog from './PackageFormDialog';
import { MembershipPackage } from '@/types';

export default function PackagesPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [editingPackage, setEditingPackage] = useState<MembershipPackage | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [packageToDelete, setPackageToDelete] = useState<MembershipPackage | null>(null);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['packages', { page, limit }],
    queryFn: () => packageService.getPackages({ page, limit }),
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

  const columns: Column<MembershipPackage>[] = [
    {
      header: t('name'),
      accessorKey: 'packageName',
      cell: (pkg) => (
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Package className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-sm">{pkg.packageName}</p>
            {pkg.description && (
              <p className="text-xs text-muted-foreground line-clamp-1">{pkg.description}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      header: t('duration_months'),
      accessorKey: 'durationDays',
      cell: (pkg) => (pkg.durationDays ? `${pkg.durationDays} ${t('days')}` : '-'),
    },
    {
      header: t('price'),
      accessorKey: 'price',
      cell: (pkg) => (
        <span className="font-medium text-primary">
          {formatCurrency(pkg.price)}
        </span>
      ),
    },
    {
      header: t('sessions'),
      accessorKey: 'sessionCount',
      cell: (pkg) => pkg.sessionCount || '-',
    },
    {
      header: t('status'),
      accessorKey: 'isActive',
      cell: (pkg) => (
        <Badge variant={pkg.isActive ? 'success' : 'secondary'} className="rounded-full px-3">
          {pkg.isActive ? t('active') : t('inactive')}
        </Badge>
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
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            {t('package_list')}
          </CardTitle>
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