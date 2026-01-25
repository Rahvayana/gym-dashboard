'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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

export default function EditTrainerPage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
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

  const { data: trainer, isLoading } = useQuery({
    queryKey: ['trainer', id],
    queryFn: () => trainerService.getTrainerById(id),
    enabled: !!id,
  });

  useEffect(() => {
    if (trainer) {
      // Helper to handle SQL NullString/NullFloat type or raw string/number
      const getValue = (val: any) => {
        if (val && typeof val === 'object' && 'Valid' in val) {
          return val.Valid ? (val.String !== undefined ? val.String : val.Float64) : '';
        }
        return val || '';
      };

      const specialization = getValue(trainer.specialization);
      const bio = getValue(trainer.bio);
      const certifications = trainer.certifications || '';
      const hourlyRate = getValue(trainer.hourlyRate);
      
      reset({
        name: trainer.name,
        email: trainer.email,
        phone: trainer.phone,
        nik: trainer.nik || '',
        specialization: specialization,
        bio: bio,
        certifications: certifications,
        hourlyRate: hourlyRate || 0,
      });

      // Handle photo separately
      if (trainer.photoPath) {
        const photoPathVal = getValue(trainer.photoPath);
        if (photoPathVal) {
           // Construct full URL if it's a relative path
           // Assuming API_URL is accessible or we use a relative path if proxy is set up
           // But CameraCapture expects base64 or URL.
           // Let's try to fetch the image or just pass the URL.
           const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
           const fullPhotoUrl = photoPathVal.startsWith('http') ? photoPathVal : `${apiUrl}/${photoPathVal}`;
           setValue('photo', fullPhotoUrl);
        }
      }
    }
  }, [trainer, reset, setValue]);

  const updateMutation = useMutation({
    mutationFn: (data: TrainerFormData) => trainerService.updateTrainer(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['trainers'] });
      queryClient.invalidateQueries({ queryKey: ['trainer', id] });
      toast({
        title: "Trainer Updated",
        description: `${data.name}'s profile has been successfully updated.`,
      });
      router.push('/dashboard/trainers');
    },
    onError: (err: any) => {
      const errorMessage = err.response?.data?.message || 'Failed to update trainer';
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
    
    // Check if photo is a URL (existing) or Base64 (new)
    // The backend expects Base64 in the 'photo' field to update it.
    // If it's a URL, we shouldn't send it as 'photo' unless we want to keep it?
    // Actually, the backend logic: if req.Photo != "" -> save it.
    // If we send the URL back, the backend might try to save it as base64 and fail or create a corrupted file.
    // We should only send 'photo' if it has changed (i.e., it's a base64 string).
    
    const isBase64 = data.photo?.startsWith('data:image');
    
    updateMutation.mutate({
      name: data.name,
      email: data.email,
      phone: data.phone,
      nik: data.nik || undefined,
      specialization: data.specialization,
      bio: data.bio,
      certifications: data.certifications,
      hourlyRate: data.hourlyRate,
      photo: isBase64 ? data.photo : undefined,
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!trainer && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">Trainer not found</p>
        <Link href="/dashboard/trainers">
          <Button variant="outline">Back to Trainers</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/trainers">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Edit Trainer</h1>
          <p className="text-muted-foreground">Update trainer information</p>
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
              <CameraCapture 
                initialImage={photo} 
                onCapture={(image) => setValue('photo', image, { shouldDirty: true })} 
              />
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
              <Button type="submit" disabled={updateMutation.isPending || isSubmitting}>
                {updateMutation.isPending || isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Trainer'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
