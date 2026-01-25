'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { memberService, trainerService, ptSessionService, api } from '@/services';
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
  Textarea,
  RadioGroup,
  RadioGroupItem,
} from '@/components/ui';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/use-toast';
import { formatCurrency } from '@/utils/format';
import { cn } from '@/utils/helpers';

const ptSessionSchema = z.object({
  memberId: z.coerce.number().min(1, 'Member is required'),
  membershipId: z.coerce.number().optional(),
  trainerId: z.coerce.number().min(1, 'Trainer is required'),
  sessionDate: z.string().min(1, 'Session date is required'),
  sessionTime: z.string().min(1, 'Session time is required'),
  durationMinutes: z.coerce.number().min(15, 'Duration must be at least 15 minutes'),
  price: z.coerce.number().min(0, 'Price cannot be negative'),
  trainerFee: z.coerce.number().min(0, "Trainer fee can't be negative"),
  paymentMethod: z.enum(['quota', 'cash', 'transfer', 'other']),
  notes: z.string().optional(),
});

type PTSessionFormData = z.infer<typeof ptSessionSchema>;

export default function NewPTSessionPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);

  const { data: membersData } = useQuery({
    queryKey: ['members', 'all', { status: 'active' }],
    queryFn: () => memberService.getAllMembers({ status: 'active' }),
  });

  const { data: trainersData } = useQuery({
    queryKey: ['trainers', 'all', 'active'],
    queryFn: () => trainerService.getAllTrainers({ status: 'active' }),
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    resetField,
    formState: { errors },
  } = useForm<PTSessionFormData>({
    resolver: zodResolver(ptSessionSchema),
    defaultValues: {
      sessionDate: new Date().toISOString().split('T')[0],
      sessionTime: '09:00',
      durationMinutes: 60,
      paymentMethod: 'cash',
      price: 0,
    },
  });

  const selectedMemberId = watch('memberId');
  const selectedTrainerId = watch('trainerId');

  // Fetch member details to check their active membership
  const { data: selectedMember } = useQuery({
    queryKey: ['member', selectedMemberId],
    queryFn: () => memberService.getMemberById(selectedMemberId),
    enabled: !!selectedMemberId,
  });

  // Fetch trainer details to get their rate
  const { data: selectedTrainer } = useQuery({
    queryKey: ['trainer', selectedTrainerId],
    queryFn: () => trainerService.getTrainerById(selectedTrainerId),
    enabled: !!selectedTrainerId,
  });

  // Effect to auto-set price
  useEffect(() => {
    const activeMembership = selectedMember?.currentMembership;
    const trainerRate = selectedTrainer?.hourlyRate;

    let defaultTrainerFee = 0;
    if (trainerRate && typeof trainerRate === 'object' && trainerRate.Valid) {
        defaultTrainerFee = trainerRate.Float64;
    } else if (trainerRate && typeof trainerRate === 'number') {
        defaultTrainerFee = trainerRate;
    }

    if (activeMembership && activeMembership.remainingPtSessions > 0) {
      // Using Quota
      setValue('price', 0); // Member pays nothing
      setValue('paymentMethod', 'quota');
      setValue('membershipId', activeMembership.id);
    } else {
      // Paying with cash/transfer - admin sets the price manually
      // Let's reset price to 0 for manual entry if the member/trainer changes
      resetField('price');
      setValue('paymentMethod', 'cash');
      setValue('membershipId', undefined);
    }

    // Always set the trainer's payout
    setValue('trainerFee', defaultTrainerFee);

  }, [selectedMember, selectedTrainer, setValue, resetField]);

  const createMutation = useMutation({
    mutationFn: (newPTSession: PTSessionFormData) => api.post('/pt-sessions', newPTSession),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['pt-sessions'] });
      toast({
        title: "Session Scheduled",
        description: `PT session has been created.`,
      });
      router.push('/dashboard/pt-sessions');
    },
    onError: (err: any) => {
      const errorMessage = err.response?.data?.message || 'Failed to create PT session';
      setError(errorMessage);
      toast({
        title: "Scheduling Failed",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PTSessionFormData) => {
    setError(null);
    createMutation.mutate(data);
  };

  const members = membersData?.data || [];
  const trainers = trainersData?.data || [];

  // Convert members to SearchableSelect options
  const memberOptions = useMemo(() => {
    return members.map((member) => ({
      value: member.id.toString(),
      label: member.name,
    }));
  }, [members]);

  // Convert trainers to SearchableSelect options
  const trainerOptions = useMemo(() => {
    return trainers.map((trainer) => ({
      value: trainer.id.toString(),
      label: trainer.name,
    }));
  }, [trainers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/pt-sessions">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Schedule PT Session</h1>
          <p className="text-muted-foreground">Create a new personal training session</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Session Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
                {error}
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label required>Member</Label>
                <SearchableSelect
                  options={memberOptions}
                  value={selectedMemberId?.toString() || ''}
                  onChange={(value) => setValue('memberId', Number(value))}
                  placeholder="Select member"
                  searchPlaceholder="Search members..."
                  error={!!errors.memberId}
                />
                {errors.memberId && <p className="text-sm text-destructive">{errors.memberId.message}</p>}
              </div>

              <div className="space-y-2">
                <Label required>Trainer</Label>
                <SearchableSelect
                  options={trainerOptions}
                  value={selectedTrainerId?.toString() || ''}
                  onChange={(value) => setValue('trainerId', Number(value))}
                  placeholder="Select trainer"
                  searchPlaceholder="Search trainers..."
                  error={!!errors.trainerId}
                />
                {errors.trainerId && <p className="text-sm text-destructive">{errors.trainerId.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sessionDate" required>Session Date</Label>
                <Input
                  id="sessionDate"
                  type="date"
                  {...register('sessionDate')}
                  className={errors.sessionDate ? "border-destructive" : ""}
                />
                 {errors.sessionDate && <p className="text-sm text-destructive">{errors.sessionDate.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sessionTime" required>Session Time</Label>
                <Input
                  id="sessionTime"
                  type="time"
                  {...register('sessionTime')}
                  className={errors.sessionTime ? "border-destructive" : ""}
                />
                {errors.sessionTime && <p className="text-sm text-destructive">{errors.sessionTime.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="durationMinutes" required>Duration (minutes)</Label>
                <Input
                  id="durationMinutes"
                  type="number"
                  min="15"
                  step="15"
                  {...register('durationMinutes')}
                  className={errors.durationMinutes ? "border-destructive" : ""}
                />
                {errors.durationMinutes && <p className="text-sm text-destructive">{errors.durationMinutes.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (Rp)</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  placeholder="e.g. 250000"
                  {...register('price')}
                  className={errors.price ? "border-destructive" : ""}
                  disabled={watch('paymentMethod') === 'quota'}
                />
                {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
                {selectedMember?.currentMembership?.remainingPtSessions > 0 && (
                    <p className="text-xs text-green-600 font-medium">Member is using quota (Price set to 0)</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="trainerFee">Trainer Payout (Rp)</Label>
                <Input
                  id="trainerFee"
                  type="number"
                  min="0"
                  placeholder="e.g. 100000"
                  {...register('trainerFee')}
                  className={errors.trainerFee ? "border-destructive" : ""}
                />
                {errors.trainerFee && <p className="text-sm text-destructive">{errors.trainerFee.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Payment Method</Label>
              <RadioGroup
                value={watch('paymentMethod')}
                onValueChange={(value) => setValue('paymentMethod', value as any)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="quota"
                    id="quota"
                    disabled={!selectedMember?.currentMembership || selectedMember.currentMembership.remainingPtSessions <= 0}
                  />
                  <Label
                    htmlFor="quota"
                    className={(!selectedMember?.currentMembership || selectedMember.currentMembership.remainingPtSessions <= 0) ? 'text-muted-foreground' : ''}
                  >
                    Use Quota
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cash" id="cash" />
                  <Label htmlFor="cash">Cash</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="transfer" id="transfer" />
                  <Label htmlFor="transfer">Transfer</Label>
                </div>
              </RadioGroup>
              {selectedMember?.currentMembership && selectedMember.currentMembership.remainingPtSessions > 0 && (
                <p className="text-sm text-green-600 font-medium">
                  Available PT Quota: {selectedMember.currentMembership.remainingPtSessions} sessions
                </p>
              )}
              {selectedMember?.currentMembership && selectedMember.currentMembership.remainingPtSessions <= 0 && (
                <p className="text-sm text-amber-600 font-medium">
                  No PT quota available. Member needs to purchase a PT package.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes for the session..."
                {...register('notes')}
              />
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => router.push('/dashboard/pt-sessions')}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : 'Schedule Session'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
