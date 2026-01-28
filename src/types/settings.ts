// Gym Settings Types

export type GymProfile = {
  name: string;
  logo?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
};

export type DayOperatingHours = {
  isOpen: boolean;
  open: string; // HH:mm format
  close: string; // HH:mm format
};

export type OperatingHours = {
  monday: DayOperatingHours;
  tuesday: DayOperatingHours;
  wednesday: DayOperatingHours;
  thursday: DayOperatingHours;
  friday: DayOperatingHours;
  saturday: DayOperatingHours;
  sunday: DayOperatingHours;
};

export type TaxSettings = {
  rate: number;
  taxId?: string;
};

export type InvoiceSettings = {
  prefix: string;
  footer?: string;
};

export type GymSettings = {
  gymProfile: GymProfile;
  operatingHours: OperatingHours;
  taxSettings: TaxSettings;
  invoiceSettings: InvoiceSettings;
};

export type UpdateSettingsRequest = {
  gymProfile?: Partial<GymProfile>;
  operatingHours?: Partial<OperatingHours>;
  taxSettings?: Partial<TaxSettings>;
  invoiceSettings?: Partial<InvoiceSettings>;
};

export type LogoUploadResponse = {
  logoUrl: string;
  originalFilename: string;
  size: number;
  uploadedAt: string;
};
