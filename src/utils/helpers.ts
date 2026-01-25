import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getMembershipStatusColor(status: string): "success" | "destructive" | "secondary" | "warning" {
  switch (status.toLowerCase()) {
    case 'active':
      return 'success';
    case 'expired':
      return 'destructive';
    case 'cancelled':
      return 'secondary';
    case 'pending':
      return 'warning';
    default:
      return 'secondary';
  }
}
