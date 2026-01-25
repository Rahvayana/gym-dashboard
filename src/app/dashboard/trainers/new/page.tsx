'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { trainerService } from '@/services';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Input,
  Label,
  Textarea,
  CameraCapture,
} from '@/components/ui';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/use-toast';

const trainerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone number must be at least 10 characters'),
  nik: z.string().length(16, 'NIK must be 16 characters').optional().or(z.literal('')),
  specialization: z.string().optional(),
  bio: z.string().optional(),
  certifications: z.string().optional(),
  hourlyRate: z.coerce.number().min(0, 'Rate cannot be negative').optional(),
  photo: z.string().optional(),
});

type TrainerFormData = z.infer<typeof trainerSchema>;

export default function NewTrainerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TrainerFormData>({
    resolver: zodResolver(trainerSchema),
    defaultValues: {
      nik: '',
      hourlyRate: 0,
    },
  });

  const photo = watch('photo');

  const createMutation = useMutation({
    mutationFn: trainerService.createTrainer,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      toast({
        title: "Trainer Created",
        description: `${data.name} has been successfully registered.`,
      });
      router.push('/dashboard/trainers');
    },
    onError: (err: any) => {
      const errorMessage = err.response?.data?.message || 'Failed to create trainer';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: TrainerFormData) => {
    setError(null);
    createMutation.mutate({
      name: data.name,
      email: data.email,
      phone: data.phone,
      nik: data.nik || undefined,
      specialization: data.specialization,
      bio: data.bio,
      certifications: data.certifications,
      hourlyRate: data.hourlyRate,
      photo: data.photo,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/trainers">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">New Trainer</h1>
          <p className="text-muted-foreground">Register a new trainer</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Trainer Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
                {error}
              </div>
            )}

            <div className="flex flex-col items-center justify-center pb-6 border-b">
              <Label className="mb-4">Trainer Photo</Label>
              <CameraCapture onCapture={(image) => setValue('photo', image)} />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name" className="after:content-['*'] after:ml-0.5 after:text-red-500">
                  Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="e.g. John Doe"
                  {...register('name')}
                  className={errors.name ? "border-destructive" : ""}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="nik">NIK (ID Number)</Label>
                <Input
                  id="nik"
                  placeholder="Enter 16-digit NIK"
                  {...register('nik')}
                  className={errors.nik ? "border-destructive" : ""}
                  maxLength={16}
                />
                {errors.nik && (
                  <p className="text-sm text-destructive">{errors.nik.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="after:content-['*'] after:ml-0.5 after:text-red-500">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g. john@example.com"
                  {...register('email')}
                  className={errors.email ? "border-destructive" : ""}
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="after:content-['*'] after:ml-0.5 after:text-red-500">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  placeholder="e.g. +6281234567890"
                  {...register('phone')}
                  className={errors.phone ? "border-destructive" : ""}
                />
                {errors.phone && (
                  <p className="text-sm text-destructive">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialization">Specialization</Label>
                <Input
                  id="specialization"
                  placeholder="e.g. Yoga, Bodybuilding, CrossFit"
                  {...register('specialization')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hourlyRate">Session Rate (Rp)</Label>
                <Input
                  id="hourlyRate"
                  type="number"
                  placeholder="e.g. 150000"
                  {...register('hourlyRate')}
                  className={errors.hourlyRate ? "border-destructive" : ""}
                />
                {errors.hourlyRate && (
                  <p className="text-sm text-destructive">{errors.hourlyRate.message}</p>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="bio">Biography</Label>
                <Textarea
                  id="bio"
                  placeholder="Brief description about the trainer..."
                  className="min-h-[100px]"
                  {...register('bio')}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="certifications">Certifications</Label>
                <Textarea
                  id="certifications"
                  placeholder="List relevant certifications..."
                  {...register('certifications')}
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Link href="/dashboard/trainers">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" disabled={createMutation.isPending || isSubmitting}>
                {createMutation.isPending || isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Trainer'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
