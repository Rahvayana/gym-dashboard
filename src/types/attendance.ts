import { Member } from './member';

export type Attendance = {
  id: number;
  memberId: number;
  checkInTime: string;
  checkOutTime?: { Time: string; Valid: boolean } | string;
  attendanceDate: string;
  lockerNumber?: { String: string; Valid: boolean } | string;
  durationMinutes?: { Int64: number; Valid: boolean } | number;
  notes?: { String: string; Valid: boolean } | string;
  createdAt: string;
  member?: Member;
};

export type CheckInRequest = {
  memberCode: string;
  lockerNumber?: string;
};
