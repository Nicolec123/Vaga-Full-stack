import axios from 'axios';
import { CalendarItemType, CreateCalendarItemDTO, EventType, CreateEventDTO } from '../types/Event';

/**
 * Axios instance configured for API calls
 * Base URL is proxied to backend via Vite config
 */
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Unified service for calendar items (events and notes)
 * All CRUD operations go through this service
 */
export const calendarItemService = {
  getAll: async (): Promise<CalendarItemType[]> => {
    const response = await api.get<CalendarItemType[]>('/items');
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

