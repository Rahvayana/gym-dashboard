'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { memberService, membershipService, ptSessionService } from '@/services';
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
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui';
import { 
  ArrowLeft, Edit, Trash2, CreditCard, User, Phone, Mail, MapPin, 
  Calendar, Dumbbell, MessageSquare, Star, MoreVertical, Printer, 
  Clock, DollarSign, CalendarCheck, FileText, CheckCircle 
} from 'lucide-react';
import { formatDate, formatCurrency } from '@/utils/format';
import { getMembershipStatusColor, cn } from '@/utils/helpers';
import { useState } from 'react';
import { InvoiceModal } from '@/components/invoice';
import { InvoiceData } from '@/types';
import { createMembershipInvoice } from '@/utils/invoice';

export default function MemberDetailPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const memberId = Number(params.id);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);

  const { data: member, isLoading } = useQuery({
    queryKey: ['member', memberId],
    queryFn: () => memberService.getMemberById(memberId),
    enabled: !!memberId,
  });

  const { data: memberships } = useQuery({
    queryKey: ['memberships', memberId],
    queryFn: () => membershipService.getMembershipsByMemberId(memberId),
    enabled: !!memberId,
  });

  const { data: ptSessionsData, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['pt-sessions-member', memberId],
    queryFn: () => ptSessionService.getPTSessionsByMember(memberId),
    enabled: !!memberId,
  });

  const ptSessions = ptSessionsData?.data || [];

  const deleteMutation = useMutation({
    mutationFn: () => memberService.deleteMember(memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      router.push('/dashboard/members');
    },
  });

  const handlePrintInvoice = async () => {
    if (!activeMembership) {
      alert(t('no_active_membership') || 'No active membership found');
      return;
    }

    try {
      const invoice = await createMembershipInvoice(activeMembership, activeMembership.package!);
      setInvoiceData(invoice);
      setInvoiceModalOpen(true);
    } catch (error) {
      console.error('Error generating invoice:', error);
      alert(t('invoice_generation_error') || 'Failed to generate invoice');
    }
  };

  // Computed Stats
  const activeMembership = memberships?.find(m => m.status === 'active');
  const daysRemaining = activeMembership 
    ? Math.ceil((new Date(activeMembership.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) 
    : 0;
  
  // Mock data for "Total Spent" and "Last Check-in" since API doesn't provide them yet
  const totalSpent = memberships?.reduce((acc, m) => acc + (m.package?.price || 0), 0) || 0;
  const lastCheckIn = 'Today, 09:41 AM'; // Mock

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground mb-4">Member not found.</p>
        <Link href="/dashboard/members">
          <Button variant="outline">{t('back')}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header & Hero Status */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div className="flex items-center gap-6">
          <Link href="/dashboard/members">
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 border border-muted/20 hover:bg-muted/50">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="h-20 w-20 rounded-full bg-primary/10 border-2 border-background shadow-lg flex items-center justify-center text-3xl font-bold text-primary">
              {member.photoPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={member.photoPath} alt={member.name} className="h-full w-full rounded-full object-cover" />
              ) : (
                member.name.charAt(0)
              )}
            </div>
            
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">{member.name}</h1>
                <Badge 
                  variant={member.status === 'active' ? 'success' : 'secondary'} 
                  className="text-sm px-3 py-1 uppercase tracking-wider rounded-full shadow-sm"
                >
                  {t(member.status as any)}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground mt-1">
                <Badge variant="outline" className="font-mono text-xs">{member.memberCode}</Badge>
                <span>•</span>
                <span>{t('member_since')} {formatDate(member.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 ml-16 md:ml-0">
          <Link href={`/dashboard/members/${memberId}/edit`}>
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
                <DialogTitle>{t('delete')} {t('members')}</DialogTitle>
                <DialogDescription>
                  {t('delete_confirm', { name: member.name })}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                  {t('cancel')}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deleteMutation.mutate()}
                  isLoading={deleteMutation.isPending}
                >
                  {t('delete')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 2. Primary Section (Left 66%) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-3">
                  <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-bold">{daysRemaining > 0 ? daysRemaining : '-'}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{t('days_remaining')}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full mb-3">
                  <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-2xl font-bold">{formatCurrency(totalSpent).replace(',00', '')}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{t('total_spent')}</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-3">
                  <CalendarCheck className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-lg font-bold mt-1">{lastCheckIn}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">{t('last_check_in')}</p>
              </CardContent>
            </Card>
          </div>

          {/* Personal Info Grid */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="border-b border-muted/50 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                {t('personal_information')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">{t('email_address')}</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Mail className="h-4 w-4 text-muted-foreground/70" />
                    {member.email || '-'}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">{t('phone_number')}</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Phone className="h-4 w-4 text-muted-foreground/70" />
                    {member.phone}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">{t('address')}</label>
                  <div className="flex items-center gap-2 font-medium">
                    <MapPin className="h-4 w-4 text-muted-foreground/70" />
                    {member.address || '-'}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">{t('date_of_birth')}</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Calendar className="h-4 w-4 text-muted-foreground/70" />
                    {member.dateOfBirth ? formatDate(member.dateOfBirth) : '-'} ({member.gender})
                  </div>
                </div>
                {member.emergencyContact && (
                  <div className="space-y-1 col-span-1 md:col-span-2 pt-4 border-t border-dashed">
                    <label className="text-xs font-medium text-muted-foreground uppercase">{t('emergency_contact')}</label>
                    <div className="font-medium">{member.emergencyContact} <span className="text-muted-foreground mx-2">•</span> {member.emergencyContactPhone}</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Membership History */}
          <Card className="border-0 shadow-sm overflow-hidden">
            <CardHeader className="border-b border-muted/50 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                {t('membership_history')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="font-semibold">{t('membership_type')}</TableHead>
                    <TableHead className="font-semibold">{t('start_date')}</TableHead>
                    <TableHead className="font-semibold">{t('end_date')}</TableHead>
                    <TableHead className="font-semibold">{t('price')}</TableHead>
                    <TableHead className="font-semibold">{t('payment_method')}</TableHead>
                    <TableHead className="font-semibold text-right">{t('status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {memberships?.map((m) => (
                    <TableRow key={m.id} className="hover:bg-muted/20">
                      <TableCell className="font-medium">{m.package?.packageName}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(m.startDate)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(m.expiryDate)}</TableCell>
                      <TableCell className="text-sm">{formatCurrency(m.package?.price || 0)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{m.paymentMethod || '-'}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={getMembershipStatusColor(m.status)} className="capitalize rounded-full px-2.5">
                          {t(m.status as any)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!memberships || memberships.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                        No membership history found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* PT Session History */}
          <Card className="border-0 shadow-sm overflow-hidden">
            <CardHeader className="border-b border-muted/50 pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Dumbbell className="h-5 w-5 text-primary" />
                {t('pt_session_history')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {ptSessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="h-12 w-12 bg-muted rounded-full flex items-center justify-center mb-4">
                    <Calendar className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-medium">{t('no_sessions_recorded')}</p>
                  <Button variant="link" className="text-primary mt-1" onClick={() => router.push('/dashboard/pt-sessions/new')}>
                    {t('schedule_first_session')}
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="font-semibold">{t('session_date')}</TableHead>
                      <TableHead className="font-semibold">{t('trainer')}</TableHead>
                      <TableHead className="font-semibold">{t('status')}</TableHead>
                      <TableHead className="font-semibold text-right">{t('feedback')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ptSessions.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{formatDate(s.sessionDate)}</span>
                            <span className="text-xs text-muted-foreground">{s.sessionTime}</span>
                          </div>
                        </TableCell>
                        <TableCell>{s.trainer?.name}</TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              s.sessionStatus === 'completed' ? 'success' : 
                              s.sessionStatus === 'scheduled' ? 'secondary' : 'outline'
                            } 
                            className="capitalize rounded-full px-2.5"
                          >
                            {t(s.sessionStatus as any)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {(() => {
                            const ratingVal = typeof s.rating === 'object' && s.rating?.Valid ? s.rating.Int64 : (typeof s.rating === 'number' ? s.rating : null);
                            
                            return ratingVal ? (
                              <div className="flex items-center justify-end gap-1 text-yellow-500">
                                <Star className="h-3 w-3 fill-current" />
                                <span className="text-sm font-medium text-foreground">{ratingVal}</span>
                              </div>
                            ) : '-';
                          })()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 3. Secondary Section (Right 33%) */}
        <div className="space-y-6">
          {/* Quick Actions Card */}
          <Card className="border-0 shadow-md bg-gradient-to-b from-card to-muted/20">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">{t('quick_actions')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <Link href={`/dashboard/memberships/new?member_id=${memberId}`} className="block mb-2">
                <Button className="w-full justify-start h-12 text-left shadow-sm" size="lg">
                  <CreditCard className="h-5 w-5 mr-3 text-primary-foreground" />
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-sm">{t('renew_membership')}</span>
                  </div>
                </Button>
              </Link>
              <Link href={`/dashboard/pt-sessions/new?member_id=${memberId}`} className="block mb-2">
                <Button variant="outline" className="w-full justify-start h-12 text-left bg-card hover:bg-muted" size="lg">
                  <Dumbbell className="h-5 w-5 mr-3 text-primary" />
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-sm">{t('book_pt_session')}</span>
                  </div>
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full justify-start h-12 text-left bg-card hover:bg-muted mb-2"
                size="lg"
                onClick={handlePrintInvoice}
                disabled={!activeMembership}
              >
                <Printer className="h-5 w-5 mr-3 text-primary" />
                <div className="flex flex-col items-start">
                  <span className="font-semibold text-sm">{t('print_invoice')}</span>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Notes Card */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3 border-b border-muted/50">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {t('additional_notes')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {member.notes || "No additional notes for this member."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Invoice Modal */}
      <InvoiceModal
        open={invoiceModalOpen}
        onOpenChange={setInvoiceModalOpen}
        invoice={invoiceData}
      />
    </div>
  );
}