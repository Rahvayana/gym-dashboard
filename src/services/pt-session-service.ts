// src/services/pt-session-service.ts

import api from './api';

import { 

  ApiResponse, 

  PaginatedResponse, 

  PTSession, 

  PTSessionListParams,

  CreatePTSessionRequest,

  UpdatePTSessionRequest

} from '@/types';

import { memberService } from './member-service';

import { trainerService } from './trainer-service';

import { format } from 'date-fns';



export const ptSessionService = {

  getUpcomingSessions: async (params?: PTSessionListParams): Promise<PaginatedResponse<PTSession>> => {

    // This is a mock implementation. In a real application, you would fetch this data from your API.

    console.log('Fetching upcoming PT sessions with params:', params);

    return Promise.resolve({

      data: [],

      pagination: {

        page: 1,

        limit: 10,

        total: 0,

        total_pages: 1,

      },

    });

  },



  getPTSessions: async (params?: PTSessionListParams): Promise<PaginatedResponse<PTSession>> => {

    const { data } = await api.get<ApiResponse<{

      sessions: PTSession[];

      pagination: {

        page: number;

        limit: number;

        total: number;

        totalPages: number;

      };

    }>>('/pt-sessions', { params });

    

    return {

      data: data.data.sessions || [],

      pagination: {

        page: data.data.pagination.page,

        limit: data.data.pagination.limit,

        total: data.data.pagination.total,

        total_pages: data.data.pagination.totalPages,

      }

    };

  },



  getPTSessionById: async (id: number): Promise<PTSession> => {

    const { data } = await api.get<ApiResponse<PTSession>>(`/pt-sessions/${id}`);

    return data.data;

  },



  getPTSessionsByTrainer: async (trainerId: number, params?: PTSessionListParams): Promise<PaginatedResponse<PTSession>> => {

    const { data } = await api.get<ApiResponse<PTSession[]>>(`/pt-sessions`, { 

      params: { ...params, trainerId } 

    });

    

    return {

      data: data.data || [],

      pagination: {

        page: 1,

        limit: 100,

        total: Array.isArray(data.data) ? data.data.length : 0,

        total_pages: 1,

      }

    };

  },



  getPTSessionsByMember: async (memberId: number, params?: PTSessionListParams): Promise<PaginatedResponse<PTSession>> => {

    const { data } = await api.get<ApiResponse<PTSession[]>>(`/pt-sessions/member/${memberId}`, { params });

    

    return {

      data: data.data || [],

      pagination: {

        page: 1,

        limit: 100,

        total: Array.isArray(data.data) ? data.data.length : 0,

        total_pages: 1,

      }

    };

  },



        createPTSession: async (session: CreatePTSessionRequest): Promise<PTSession> => {



          const { data } = await api.post<ApiResponse<PTSession>>('/pt-sessions', session);



          return data.data;



        },



  updatePTSession: async (id: number, session: UpdatePTSessionRequest): Promise<PTSession> => {

    const { data } = await api.put<ApiResponse<PTSession>>(`/pt-sessions/${id}`, session);

    return data.data;

  },



  completePTSession: async (id: number, rating?: number, feedback?: string): Promise<PTSession> => {

    const { data } = await api.post<ApiResponse<PTSession>>(`/pt-sessions/${id}/complete`, { rating, feedback });

    return data.data;

  },



  cancelPTSession: async (id: number): Promise<void> => {

    await api.post(`/pt-sessions/${id}/cancel`);

  },



  deletePTSession: async (id: number): Promise<void> => {

    await api.delete(`/pt-sessions/${id}`);

  },

};
