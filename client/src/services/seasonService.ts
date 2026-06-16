import api from './api';
import type { Season, SeasonFormData } from '../types';

const BASE = '/seasons';

const seasonService = {
  getAll: async (): Promise<Season[]> => {
    const { data } = await api.get<Season[]>(BASE);
    return data;
  },

  getById: async (id: number): Promise<Season> => {
    const { data } = await api.get<Season>(`${BASE}/${id}`);
    return data;
  },

  create: async (season: SeasonFormData): Promise<Season> => {
    const { data } = await api.post<Season>(BASE, season);
    return data;
  },

  update: async (id: number, season: Partial<SeasonFormData>): Promise<Season> => {
    const { data } = await api.put<Season>(`${BASE}/${id}`, season);
    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`${BASE}/${id}`);
  },
};

export default seasonService;
