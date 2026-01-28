import api from './api';
import { ApiResponse, GymSettings, UpdateSettingsRequest, LogoUploadResponse } from '@/types';

export const settingsService = {
  // Get all gym settings
  getSettings: async (): Promise<GymSettings> => {
    const { data } = await api.get<ApiResponse<GymSettings>>('/settings');
    return data.data;
  },

  // Update gym settings (partial update supported)
  updateSettings: async (settings: UpdateSettingsRequest): Promise<GymSettings> => {
    const { data } = await api.put<ApiResponse<GymSettings>>('/settings', settings);
    return data.data;
  },

  // Upload gym logo
  uploadLogo: async (file: File): Promise<LogoUploadResponse> => {
    const formData = new FormData();
    formData.append('logo', file);

    const { data } = await api.post<ApiResponse<LogoUploadResponse>>(
      '/settings/logo',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data.data;
  },
};
