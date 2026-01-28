'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { trainerService, ptSessionService } from '@/services';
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
  User,
  Phone,
  Mail,
  Award,
  Dumbbell,
  MessageSquare,
  Star,
  MoreVertical,
  Calendar,
  Clock,
  DollarSign,
  Users,
  FileText,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { formatDate, formatCurrency } from '@/utils/format';
import { useState } from 'react';

export default function TrainerDetailPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const trainerId = Number(params.id);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { data: trainer, isLoading } = useQuery({
    queryKey: ['trainer', trainerId],
    queryFn: () => trainerService.getTrainerById(trainerId),
    enabled: !!trainerId,
  });

  const { data: ptSessionsData, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['pt-sessions-trainer', trainerId],
    queryFn: () => ptSessionService.getPTSessionsByTrainer(trainerId, { limit: 100 }),
    enabled: !!trainerId,
  });

  const ptSessions = Array.isArray(ptSessionsData?.data) ? ptSessionsData.data : [];

  const deleteMutation = useMutation({
    mutationFn: () => trainerService.deleteTrainer(trainerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      router.push('/dashboard/trainers');
    },
  });

  // Computed Stats
  const completedSessions = ptSessions.filter((s) => s.sessionStatus === 'completed').length;
  const scheduledSessions = ptSessions.filter((s) => s.sessionStatus === 'scheduled').length;
  const totalEarnings = ptSessions
    .filter((s) => s.sessionStatus === 'completed')
    .reduce((acc, s) => acc + (s.trainerFee || 0), 0);

  // Calculate average rating
  const sessionsWithRating = ptSessions.filter((s) => s.rating !== null && s.rating !== undefined);
  const averageRating =
    sessionsWithRating.length > 0
      ? sessionsWithRating.reduce((acc, s) => {
          const rating = typeof s.rating === 'object' && s.rating?.Valid ? s.rating.Int64 : (s.rating as number) || 0;
          return acc + rating;
        }, 0) / sessionsWithRating.length
      : 0;

  // Extract specialization safely
  const specialization =
    typeof trainer?.specialization === 'object' && trainer?.specialization?.Valid
      ? trainer.specialization.String
      : typeof trainer?.specialization === 'string'
        ? trainer.specialization
        : '-';

  // Extract bio safely
  const bio =
    typeof trainer?.bio === 'object' && trainer?.bio?.Valid
      ? trainer.bio.String
      : typeof trainer?.bio === 'string'
        ? trainer.bio
        : null;

  // Extract hourly rate safely
  const hourlyRate =
    typeof trainer?.hourlyRate === 'object' && trainer?.hourlyRate?.Valid
      ? trainer.hourlyRate.Float64
      : typeof trainer?.hourlyRate === 'number'
        ? trainer.hourlyRate
        : 0;

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!trainer) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-muted-foreground mb-4">Trainer not found.</p>
        <Link href="/dashboard/trainers">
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
          <Link href="/dashboard/trainers">
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 border border-muted/20 hover:bg-muted/50">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>

          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div className="h-20 w-20 rounded-full bg-primary/10 border-2 border-background shadow-lg flex items-center justify-center text-3xl font-bold text-primary">
              {trainer.photoPath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={
                    typeof trainer.photoPath === 'object' && trainer.photoPath?.Valid
                      ? trainer.photoPath.String
                      : (trainer.photoPath as string | undefined)
                  }
                  alt={trainer.name}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                trainer.name.charAt(0)
              )}
            </div>

            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold tracking-tight">{trainer.name}</h1>
                <Badge
                  variant={trainer.isActive ? 'success' : 'secondary'}
                  className="text-sm px-3 py-1 uppercase tracking-wider rounded-full shadow-sm"
                >
                  {trainer.isActive ? t('active') : t('inactive')}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground mt-1">
                <span className="text-sm">{specialization}</span>
                <span>•</span>
                <span className="text-sm">{t('member_since')} {formatDate(trainer.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3 ml-16 md:ml-0">
          <Link href={`/dashboard/trainers/${trainerId}/edit`}>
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
                <DialogTitle>{t('delete')} {t('trainers')}</DialogTitle>
                <DialogDescription>{t('delete_confirm', { name: trainer.name })}</DialogDescription>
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
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full mb-3">
                  <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-2xl font-bold">{completedSessions}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Completed Sessions</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full mb-3">
                  <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-bold">{scheduledSessions}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Scheduled</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-full mb-3">
                  <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <p className="text-xl font-bold">{formatCurrency(totalEarnings).replace(',00', '')}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1">Total Earnings</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm bg-card hover:shadow-md transition-shadow">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full mb-3">
                  <Star className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="flex items-center gap-1">
                  <p className="text-2xl font-bold">{averageRating.toFixed(1)}</p>
                  <Star className="h-4 w-4 fill-current text-yellow-500" />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Rating</p>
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
                    {trainer.email || '-'}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">{t('phone_number')}</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Phone className="h-4 w-4 text-muted-foreground/70" />
                    {trainer.phone}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">Specialization</label>
                  <div className="flex items-center gap-2 font-medium">
                    <Award className="h-4 w-4 text-muted-foreground/70" />
                    {specialization}
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground uppercase">Hourly Rate</label>
                  <div className="flex items-center gap-2 font-medium">
                    <DollarSign className="h-4 w-4 text-muted-foreground/70" />
                    {formatCurrency(hourlyRate)}/session
                  </div>
                </div>
                {trainer.certifications && (
                  <div className="space-y-1 col-span-1 md:col-span-2 pt-4">
                    <label className="text-xs font-medium text-muted-foreground uppercase">Certifications</label>
                    <div className="flex items-center gap-2 font-medium">
                      <Award className="h-4 w-4 text-muted-foreground/70" />
                      {trainer.certifications}
                    </div>
                  </div>
                )}
              </div>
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
                  <p className="text-muted-foreground font-medium">No sessions recorded yet.</p>
                  <Button
                    variant="link"
                    className="text-primary mt-1"
                    onClick={() => router.push('/dashboard/pt-sessions/new')}
                  >
                    Schedule first session
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow>
                      <TableHead className="font-semibold">{t('session_date')}</TableHead>
                      <TableHead className="font-semibold">{t('members')}</TableHead>
                      <TableHead className="font-semibold">{t('duration')}</TableHead>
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
                        <TableCell>
                          <Link href={`/dashboard/members/${s.memberId}`} className="font-medium hover:underline text-primary">
                            {s.member?.name || '-'}
                          </Link>
                        </TableCell>
                        <TableCell className="text-sm">{s.durationMinutes} min</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              s.sessionStatus === 'completed'
                                ? 'success'
                                : s.sessionStatus === 'scheduled'
                                  ? 'secondary'
                                  : 'outline'
                            }
                            className="capitalize rounded-full px-2.5"
                          >
                            {t(s.sessionStatus as any)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {(() => {
                            const ratingVal =
                              typeof s.rating === 'object' && s.rating?.Valid ? s.rating.Int64 : typeof s.rating === 'number' ? s.rating : null;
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
              <Link href={`/dashboard/pt-sessions/new?trainer_id=${trainerId}`} className="block mb-2">
                <Button className="w-full justify-start h-12 text-left shadow-sm" size="lg">
                  <Dumbbell className="h-5 w-5 mr-3 text-primary-foreground" />
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-sm">Book PT Session</span>
                  </div>
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full justify-start h-12 text-left bg-card hover:bg-muted"
                size="lg"
                onClick={() => router.push('/dashboard/members/new')}
              >
                <Users className="h-5 w-5 mr-3 text-primary" />
                <div className="flex flex-col items-start">
                  <span className="font-semibold text-sm">Add New Member</span>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Bio Card */}
          {bio && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3 border-b border-muted/50">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  About
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">{bio}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
