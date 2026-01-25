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
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Badge,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui';
import { Plus, ChevronLeft, ChevronRight, Printer, MoreVertical, Eye, CreditCard, Search } from 'lucide-react';
import { formatDate, formatCurrency } from '@/utils/format';
import { getMembershipStatusColor } from '@/utils/helpers';
import { MEMBERSHIP_STATUS } from '@/utils/constants';

export default function MembershipsPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>('');
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['memberships', { page, limit, status }],
    queryFn: () =>
      membershipService.getMemberships({
        page,
        limit,
        status: status || undefined,
      }),
  });

  const memberships = data?.data || [];
  const pagination = data?.pagination;

  const printContract = (membership: typeof memberships[0]) => {
    const contractHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${t('dashboard')} - ${t('memberships')}</title>
          <style>
            body { font-family: sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; color: #333; }
            .container { border: 2px solid #333; padding: 40px; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 3px solid #333; padding-bottom: 20px; }
            .content { margin: 30px 0; }
            .section { margin-bottom: 30px; }
            .section-title { font-size: 14px; font-weight: bold; margin-bottom: 10px; border-bottom: 1px solid #eee; }
            .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
            .detail-label { font-weight: 600; }
            .signature-section { margin-top: 60px; display: flex; justify-content: space-between; }
            .signature-line { width: 45%; border-top: 1px solid #333; text-align: center; padding-top: 10px; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header"><h1>${t('dashboard').toUpperCase()} CONTRACT</h1></div>
            <div class="content">
              <div class="section">
                <div class="section-title">${t('member_info').toUpperCase()}</div>
                <div class="detail-row"><span>${t('name')}:</span><span>${membership.member?.name || '-'}</span></div>
                <div class="detail-row"><span>${t('email')}:</span><span>${membership.member?.email || '-'}</span></div>
                <div class="detail-row"><span>${t('phone')}:</span><span>${membership.member?.phone || '-'}</span></div>
              </div>
              <div class="section">
                <div class="section-title">${t('membership_list').toUpperCase()}</div>
                <div class="detail-row"><span>${t('membership_type')}:</span><span>${membership.package?.packageName || '-'}</span></div>
                <div class="detail-row"><span>${t('price')}:</span><span>${formatCurrency(membership.package?.price || 0)}</span></div>
                <div class="detail-row"><span>${t('start_date')}:</span><span>${formatDate(membership.startDate)}</span></div>
                <div class="detail-row"><span>${t('end_date')}:</span><span>${formatDate(membership.expiryDate)}</span></div>
              </div>
            </div>
            <div class="signature-section">
              <div class="signature-line">${t('name')}</div>
              <div class="signature-line">Authorized</div>
            </div>
          </div>
        </body>
      </html>
    `;
    const printWindow = window.open('', '_blank');
    printWindow?.document.write(contractHTML);
    printWindow?.document.close();
    printWindow?.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('memberships')}</h1>
          <p className="text-muted-foreground mt-1">{t('manage_memberships')}</p>
        </div>
        <Link href="/dashboard/memberships/new">
          <Button className="shadow-sm">
            <Plus className="h-4 w-4 mr-2" />
            {t('add_membership')}
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-sm overflow-hidden">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              {t('membership_list')}
            </CardTitle>
            <div className="w-full sm:w-48">
              <Select value={status} onValueChange={(value) => { setStatus(value === 'all' ? '' : value); setPage(1); }}>
                <SelectTrigger className="bg-muted/50 border-0 focus-visible:ring-1">
                  <SelectValue placeholder={t('status')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('view_all')}</SelectItem>
                  <SelectItem value={MEMBERSHIP_STATUS.ACTIVE}>{t('active')}</SelectItem>
                  <SelectItem value={MEMBERSHIP_STATUS.EXPIRED}>{t('expired')}</SelectItem>
                  <SelectItem value={MEMBERSHIP_STATUS.CANCELLED}>{t('cancelled')}</SelectItem>
                  <SelectItem value={MEMBERSHIP_STATUS.PENDING}>{t('pending')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4 py-8">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 w-full bg-muted animate-pulse rounded-md"></div>
              ))}
            </div>
          ) : memberships.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <CreditCard className="h-12 w-12 mb-4 opacity-20" />
              <p>{t('no_expiring_memberships')}</p>
            </div>
          ) : (
            <>
              <div className="rounded-md border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold">{t('name')}</TableHead>
                      <TableHead className="font-semibold">{t('membership_type')}</TableHead>
                      <TableHead className="font-semibold">{t('start_date')}</TableHead>
                      <TableHead className="font-semibold">{t('end_date')}</TableHead>
                      <TableHead className="font-semibold">{t('status')}</TableHead>
                      <TableHead className="text-right font-semibold">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {memberships.map((membership) => (
                      <TableRow key={membership.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <Link href={`/dashboard/members/${membership.memberId}`} className="font-medium text-primary hover:underline">
                            {membership.member?.name || '-'}
                          </Link>
                        </TableCell>
                        <TableCell>{membership.package?.packageName || '-'}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{formatDate(membership.startDate)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{formatDate(membership.expiryDate)}</TableCell>
                        <TableCell>
                          <Badge variant={getMembershipStatusColor(membership.status)} className="capitalize">
                            {t(membership.status as any)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <TooltipProvider>
                            <div className="flex items-center justify-end gap-1">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => printContract(membership)}>
                                    <Printer className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Print Contract</p>
                                </TooltipContent>
                              </Tooltip>
                              
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <Link href={`/dashboard/members/${membership.memberId}`}>
                                    <DropdownMenuItem className="cursor-pointer">
                                      <Eye className="h-4 w-4 mr-2" />
                                      {t('view_details')}
                                    </DropdownMenuItem>
                                  </Link>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TooltipProvider>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {pagination && pagination.total_pages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
                  <p className="text-sm text-muted-foreground order-2 sm:order-1">
                    {t('viewing')} {(page - 1) * limit + 1} - {Math.min(page * limit, pagination.total)} / {pagination.total}
                  </p>
                  <div className="flex gap-2 order-1 sm:order-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="border-muted-foreground/20"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      {t('back')}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))}
                      disabled={page === pagination.total_pages}
                      className="border-muted-foreground/20"
                    >
                      {t('next')}
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}