'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ptSessionService } from '@/services';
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
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Calendar,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  DialogDescription,
  DialogFooter,
} from '@/components/ui';
import { Plus, ChevronLeft, ChevronRight, X, CalendarIcon, CheckCircle, XCircle, AlertCircle, Dumbbell, Search, Timer, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { formatDate } from '@/utils/format';
import { format } from 'date-fns';
import { cn } from '@/utils/helpers';
import { useToast } from '@/components/ui/use-toast';

const SESSION_STATUS_COLORS: Record<string, 'success' | 'secondary' | 'destructive' | 'warning'> = {
  scheduled: 'secondary',
  completed: 'success',
  cancelled: 'destructive',
  no_show: 'warning',
};

export default function PTSessionsPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<string>('');
  const [memberName, setMemberName] = useState('');
  const [trainerName, setTrainerName] = useState('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<string>('session_date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Action Dialog States
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [actionType, setActionType] = useState<'complete' | 'cancel' | 'no_show' | null>(null);
  const [completeNotes, setCompleteNotes] = useState('');
  const [completeRating, setCompleteRating] = useState(5);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['pt-sessions', { page, limit, status, memberName, trainerName, startDate, endDate, sortBy, sortOrder }],
    queryFn: () =>
      ptSessionService.getPTSessions({
        page,
        limit,
        status: status || undefined,
        memberName: memberName || undefined,
        trainerName: trainerName || undefined,
        startDate: startDate ? format(startDate, 'yyyy-MM-dd') : undefined,
        endDate: endDate ? format(endDate, 'yyyy-MM-dd') : undefined,
        sortBy,
        sortOrder,
      }),
  });

  const sessions = data?.data || [];
  const pagination = data?.pagination;

  // Mutations
  const completeMutation = useMutation({
    mutationFn: (data: { id: number; rating: number; feedback: string }) =>
      ptSessionService.completePTSession(data.id, data.rating, data.feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pt-sessions'] });
      toast({ title: t('confirm'), description: t('session_marked_complete') });
      closeDialog();
    },
    onError: () => toast({ title: t('update_failed'), description: t('update_failed'), variant: 'destructive' }),
  });

  const cancelMutation = useMutation({
    mutationFn: ptSessionService.cancelPTSession,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pt-sessions'] });
      toast({ title: t('confirm'), description: t('session_cancelled') });
      closeDialog();
    },
    onError: () => toast({ title: t('update_failed'), description: t('update_failed'), variant: 'destructive' }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: { id: number; status: string }) =>
      ptSessionService.updatePTSession(data.id, { sessionStatus: data.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pt-sessions'] });
      toast({ title: t('confirm'), description: t('session_updated') });
      closeDialog();
    },
    onError: () => toast({ title: t('update_failed'), description: t('update_failed'), variant: 'destructive' }),
  });

  const getStatusColor = (status: string): 'success' | 'secondary' | 'destructive' | 'warning' => {
    return SESSION_STATUS_COLORS[status] || 'secondary';
  };

  const clearFilters = () => {
    setStatus('');
    setMemberName('');
    setTrainerName('');
    setStartDate(undefined);
    setEndDate(undefined);
    setPage(1);
  };

  const handleHeaderClick = (column: string) => {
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

  const handleAction = (id: number, type: 'complete' | 'cancel' | 'no_show') => {
    setSelectedSessionId(id);
    setActionType(type);
    setCompleteNotes('');
    setCompleteRating(5);
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setSelectedSessionId(null);
    setActionType(null);
  };

  const confirmAction = () => {
    if (!selectedSessionId || !actionType) return;

    if (actionType === 'complete') {
      completeMutation.mutate({ id: selectedSessionId, rating: completeRating, feedback: completeNotes });
    } else if (actionType === 'cancel') {
      cancelMutation.mutate(selectedSessionId);
    } else if (actionType === 'no_show') {
      updateMutation.mutate({ id: selectedSessionId, status: 'no_show' });
    }
  };

  const hasActiveFilters = status || memberName || trainerName || startDate || endDate;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('sessions')}</h1>
          <p className="text-muted-foreground mt-1">{t('manage_sessions_desc')}</p>
        </div>
        <Link href="/dashboard/pt-sessions/new">
          <Button className="shadow-lg shadow-primary/20 transition-all hover:scale-105">
            <Plus className="h-4 w-4 mr-2" />
            {t('add_session')}
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-sm overflow-hidden">
        <CardHeader className="pb-6 border-b border-muted/50">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2 text-primary">
                <Dumbbell className="h-5 w-5" />
                {t('session_list')}
              </CardTitle>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4 mr-2" />
                  {t('clear_filters')}
                </Button>
              )}
            </div>
            
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t('members')}</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder={t('filter_name')} 
                    value={memberName}
                    onChange={(e) => { setMemberName(e.target.value); setPage(1); }}
                    className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t('trainers')}</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder={t('filter_name')} 
                    value={trainerName}
                    onChange={(e) => { setTrainerName(e.target.value); setPage(1); }}
                    className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t('status')}</Label>
                <Select value={status} onValueChange={(value) => { setStatus(value === 'all' ? '' : value); setPage(1); }}>
                  <SelectTrigger className="bg-muted/50 border-0 focus-visible:ring-1">
                    <SelectValue placeholder={t('view_all')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('view_all')}</SelectItem>
                    <SelectItem value="scheduled">{t('scheduled')}</SelectItem>
                    <SelectItem value="completed">{t('completed')}</SelectItem>
                    <SelectItem value="no_show">{t('no_show')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t('session_date')}</Label>
                <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal bg-muted/50 border-0", (startDate || endDate) && "bg-primary/5 text-primary ring-1 ring-primary/20")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? (endDate ? `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d')}` : format(startDate, 'MMM d')) : t('pick_date')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] border-0 shadow-2xl">
                    <DialogHeader>
                      <DialogTitle>Filter by Date Range</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid gap-2">
                        <Label>{t('start_date')}</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("w-full justify-start text-left font-normal bg-muted/50 border-0", !startDate && "text-muted-foreground")}>
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {startDate ? format(startDate, "PPP") : <span>{t('pick_date')}</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 border-0 shadow-xl">
                            <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="grid gap-2">
                        <Label>{t('end_date')}</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="outline" className={cn("w-full justify-start text-left font-normal bg-muted/50 border-0", !endDate && "text-muted-foreground")}>
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {endDate ? format(endDate, "PPP") : <span>{t('pick_date')}</span>}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 border-0 shadow-xl">
                            <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" onClick={() => { setStartDate(undefined); setEndDate(undefined); setIsFilterOpen(false); }}>{t('clear_dates')}</Button>
                      <Button onClick={() => { setPage(1); setIsFilterOpen(false); }} className="px-8">{t('apply')}</Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="flex items-end">
                {hasActiveFilters && (
                  <Button variant="ghost" onClick={clearFilters} className="w-full text-muted-foreground hover:text-primary transition-colors border-dashed border-muted">
                    <X className="h-4 w-4 mr-2" />
                    {t('clear_filters')}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="space-y-4 py-8">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 w-full bg-muted animate-pulse rounded-md"></div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <Timer className="h-12 w-12 mb-4 opacity-20" />
              <p>{t('no_expiring_memberships')}</p>
            </div>
          ) : (
            <>
              <div className="rounded-xl border bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold cursor-pointer hover:text-primary transition-colors" onClick={() => handleHeaderClick('member_name')}>
                        <div className="flex items-center gap-1">
                          {t('members')}
                          {getSortIcon('member_name')}
                        </div>
                      </TableHead>
                      <TableHead className="font-semibold cursor-pointer hover:text-primary transition-colors" onClick={() => handleHeaderClick('trainer_name')}>
                        <div className="flex items-center gap-1">
                          {t('trainers')}
                          {getSortIcon('trainer_name')}
                        </div>
                      </TableHead>
                      <TableHead className="text-center font-semibold cursor-pointer hover:text-primary transition-colors" onClick={() => handleHeaderClick('session_date')}>
                        <div className="flex items-center justify-center gap-1">
                          {t('session_date')}
                          {getSortIcon('session_date')}
                        </div>
                      </TableHead>
                      <TableHead className="text-center font-semibold">{t('time')}</TableHead>
                      <TableHead className="text-center font-semibold">{t('duration')}</TableHead>
                      <TableHead className="text-center font-semibold cursor-pointer hover:text-primary transition-colors" onClick={() => handleHeaderClick('status')}>
                        <div className="flex items-center justify-center gap-1">
                          {t('status')}
                          {getSortIcon('status')}
                        </div>
                      </TableHead>
                      <TableHead className="text-right font-semibold">{t('actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sessions.map((session) => (
                      <TableRow key={session.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <Link href={`/dashboard/members/${session.memberId}`} className="font-medium text-primary hover:underline">
                            {session.member?.name || '-'}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-[10px] font-bold">
                              {session.trainer?.name.charAt(0)}
                            </div>
                            <span className="text-sm">{session.trainer?.name || '-'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center text-muted-foreground text-sm">{formatDate(session.sessionDate)}</TableCell>
                        <TableCell className="text-center text-sm font-mono">{session.sessionTime}</TableCell>
                        <TableCell className="text-center text-sm">{session.durationMinutes} {t('minutes')}</TableCell>
                        <TableCell>
                          <div className="flex justify-center">
                            <Badge variant={getStatusColor(session.sessionStatus)} className="capitalize px-3 rounded-full">
                              {t(session.sessionStatus as any)}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {session.sessionStatus === 'scheduled' && (
                            <TooltipProvider>
                              <div className="flex items-center justify-end gap-1">
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-green-600 hover:bg-green-50" onClick={() => handleAction(session.id, 'complete')}>
                                      <CheckCircle className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>{t('complete_session')}</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-orange-600 hover:bg-orange-50" onClick={() => handleAction(session.id, 'no_show')}>
                                      <AlertCircle className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>{t('mark_no_show')}</TooltipContent>
                                </Tooltip>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleAction(session.id, 'cancel')}>
                                      <XCircle className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>{t('cancel_session')}</TooltipContent>
                                </Tooltip>
                              </div>
                            </TooltipProvider>
                          )}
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
                    <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="border-muted-foreground/20">
                      <ChevronLeft className="h-4 w-4 mr-1" /> {t('back')}
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.min(pagination.total_pages, p + 1))} disabled={page === pagination.total_pages} className="border-muted-foreground/20">
                      {t('next')} <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Action Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="border-0 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {actionType === 'complete' && t('complete_session')}
              {actionType === 'cancel' && t('cancel_session')}
              {actionType === 'no_show' && t('mark_no_show')}
            </DialogTitle>
            <DialogDescription className="pt-2">
              {actionType === 'complete' && 'Record feedback and rating for this completed session.'}
              {actionType === 'cancel' && t('delete_confirm', { name: 'this session' })}
              {actionType === 'no_show' && 'Mark this session as "No Show"?'}
            </DialogDescription>
          </DialogHeader>

          {actionType === 'complete' && (
            <div className="grid gap-6 py-6">
              <div className="space-y-2">
                <Label htmlFor="rating" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('rating')}</Label>
                <Select value={completeRating.toString()} onValueChange={(v) => setCompleteRating(Number(v))}>
                  <SelectTrigger className="bg-muted/50 border-0 focus-visible:ring-1">
                    <SelectValue placeholder="Select rating" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map((r) => (
                      <SelectItem key={r} value={r.toString()}>{r} Star{r > 1 && 's'}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="feedback" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('feedback')}</Label>
                <Input
                  id="feedback"
                  value={completeNotes}
                  onChange={(e) => setCompleteNotes(e.target.value)}
                  placeholder="Enter session feedback..."
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 pt-4">
            <Button variant="ghost" onClick={closeDialog}>{t('cancel')}</Button>
            <Button 
              variant={actionType === 'cancel' ? 'destructive' : 'default'}
              onClick={confirmAction}
              disabled={completeMutation.isPending || cancelMutation.isPending || updateMutation.isPending}
              className="px-8 shadow-lg transition-all active:scale-95"
            >
              {actionType === 'complete' && t('complete_session')}
              {actionType === 'cancel' && t('confirm')}
              {actionType === 'no_show' && t('confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}