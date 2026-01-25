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
  Input,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Calendar,
  Label,
} from '@/components/ui';
import { Column } from '@/components/ui/server-data-table';
import { Membership } from '@/types';
import { DollarSign, Search, X, CalendarIcon, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { formatDate, formatCurrency } from '@/utils/format';
import { format } from 'date-fns';

export default function PaymentsPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [memberName, setMemberName] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [isDateFilterOpen, setIsDateFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['payments', { page, limit, memberName, startDate, endDate, sortBy, sortOrder }],
    queryFn: () => membershipService.getMemberships({
      page,
      limit,
      memberName: memberName || undefined,
      startDate: startDate ? format(startDate, 'yyyy-MM-dd') : undefined,
      endDate: endDate ? format(endDate, 'yyyy-MM-dd') : undefined,
      sortBy,
      sortOrder,
    }),
  });

  const payments = data?.data || [];
  const pagination = data?.pagination;

  // Format payment method to readable name
  const formatPaymentMethod = (method: string | undefined) => {
    if (!method) return 'Cash';

    const methodMap: Record<string, string> = {
      'cash': 'Cash',
      'bank_transfer': 'Bank Transfer',
      'transfer': 'Transfer',
      'e_wallet': 'E-Wallet',
      'debit_card': 'Debit Card',
      'credit_card': 'Credit Card',
      'quota': 'PT Quota',
    };

    return methodMap[method] || method;
  };

  const clearFilters = () => {
    setMemberName('');
    setStartDate(undefined);
    setEndDate(undefined);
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

  const hasActiveFilters = memberName || startDate || endDate;

  // Transform Membership data into "Transaction" view
  const columns: Column<Membership>[] = [
    {
      header: t('transaction_id'),
      accessorKey: 'id',
      sortable: true,
      className: 'text-center',
      cell: (item) => <span className="font-mono text-xs text-muted-foreground">TRX-{String(item.id).padStart(6, '0')}</span>,
    },
    {
      header: t('payment_date'),
      accessorKey: 'createdAt',
      sortable: true,
      className: 'text-center',
      cell: (item) => formatDate(item.createdAt),
    },
    {
      header: t('members'),
      accessorKey: 'memberName',
      sortable: true,
      cell: (item) => (
        <Link href={`/dashboard/members/${item.memberId}`} className="font-medium hover:underline text-primary">
          {item.member?.name || 'Unknown Member'}
        </Link>
      ),
    },
    {
      header: t('membership_type'),
      accessorKey: 'packageName',
      sortable: true,
      cell: (item) => item.package?.packageName || '-',
    },
    {
      header: t('amount'),
      accessorKey: 'amount',
      sortable: true,
      className: 'text-right',
      cell: (item) => (
        <span className="font-bold text-green-600 dark:text-green-400">
          {formatCurrency(item.package?.price || 0)}
        </span>
      ),
    },
    {
      header: t('method'),
      className: 'text-center',
      cell: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
          {formatPaymentMethod(item.paymentMethod)}
        </span>
      ),
    },
    {
      header: t('status'),
      accessorKey: 'status',
      sortable: true,
      className: 'text-center',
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
          <div className="flex justify-center">
            <Badge variant={variant} className="capitalize rounded-full px-3">
              {t(`status_${status}` as any)}
            </Badge>
          </div>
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
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                {t('payment_list')}
              </CardTitle>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground hover:text-foreground h-8 px-2">
                  <X className="h-3 w-3 mr-2" />
                  Clear Filters
                </Button>
              )}
            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Search Member</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name..."
                    value={memberName}
                    onChange={(e) => { setMemberName(e.target.value); setPage(1); }}
                    className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Date Range</Label>
                <Dialog open={isDateFilterOpen} onOpenChange={setIsDateFilterOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal bg-muted/50 border-0">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? (endDate ? `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d')}` : format(startDate, 'MMM d')) : 'Select dates'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Filter by Date Range</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>Start Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start text-left font-normal">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {startDate ? format(startDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="grid gap-2">
                        <Label>End Date</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className="w-full justify-start text-left font-normal">
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {endDate ? format(endDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" onClick={() => { setStartDate(undefined); setEndDate(undefined); }}>
                        Clear
                      </Button>
                      <Button onClick={() => { setPage(1); setIsDateFilterOpen(false); }}>
                        Apply
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {hasActiveFilters && (
                <div className="flex items-end">
                  <Button variant="ghost" onClick={clearFilters} className="w-full text-muted-foreground hover:text-primary">
                    <X className="h-4 w-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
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
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleSortChange}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
