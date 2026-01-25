'use client';

import { useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { packageService } from '@/services';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';
import { MembershipPackage } from '@/types';

const packageSchema = z.object({
  packageName: z.string().min(1, 'Name is required'),
  packageType: z.string().min(1, 'Package type is required'),
  durationDays: z.coerce.number().min(0).optional(),
  sessionCount: z.coerce.number().min(0).optional(),
  price: z.coerce.number().min(0, 'Price must be positive'),
  description: z.string().optional(),
  benefits: z.string().optional(),
  isActive: z.boolean(),
});

type PackageFormData = z.infer<typeof packageSchema>;

interface PackageFormDialogProps {
  open: boolean;
  onClose: () => void;
  package_: MembershipPackage | null;
}

export default function PackageFormDialog({ open, onClose, package_ }: PackageFormDialogProps) {
  const queryClient = useQueryClient();
  const isEditing = !!package_;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PackageFormData>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      isActive: true,
      packageType: '1_month',
    },
  });

  const isActive = watch('isActive');
  const packageType = watch('packageType');

  useEffect(() => {
    if (package_) {
      reset({
        packageName: package_.packageName,
        packageType: package_.packageType,
        durationDays: package_.durationDays || 0,
        sessionCount: package_.sessionCount || 0,
        price: package_.price,
        description: package_.description || '',
        benefits: package_.benefits || '',
        isActive: package_.isActive,
      });
    } else {
      reset({
        packageName: '',
        packageType: '1_month',
        durationDays: 30,
        sessionCount: 0,
        price: 0,
        description: '',
        benefits: '',
        isActive: true,
      });
    }
  }, [package_, reset, open]);

  const createMutation = useMutation({
    mutationFn: packageService.createPackage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: PackageFormData) =>
      packageService.updatePackage(package_!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['packages'] });
      onClose();
    },
  });

  const onSubmit = (data: PackageFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Package' : 'Create Package'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="packageName" required>
              Package Name
            </Label>
            <Input
              id="packageName"
              placeholder="e.g., Monthly Basic"
              {...register('packageName')}
              error={errors.packageName?.message}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="packageType" required>
              Package Type
            </Label>
            <Select
              value={packageType}
              onValueChange={(value) => setValue('packageType', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1_month">1 Month</SelectItem>
                <SelectItem value="2_month">2 Months</SelectItem>
                <SelectItem value="3_month">3 Months</SelectItem>
                <SelectItem value="6_month">6 Months</SelectItem>
                <SelectItem value="12_month">12 Months</SelectItem>
                <SelectItem value="10_pt">10 PT Sessions</SelectItem>
                <SelectItem value="20_pt">20 PT Sessions</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            {errors.packageType && (
              <p className="text-sm text-destructive">{errors.packageType.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Package description"
              {...register('description')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="benefits">Benefits</Label>
            <Input
              id="benefits"
              placeholder="e.g., Gym access, Locker usage, Free water"
              {...register('benefits')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="durationDays">
                Duration (days)
              </Label>
              <Input
                id="durationDays"
                type="number"
                placeholder="0"
                {...register('durationDays')}
                error={errors.durationDays?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" required>
                Price (Rp)
              </Label>
              <Input
                id="price"
                type="number"
                {...register('price')}
                error={errors.price?.message}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sessionCount">PT Sessions</Label>
              <Input
                id="sessionCount"
                type="number"
                placeholder="0"
                {...register('sessionCount')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="isActive">Status</Label>
              <Select
                value={isActive ? 'true' : 'false'}
                onValueChange={(value) => setValue('isActive', value === 'true')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Active</SelectItem>
                  <SelectItem value="false">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isPending}>
              {isEditing ? 'Save Changes' : 'Create Package'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
