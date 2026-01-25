import api from './api';
import { 
  ApiResponse, 
  PaginatedResponse, 
  Trainer,
  TrainerListParams,
  CreateTrainerRequest,
  UpdateTrainerRequest
} from '@/types';

export const trainerService = {
  getTrainers: async (params?: TrainerListParams): Promise<PaginatedResponse<Trainer>> => {
    const { data } = await api.get<ApiResponse<{
      trainers: Trainer[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>>('/trainers', { params });
    
    // The API returns data.data.trainers and data.data.pagination
    const trainersData = data.data as any;
    
    return {
      data: trainersData.trainers || [],
      pagination: {
        page: trainersData.pagination.page,
        limit: trainersData.pagination.limit,
        total: trainersData.pagination.total,
        total_pages: trainersData.pagination.totalPages,
      }
    };
  },

  getTrainerById: async (id: number): Promise<Trainer> => {
    const { data } = await api.get<ApiResponse<Trainer>>(`/trainers/${id}`);
    return data.data;
  },

  getActiveTrainers: async (): Promise<PaginatedResponse<Trainer>> => {
    const { data } = await api.get<ApiResponse<{
      trainers: Trainer[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>>('/trainers', { params: { status: 'active', limit: 100 } });
    
    const trainersData = data.data as any;
    
    return {
      data: trainersData.trainers || [],
      pagination: {
        page: trainersData.pagination.page,
        limit: trainersData.pagination.limit,
        total: trainersData.pagination.total,
        total_pages: trainersData.pagination.totalPages,
      }
    };
  },

  createTrainer: async (trainer: CreateTrainerRequest): Promise<Trainer> => {
    const { data } = await api.post<ApiResponse<Trainer>>('/trainers', trainer);
    return data.data;
  },

  updateTrainer: async (id: number, trainer: UpdateTrainerRequest): Promise<Trainer> => {
    const { data } = await api.put<ApiResponse<Trainer>>(`/trainers/${id}`, trainer);
    return data.data;
  },

  deleteTrainer: async (id: number): Promise<void> => {
    await api.delete(`/trainers/${id}`);
  },
};
