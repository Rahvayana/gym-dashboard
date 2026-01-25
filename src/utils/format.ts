import { format, parseISO, differenceInDays, isAfter, isBefore, addDays } from 'date-fns';

export function formatDate(date: string | Date): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd-MM-yyyy');
}

export function formatDateTime(date: string | Date): string {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd-MM-yyyy HH:mm');
}

export function formatDateForInput(date: string | Date): string {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'yyyy-MM-dd');
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

export function daysUntilExpiry(expiryDate: string | Date): number {
  const d = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate;
  return differenceInDays(d, new Date());
}

export function isExpired(expiryDate: string | Date): boolean {
  const d = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate;
  return isBefore(d, new Date());
}

export function isExpiringSoon(expiryDate: string | Date, days: number = 7): boolean {
  const d = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate;
  const warningDate = addDays(new Date(), days);
  return isAfter(d, new Date()) && isBefore(d, warningDate);
}

export function calculateAge(dateOfBirth: string | Date): number {
  const dob = typeof dateOfBirth === 'string' ? parseISO(dateOfBirth) : dateOfBirth;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}
