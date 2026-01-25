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

  // Fetch all trainers across all pages
  getAllTrainers: async (params?: TrainerListParams): Promise<PaginatedResponse<Trainer>> => {
    // First, get the first page to know total pages
    const firstPage = await api.get<ApiResponse<{
      trainers: Trainer[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }>>('/trainers', { params: { ...params, page: 1 } });

    const trainersData = firstPage.data.data as any;
    const totalPages = trainersData.pagination.totalPages;
    const allItems = [...trainersData.trainers];

    // Fetch remaining pages in parallel
    if (totalPages > 1) {
      const promises = [];
      for (let page = 2; page <= totalPages; page++) {
        promises.push(api.get<ApiResponse<{
          trainers: Trainer[];
          pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
          };
        }>>('/trainers', { params: { ...params, page } }));
      }

      const responses = await Promise.all(promises);
      responses.forEach(response => {
        const responseData = response.data.data as any;
        allItems.push(...responseData.trainers);
      });
    }

    return {
      data: allItems,
      pagination: {
        page: 1,
        limit: allItems.length,
        total: trainersData.pagination.total,
        total_pages: 1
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
    }>>('/trainers', { params: { status: 'active', limit: 1000, page: 1 } });
    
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
