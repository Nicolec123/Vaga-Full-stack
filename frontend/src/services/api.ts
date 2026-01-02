import axios from 'axios';
import { CalendarItemType, CreateCalendarItemDTO, EventType, CreateEventDTO } from '../types/Event';

/**
 * Instância do Axios usada para as chamadas da API.
 * O baseURL aponta para /api e é redirecionado para o backend
 * pelo proxy configurado no Vite.
 */

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Serviço centralizado para lidar com itens do calendário
 * (eventos e notas).
 * 
 * Toda comunicação do frontend com o backend relacionada
 * a esses itens passa por aqui.
 */
export const calendarItemService = {
  /**
   * Busca os itens do calendário.
   * 
   * year e month são opcionais e ajudam a evitar carregar
   * todos os dados de uma vez, melhorando a performance.
   * 
   * Regras de busca:
   * - year + month: busca apenas os itens daquele mês
   * - somente year: busca todos os itens do ano
   * - sem filtros: busca todos os itens
   */
  getAll: async (year?: number, month?: number): Promise<CalendarItemType[]> => {
    const params: any = {};
    if (year !== undefined) params.year = year;
    if (month !== undefined) params.month = month;
    const response = await api.get<CalendarItemType[]>('/items', { params });
    return response.data;
  },

  getById: async (id: string): Promise<CalendarItemType> => {
    const response = await api.get<CalendarItemType>(`/items/${id}`);
    return response.data;
  },

  create: async (data: CreateCalendarItemDTO): Promise<CalendarItemType> => {
    const response = await api.post<CalendarItemType>('/items', data);
    return response.data;
  },

  update: async (id: string, data: Partial<CreateCalendarItemDTO>): Promise<CalendarItemType> => {
    const response = await api.put<CalendarItemType>(`/items/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/items/${id}`);
  },
};

// Kept for compatibility (aliases)
export const eventService = calendarItemService;
export const noteService = calendarItemService;

export default api;

