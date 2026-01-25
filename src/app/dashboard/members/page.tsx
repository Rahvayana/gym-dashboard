'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { memberService } from '@/services';
import { useDebounce } from '@/hooks/use-debounce';
import { useLanguage } from '@/contexts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Badge,
  ServerDataTable,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui';
import { Column } from '@/components/ui/server-data-table';
import { Member } from '@/types';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Eye, Edit, X, UserCheck, UserX, Search, Users } from 'lucide-react';
import { formatDate } from '@/utils/format';

export default function MembersPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Filter states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Debounce filters
  const debouncedName = useDebounce(name, 500);
  const debouncedEmail = useDebounce(email, 500);
  const debouncedPhone = useDebounce(phone, 500);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedName, debouncedEmail, debouncedPhone]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['members', { page, limit, name: debouncedName, email: debouncedEmail, phone: debouncedPhone, sort: sortBy, order: sortOrder }],
    queryFn: () => memberService.getMembers({ 
      page, 
      limit, 
      name: debouncedName || undefined,
      email: debouncedEmail || undefined,
      phone: debouncedPhone || undefined,
      sort: sortBy,
      order: sortOrder
    }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: 'active' | 'inactive' }) => 
      memberService.updateMember(id, { status }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      toast({
        title: t('status_updated'),
        description: t('status_update_desc', { name: data.name, status: t(data.status as any) }),
      });
    },
    onError: (error: any) => {
      toast({
        title: t('update_failed'),
        description: error.response?.data?.message || t('update_failed'),
        variant: "destructive"
      });
    }
  });

  const handleStatusToggle = (member: Member) => {
    const newStatus = member.status === 'active' ? 'inactive' : 'active';
    updateStatusMutation.mutate({ id: member.id, status: newStatus });
  };

  const handleClearFilters = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPage(1);
    setSortBy('created_at');
    setSortOrder('desc');
  };

  const handleSortChange = (key: string) => {
    if (sortBy === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  const members = data?.data || [];
  const pagination = data?.pagination;

  const columns: Column<Member>[] = [
    {
      header: t('code'),
      accessorKey: 'memberCode',
      sortable: true,
      className: 'font-mono text-xs text-muted-foreground',
    },
    {
      header: t('name'),
      accessorKey: 'name',
      sortable: true,
      className: 'font-medium',
      cell: (item) => (
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
              {item.name.charAt(0)}
           </div>
           <div className="flex flex-col">
             <span className="text-sm font-semibold">{item.name}</span>
             <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{item.gender}</span>
           </div>
        </div>
      )
    },
    {
      header: t('email'),
      accessorKey: 'email',
      sortable: true,
      cell: (item) => <span className="text-sm">{item.email || '-'}</span>,
    },
    {
      header: t('phone'),
      accessorKey: 'phone',
      sortable: true,
      className: 'text-sm'
    },
    {
      header: t('status'),
      accessorKey: 'status',
      sortable: true,
      cell: (item) => (
        <Badge variant={item.status === 'active' ? 'success' : 'secondary'} className="capitalize px-3 py-0.5 rounded-full">
          {item.status === 'active' ? t('active') : t('inactive')}
        </Badge>
      ),
    },
    {
      header: t('actions'),
      className: 'text-right',
      cell: (member) => (
        <TooltipProvider>
          <div className="flex items-center justify-end gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/members/${member.id}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t('tooltip_view')}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/members/${member.id}/edit`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-blue-600 hover:bg-blue-50">
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t('tooltip_edit')}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={`h-8 w-8 ${member.status === 'active' ? 'text-muted-foreground hover:text-destructive hover:bg-destructive/10' : 'text-muted-foreground hover:text-green-600 hover:bg-green-50'}`}
                  onClick={() => handleStatusToggle(member)}
                  disabled={updateStatusMutation.isPending}
                >
                  {member.status === 'active' ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {member.status === 'active' ? t('tooltip_deactivate') : t('tooltip_activate')}
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('members')}</h1>
          <p className="text-muted-foreground mt-1">{t('manage_members')}</p>
        </div>
        <Link href="/dashboard/members/new">
          <Button className="shadow-lg shadow-primary/20 transition-all hover:scale-105">
            <Plus className="h-4 w-4 mr-2" />
            {t('add_member')}
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2 text-primary">
                <Users className="h-5 w-5" />
                {t('member_list')}
              </CardTitle>
              {(name || email || phone) && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters} className="text-muted-foreground hover:text-foreground h-8 px-2">
                  <X className="h-3 w-3 mr-2" />
                  {t('clear_filters')}
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative group">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder={t('filter_name')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>
              <div className="relative group">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder={t('filter_email')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>
              <div className="relative group">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder={t('filter_phone')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border bg-card overflow-hidden">
            <ServerDataTable
              columns={columns}
              data={members}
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