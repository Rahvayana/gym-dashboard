// Trainer types
export type Trainer = {
  id: number;
  name: string;
  email: string;
  phone: string;
  nik?: string;
  specialization?: string | { String: string; Valid: boolean };
  bio?: string | { String: string; Valid: boolean };
  certifications?: string;
  hourlyRate?: number | { Float64: number; Valid: boolean };
  status: 'active' | 'inactive';
  isActive: boolean;
  photoPath?: string | { String: string; Valid: boolean };
  createdAt: string;
  updatedAt: string;
};

export type TrainerListParams = {
  page?: number;
  limit?: number;
  search?: string;
  name?: string;
  email?: string;
  phone?: string;
  specialization?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type CreateTrainerRequest = {
  name: string;
  email: string;
  phone: string;
  nik?: string;
  specialization?: string;
  bio?: string;
  certifications?: string;
  hourlyRate?: number;
  photo?: string; // Base64
};

export type UpdateTrainerRequest = {
  name?: string;
  email?: string;
  phone?: string;
  nik?: string;
  specialization?: string;
  bio?: string;
  certifications?: string;
  hourlyRate?: number;
  status?: 'active' | 'inactive';
  photo?: string; // Base64
};