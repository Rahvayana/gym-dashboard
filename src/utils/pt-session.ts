/**
 * PT Session Utility Functions
 * Single-responsibility functions for PT session calculations and operations
 */

import { Membership, Trainer } from '@/types';

// =============================================================================
// CONFIGURATION
// =============================================================================

/**
 * Get the trainer payout percentage from environment variables
 * @returns Payout percentage as a decimal (e.g., 0.60 for 60%)
 */
export function getTrainerPayoutPercentage(): number {
  const envValue = process.env.NEXT_PUBLIC_TRAINER_PAYOUT_PERCENTAGE;
  const percentage = envValue ? parseFloat(envValue) : 0.60;
  return Math.min(Math.max(percentage, 0), 1); // Ensure between 0 and 1
}

/**
 * Get standard session durations from environment variables
 * @returns Array of duration values in minutes
 */
export function getStandardDurations(): number[] {
  const envValue = process.env.NEXT_PUBLIC_STANDARD_SESSION_DURATIONS;
  if (!envValue) return [30, 45, 60, 90, 120];

  return envValue
    .split(',')
    .map((d) => parseInt(d.trim(), 10))
    .filter((d) => !isNaN(d) && d > 0)
    .sort((a, b) => a - b);
}

// =============================================================================
// QUOTA OPERATIONS
// =============================================================================

/**
 * Check if a member has remaining PT quota
 * @param membership - The member's current membership
 * @returns True if member has at least 1 remaining session
 */
export function hasQuota(membership?: Membership | null): boolean {
  if (!membership) return false;
  return membership.remainingPtSessions > 0;
}

/**
 * Get the remaining PT session count for a member
 * @param membership - The member's current membership
 * @returns Number of remaining sessions (0 if no membership or no sessions)
 */
export function getRemainingQuota(membership?: Membership | null): number {
  if (!membership) return 0;
  return Math.max(0, membership.remainingPtSessions);
}

/**
 * Determine if quota can be used for session booking
 * @param membership - The member's current membership
 * @returns True if quota is available and can be used
 */
export function canUseQuota(membership?: Membership | null): boolean {
  return hasQuota(membership);
}

// =============================================================================
// PRICE OPERATIONS
// =============================================================================

/**
 * Get the price to charge for a session based on membership
 * @param membership - The member's current membership
 * @param useQuota - Whether to use quota for payment
 * @returns The session price (0 if using quota, otherwise undefined for manual entry)
 */
export function getSessionPrice(
  membership?: Membership | null,
  useQuota?: boolean
): number | undefined {
  // If using quota and member has sessions, price is 0
  if (useQuota && hasQuota(membership)) {
    return 0;
  }
  // Otherwise, price should be set manually
  return undefined;
}

/**
 * Check if price should be auto-set to 0 (quota mode)
 * @param membership - The member's current membership
 * @returns True if price should be auto-set to 0
 */
export function shouldAutoSetPriceToZero(membership?: Membership | null): boolean {
  return hasQuota(membership);
}

// =============================================================================
// TRAINER PAYOUT OPERATIONS
// =============================================================================

/**
 * Extract the numeric hourly rate from a trainer object
 * Handles SQL null types returned from backend
 * @param trainer - The trainer object
 * @returns The hourly rate as a number, or 0 if not set
 */
export function getTrainerHourlyRate(trainer?: Trainer | null): number {
  if (!trainer) return 0;

  const rate = trainer.hourlyRate;
  if (!rate) return 0;

  // Handle Go-style SQL null handling
  if (typeof rate === 'number') {
    return rate;
  }

  if (typeof rate === 'object' && 'Valid' in rate && 'Float64' in rate) {
    return rate.Valid ? rate.Float64 : 0;
  }

  return 0;
}

/**
 * Calculate trainer payout based on session price
 * @param sessionPrice - The price charged for the session
 * @param percentage - Optional custom payout percentage (defaults to env var)
 * @returns The trainer's payout amount
 */
export function calculateTrainerPayout(
  sessionPrice: number,
  percentage?: number
): number {
  const payoutPercentage = percentage ?? getTrainerPayoutPercentage();
  return sessionPrice * payoutPercentage;
}

/**
 * Calculate trainer payout based on hourly rate and session duration
 * @param hourlyRate - Trainer's hourly rate
 * @param durationMinutes - Session duration in minutes
 * @returns The trainer's payout amount
 */
export function calculateTrainerPayoutByDuration(
  hourlyRate: number,
  durationMinutes: number
): number {
  if (hourlyRate <= 0 || durationMinutes <= 0) return 0;
  return (hourlyRate / 60) * durationMinutes;
}

/**
 * Get the appropriate trainer fee for a session
 * Uses trainer's hourly rate if available, otherwise calculates from price
 * @param trainer - The trainer object
 * @param sessionPrice - The session price (optional)
 * @param durationMinutes - Session duration in minutes (optional)
 * @returns The trainer fee to use
 */
export function getTrainerFee(
  trainer?: Trainer | null,
  sessionPrice?: number,
  durationMinutes?: number
): number {
  const hourlyRate = getTrainerHourlyRate(trainer);

  // Prefer using hourly rate if available
  if (hourlyRate > 0 && durationMinutes) {
    return calculateTrainerPayoutByDuration(hourlyRate, durationMinutes);
  }

  // Fall back to percentage of session price
  if (sessionPrice && sessionPrice > 0) {
    return calculateTrainerPayout(sessionPrice);
  }

  // Return hourly rate as-is if we have it
  if (hourlyRate > 0) {
    return hourlyRate;
  }

  return 0;
}

// =============================================================================
// VALIDATION OPERATIONS
// =============================================================================

/**
 * Validate that a duration is a valid increment (15-minute steps)
 * @param durationMinutes - Duration to validate
 * @param incrementMinutes - The increment to validate against (default 15)
 * @returns True if duration is valid
 */
export function isValidDuration(
  durationMinutes: number,
  incrementMinutes: number = 15
): boolean {
  return durationMinutes > 0 && durationMinutes % incrementMinutes === 0;
}

/**
 * Check if form submission should be disabled
 * @param membership - The member's current membership
 * @param paymentMethod - The selected payment method
 * @returns True if submission should be disabled
 */
export function shouldDisableSubmit(
  membership?: Membership | null,
  paymentMethod?: string
): boolean {
  // Disable if trying to use quota but no sessions available
  if (paymentMethod === 'quota' && !canUseQuota(membership)) {
    return true;
  }
  return false;
}

// =============================================================================
// MEMBERSHIP OPERATIONS
// =============================================================================

/**
 * Get the membership ID to associate with the session
 * @param membership - The member's current membership
 * @param paymentMethod - The selected payment method
 * @returns Membership ID if using quota, otherwise undefined
 */
export function getMembershipIdForSession(
  membership?: Membership | null,
  paymentMethod?: string
): number | undefined {
  if (paymentMethod === 'quota' && membership) {
    return membership.id;
  }
  return undefined;
}

/**
 * Determine the default payment method based on membership
 * @param membership - The member's current membership
 * @returns The default payment method ('quota' or 'cash')
 */
export function getDefaultPaymentMethod(membership?: Membership | null): string {
  return hasQuota(membership) ? 'quota' : 'cash';
}
