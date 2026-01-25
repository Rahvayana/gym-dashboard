'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { memberService, packageService, membershipService, api } from '@/services';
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
} from '@/components/ui';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/utils/format';
import { PAYMENT_METHOD } from '@/utils/constants';

const membershipSchema = z.object({
  memberId: z.coerce.number().min(1, 'Member is required'),
  packageId: z.coerce.number().min(1, 'Package is required'),
  startDate: z.string().min(1, 'Start date is required'),
  paymentMethod: z.string().min(1, 'Payment method is required'),
  amount: z.coerce.number().min(0),
  notes: z.string().optional(),
});

type MembershipFormData = z.infer<typeof membershipSchema>;

export default function NewMembershipPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const preselectedMemberId = searchParams.get('member_id');
  const [error, setError] = useState<string | null>(null);

  const { data: membersData } = useQuery({
    queryKey: ['members', { limit: 100 }],
    queryFn: () => memberService.getMembers({ page: 1, limit: 100 }),
  });

  const { data: packagesData } = useQuery({
    queryKey: ['packages', 'active'],
    queryFn: () => packageService.getActivePackages(),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MembershipFormData>({
    resolver: zodResolver(membershipSchema),
    defaultValues: {
      memberId: preselectedMemberId ? Number(preselectedMemberId) : 0,
      startDate: new Date().toISOString().split('T')[0],
      paymentMethod: PAYMENT_METHOD.CASH,
      amount: 0,
    },
  });

  const selectedMemberId = watch('memberId');
  const selectedPackageId = watch('packageId');
  const selectedPackage = packagesData?.data?.find((p) => p.id === selectedPackageId);

  // Fetch memberships for selected member to validate start date
  const { data: memberMemberships } = useQuery({
    queryKey: ['memberships', selectedMemberId],
    queryFn: () => membershipService.getMembershipsByMemberId(selectedMemberId),
    enabled: !!selectedMemberId,
  });

  // Calculate minimum start date based on last expiry
  const lastMembership = memberMemberships?.sort((a, b) => 
    new Date(b.expiryDate).getTime() - new Date(a.expiryDate).getTime()
  )[0];

  const todayStr = new Date().toISOString().split('T')[0];
  let minStartDate = todayStr;
  let helperText = '';

  if (lastMembership) {
    const lastExpiry = new Date(lastMembership.expiryDate);
    const today = new Date();
    
    // If last expiry is in the future, next membership should start after it
    if (lastExpiry >= today) {
      const nextDay = new Date(lastExpiry);
      nextDay.setDate(lastExpiry.getDate() + 1);
      minStartDate = nextDay.toISOString().split('T')[0];
      helperText = `Active membership expires on ${new Date(lastMembership.expiryDate).toLocaleDateString()}. New membership starts after.`;
    }
  }

  useEffect(() => {
    if (minStartDate > todayStr) {
       setValue('startDate', minStartDate);
    }
  }, [minStartDate, setValue, todayStr]);

  useEffect(() => {
    if (selectedPackage) {
      setValue('amount', selectedPackage.price);
    }
  }, [selectedPackage, setValue]);

  const createMutation = useMutation({
    mutationFn: (newMembership: MembershipFormData) => api.post('/api/memberships', newMembership),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      router.push('/dashboard/memberships');
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to create membership');
    },
  });

  const onSubmit = (data: MembershipFormData) => {
    setError(null);
    createMutation.mutate(data);
  };

  const members = membersData?.data || [];
  const packages = packagesData?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/memberships">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">New Membership</h1>
          <p className="text-muted-foreground">Create a new membership subscription</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Membership Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
                  {error}
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label required>Member</Label>
                  <Select
                    value={selectedMemberId?.toString() || ''}
                    onValueChange={(value) => setValue('memberId', Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select member" />
                    </SelectTrigger>
                    <SelectContent>
                      {members.map((member) => (
                        <SelectItem key={member.id} value={member.id.toString()}>
                          {member.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.memberId && (
                    <p className="text-sm text-destructive">{errors.memberId.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label required>Package</Label>
                  <Select
                    value={selectedPackageId?.toString() || ''}
                    onValueChange={(value) => setValue('packageId', Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select package" />
                    </SelectTrigger>
                    <SelectContent>
                      {packages.map((pkg) => (
                        <SelectItem key={pkg.id} value={pkg.id.toString()}>
                          {pkg.packageName} - {formatCurrency(pkg.price)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.packageId && (
                    <p className="text-sm text-destructive">{errors.packageId.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="startDate" required>
                    Start Date
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    min={minStartDate}
                    {...register('startDate')}
                    error={errors.startDate?.message}
                  />
                  {helperText && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {helperText}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label required>Payment Method</Label>
                  <Select
                    value={watch('paymentMethod')}
                    onValueChange={(value) => setValue('paymentMethod', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PAYMENT_METHOD.CASH}>Cash</SelectItem>
                      <SelectItem value={PAYMENT_METHOD.TRANSFER}>Bank Transfer</SelectItem>
                      <SelectItem value={PAYMENT_METHOD.DEBIT}>Debit Card</SelectItem>
                      <SelectItem value={PAYMENT_METHOD.CREDIT}>Credit Card</SelectItem>
                      <SelectItem value={PAYMENT_METHOD.EWALLET}>E-Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount" required>
                    Amount Paid
                  </Label>
                  <Input
                    id="amount"
                    type="number"
                    {...register('amount')}
                    error={errors.amount?.message}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Input id="notes" placeholder="Additional notes" {...register('notes')} />
              </div>

              <div className="flex justify-end gap-4">
                <Link href="/dashboard/memberships">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" isLoading={createMutation.isPending}>
                  Create Membership
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedPackage ? (
              <>
                <div>
                  <p className="text-sm text-muted-foreground">Package</p>
                  <p className="font-medium">{selectedPackage.packageName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">{selectedPackage.durationDays} days</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">PT Sessions</p>
                  <p className="font-medium">{selectedPackage.sessionCount || 0} sessions</p>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold">{formatCurrency(selectedPackage.price)}</p>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Select a package to see details</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}