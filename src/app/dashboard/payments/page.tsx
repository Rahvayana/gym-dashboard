'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { membershipService } from '@/services';
import { useLanguage } from '@/contexts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Badge,
  ServerDataTable,
} from '@/components/ui';
import { Column } from '@/components/ui/server-data-table';
import { Membership } from '@/types';
import { DollarSign, Search } from 'lucide-react';
import { formatDate, formatCurrency } from '@/utils/format';

export default function PaymentsPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['payments', { page, limit }],
    queryFn: () => membershipService.getMemberships({ page, limit }), // We use memberships as the source of truth for payments
  });

  const payments = data?.data || [];
  const pagination = data?.pagination;

  // Transform Membership data into "Transaction" view
  const columns: Column<Membership>[] = [
    {
      header: t('transaction_id'),
      accessorKey: 'id',
      cell: (item) => <span className="font-mono text-xs text-muted-foreground">TRX-{String(item.id).padStart(6, '0')}</span>,
    },
    {
      header: t('payment_date'),
      accessorKey: 'createdAt', // Use creation date as payment date
      cell: (item) => formatDate(item.createdAt),
    },
    {
      header: t('members'),
      accessorKey: 'memberId',
      cell: (item) => (
        <Link href={`/dashboard/members/${item.memberId}`} className="font-medium hover:underline text-primary">
          {item.member?.name || 'Unknown Member'}
        </Link>
      ),
    },
    {
      header: t('membership_type'),
      accessorKey: 'packageId',
      cell: (item) => item.package?.packageName || '-',
    },
    {
      header: t('amount'),
      cell: (item) => (
        <span className="font-bold text-green-600 dark:text-green-400">
          {formatCurrency(item.package?.price || 0)}
        </span>
      ),
    },
    {
      header: t('method'),
      cell: (item) => item.paymentMethod || 'Cash', // Default to Cash if not set
    },
    {
      header: t('status'),
      accessorKey: 'status',
      cell: (item) => {
        let status = 'paid';
        let variant: 'success' | 'warning' | 'destructive' = 'success';

        if (item.status === 'pending') {
          status = 'pending';
          variant = 'warning';
        } else if (item.status === 'cancelled') {
          status = 'failed';
          variant = 'destructive';
        }

        return (
          <Badge variant={variant} className="capitalize rounded-full px-3">
            {t(`status_${status}` as any)}
          </Badge>
        );
      },
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('payments')}</h1>
        <p className="text-muted-foreground mt-1">{t('manage_payments')}</p>
      </div>

      <Card className="border-0 shadow-sm overflow-hidden">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            {t('payment_list')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border bg-card overflow-hidden">
            <ServerDataTable
              columns={columns}
              data={payments}
              page={page}
              pageCount={pagination?.total_pages || 1}
              total={pagination?.total || 0}
              onPageChange={setPage}
              isLoading={isLoading || isFetching}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
