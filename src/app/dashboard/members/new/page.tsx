'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, packageService } from '@/services';
import { useLanguage } from '@/contexts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  CameraCapture,
} from '@/components/ui';
import { ArrowLeft, User, Phone, MapPin, AlertCircle, FileText, CreditCard, Loader2 } from 'lucide-react';
import Link from 'next/link';

const memberSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().min(1, 'Phone is required'),
  nik: z.string().length(16, 'NIK must be 16 characters').optional().or(z.literal('')),
  address: z.string().optional(),
  gender: z.enum(['male', 'female']),
  dateOfBirth: z.string().optional(),
  emergencyContact: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  notes: z.string().optional(),
  photo: z.string().optional(),
  // Membership Choice fields
  packageId: z.string().min(1, 'Please select a package'),
  startDate: z.string().min(1, 'Start date is required'),
});

type MemberFormData = z.infer<typeof memberSchema>;

export default function NewMemberPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Fetch packages for Membership Choice
  const { data: packagesData, isLoading: isLoadingPackages } = useQuery({
    queryKey: ['packages'],
    queryFn: () => packageService.getPackages({ limit: 100 }),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      gender: 'male',
      nik: '',
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  const gender = watch('gender');
  const selectedPackageId = watch('packageId');

  const createMutation = useMutation({
    mutationFn: (newMember: MemberFormData) => api.post('/members', newMember),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members'] });
      router.push('/dashboard/members');
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to create member');
    },
  });

  const onSubmit = (data: MemberFormData) => {
    setError(null);
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/members">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('new_member')}</h1>
          <p className="text-muted-foreground mt-1">{t('register_new_member')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {error && (
          <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        {/* STEP 1: IDENTITY (Identity First Flow) */}
        <Card className="border-0 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 pb-4 border-b border-muted">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              {t('identity_info')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            <div className="flex flex-col items-center justify-center pb-6 border-b border-dashed border-muted">
              <Label className="mb-4 text-sm font-semibold text-muted-foreground">{t('member_photo')}</Label>
              <CameraCapture onCapture={(image) => setValue('photo', image)} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" required className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('full_name')}</Label>
                <Input
                  id="name"
                  placeholder={t('enter_full_name')}
                  {...register('name')}
                  error={errors.name?.message}
                  className="bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nik" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('nik')}</Label>
                <Input
                  id="nik"
                  placeholder={t('enter_nik')}
                  {...register('nik')}
                  error={errors.nik?.message}
                  maxLength={16}
                  className="bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender" required className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('gender')}</Label>
                <Select value={gender} onValueChange={(value) => setValue('gender', value as 'male' | 'female')}>
                  <SelectTrigger className="bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50">
                    <SelectValue placeholder={t('gender')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">{t('male')}</SelectItem>
                    <SelectItem value="female">{t('female')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateOfBirth" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('date_of_birth')}</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  {...register('dateOfBirth')}
                  className="bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* STEP 2: MEMBERSHIP CHOICE (Identity First Flow) */}
        <Card className="border-0 shadow-sm overflow-hidden border-l-4 border-primary">
          <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              {t('membership_selection')}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="packageId" required className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('select_package')}</Label>
              {isLoadingPackages ? (
                <div className="h-10 w-full bg-muted/50 animate-pulse rounded-md flex items-center px-3">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span className="text-xs text-muted-foreground">{t('loading')}</span>
                </div>
              ) : (
                <Select value={selectedPackageId} onValueChange={(value) => setValue('packageId', value)}>
                  <SelectTrigger className="bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50">
                    <SelectValue placeholder={t('select_package')} />
                  </SelectTrigger>
                  <SelectContent>
                    {packagesData?.data.map((pkg: any) => (
                      <SelectItem key={pkg.id} value={pkg.id.toString()}>
                        {pkg.packageName} - Rp {pkg.price.toLocaleString('id-ID')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {errors.packageId && <p className="text-xs text-destructive mt-1">{errors.packageId.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="startDate" required className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('membership_start_date')}</Label>
              <Input
                id="startDate"
                type="date"
                {...register('startDate')}
                error={errors.startDate?.message}
                className="bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-primary/50"
              />
            </div>
          </CardContent>
        </Card>

        {/* STEP 3: CONTACT & EMERGENCY */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Contact Details */}
          <Card className="border-0 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 pb-4 border-b border-muted">
              <CardTitle className="text-lg flex items-center gap-2">
                <Phone className="h-5 w-5 text-primary" />
                {t('contact_info')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone" required className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('phone_number')}</Label>
                <Input
                  id="phone"
                  placeholder={t('enter_phone')}
                  {...register('phone')}
                  error={errors.phone?.message}
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('email_address')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder={t('enter_email')}
                  {...register('email')}
                  error={errors.email?.message}
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('address')}</Label>
                <Input
                  id="address"
                  placeholder={t('enter_address')}
                  {...register('address')}
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Emergency & Notes */}
          <Card className="border-0 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 pb-4 border-b border-muted">
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-primary" />
                {t('emergency_contact')}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyContact" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('emergency_name')}</Label>
                <Input
                  id="emergencyContact"
                  placeholder={t('enter_emergency_name')}
                  {...register('emergencyContact')}
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyContactPhone" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('emergency_phone')}</Label>
                <Input
                  id="emergencyContactPhone"
                  placeholder={t('enter_emergency_phone')}
                  {...register('emergencyContactPhone')}
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t('additional_notes')}</Label>
                <Input
                  id="notes"
                  placeholder={t('health_notes_placeholder')}
                  {...register('notes')}
                  className="bg-muted/50 border-0 focus-visible:ring-1"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <Link href="/dashboard/members">
            <Button type="button" variant="outline" className="px-8 border-muted-foreground/20 hover:bg-muted transition-colors">
              {t('cancel')}
            </Button>
          </Link>
          <Button type="submit" className="px-12 shadow-lg shadow-primary/20 transition-all hover:scale-105" isLoading={createMutation.isPending}>
            {t('save')}
          </Button>
        </div>
      </form>
    </div>
  );
}