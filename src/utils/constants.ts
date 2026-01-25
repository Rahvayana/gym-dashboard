export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
export const DEFAULT_PAGE_SIZE = 10;
export const JWT_TOKEN_KEY = 'gym_jwt_token';
export const USER_KEY = 'gym_user';

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'e_wallet', label: 'E-Wallet' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'credit_card', label: 'Credit Card' },
] as const;

export const MEMBER_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
] as const;

export const MEMBERSHIP_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
  PENDING: 'pending',
} as const;

export const PAYMENT_METHOD = {
  CASH: 'cash',
  TRANSFER: 'bank_transfer',
  EWALLET: 'e_wallet',
  DEBIT: 'debit_card',
  CREDIT: 'credit_card',
} as const;

export const PACKAGE_TYPES = [
  { value: '1_month', label: '1 Month' },
  { value: '2_month', label: '2 Months' },
  { value: '3_month', label: '3 Months' },
  { value: '6_month', label: '6 Months' },
  { value: '12_month', label: '12 Months' },
  { value: '10_pt', label: '10 PT Sessions' },
  { value: '20_pt', label: '20 PT Sessions' },
  { value: 'custom', label: 'Custom' },
] as const;

export const USER_ROLES = [
  { value: 'admin', label: 'Administrator' },
  { value: 'manager', label: 'Manager' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'trainer', label: 'Trainer' },
] as const;

export const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
] as const;
