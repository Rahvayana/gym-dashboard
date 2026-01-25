'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { trainerService } from '@/services';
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
import { Trainer } from '@/types';
import { Plus, Eye, Edit, X, UserCog, Search } from 'lucide-react';
import { formatCurrency } from '@/utils/format';

export default function TrainersPage() {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const limit = 10;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');

  const debouncedName = useDebounce(name, 500);
  const debouncedEmail = useDebounce(email, 500);
  const debouncedPhone = useDebounce(phone, 500);
  const debouncedSpecialization = useDebounce(specialization, 500);

  useEffect(() => {
    setPage(1);
  }, [debouncedName, debouncedEmail, debouncedPhone, debouncedSpecialization]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['trainers', { page, limit, name: debouncedName, email: debouncedEmail, phone: debouncedPhone, specialization: debouncedSpecialization }],
    queryFn: () => trainerService.getTrainers({ 
      page, 
      limit, 
      name: debouncedName || undefined,
      email: debouncedEmail || undefined,
      phone: debouncedPhone || undefined,
      specialization: debouncedSpecialization || undefined,
    }),
  });

  const handleClearFilters = () => {
    setName('');
    setEmail('');
    setPhone('');
    setSpecialization('');
    setPage(1);
  };

  const trainers = data?.data || [];
  const pagination = data?.pagination;

  const columns: Column<Trainer>[] = [
    {
      header: t('name'),
      accessorKey: 'name',
      cell: (trainer) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">
            {trainer.name.charAt(0)}
          </div>
          <span className="font-semibold">{trainer.name}</span>
        </div>
      )
    },
    {
      header: t('specialization'),
      accessorKey: 'specialization',
      cell: (trainer) => (
        typeof trainer.specialization === 'object' && trainer.specialization?.Valid
          ? trainer.specialization.String
          : (typeof trainer.specialization === 'string' ? trainer.specialization : '-')
      ),
    },
    {
      header: t('rate_per_session'),
      accessorKey: 'hourlyRate',
      cell: (trainer) => {
        const rate = typeof trainer.hourlyRate === 'object' && trainer.hourlyRate?.Valid
          ? trainer.hourlyRate.Float64
          : (typeof trainer.hourlyRate === 'number' ? trainer.hourlyRate : 0);
        return <span className="font-medium text-primary">{formatCurrency(rate)}</span>;
      },
    },
    {
      header: t('email'),
      accessorKey: 'email',
      cell: (item) => <span className="text-sm">{item.email || '-'}</span>,
    },
    {
      header: t('status'),
      accessorKey: 'isActive',
      cell: (trainer) => (
        <Badge variant={trainer.isActive ? 'success' : 'secondary'} className="rounded-full px-3">
          {trainer.isActive ? t('active') : t('inactive')}
        </Badge>
      ),
    },
    {
      header: t('actions'),
      className: 'text-right',
      cell: (trainer) => (
        <TooltipProvider>
          <div className="flex items-center justify-end gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/trainers/${trainer.id}`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t('tooltip_view')}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Link href={`/dashboard/trainers/${trainer.id}/edit`}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-blue-600 hover:bg-blue-50">
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
              </TooltipTrigger>
              <TooltipContent>{t('tooltip_edit')}</TooltipContent>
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
          <h1 className="text-3xl font-bold tracking-tight">{t('trainers')}</h1>
          <p className="text-muted-foreground mt-1">{t('manage_trainers_desc')}</p>
        </div>
        <Link href="/dashboard/trainers/new">
          <Button className="shadow-lg shadow-primary/20 transition-all hover:scale-105">
            <Plus className="h-4 w-4 mr-2" />
            {t('add_trainer')}
          </Button>
        </Link>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <UserCog className="h-5 w-5 text-primary" />
                {t('trainer_list')}
              </CardTitle>
              {(name || email || phone || specialization) && (
                <Button variant="ghost" size="sm" onClick={handleClearFilters} className="text-muted-foreground hover:text-foreground h-8">
                  <X className="h-3 w-3 mr-2" />
                  {t('clear_filters')}
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('filter_name')}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('filter_specialization')}
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('filter_email')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t('filter_phone')}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10 bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border bg-card overflow-hidden">
            <ServerDataTable
              columns={columns}
              data={trainers}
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
