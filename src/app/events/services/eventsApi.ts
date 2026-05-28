/**
 * Events API - Модуль для работы с мероприятиями
 * 
 * Этот модуль совместим с MockBackend и использует те же ключи хранилища.
 * Ключ хранилища: 'alumni_events'
 * Примечание: MockBackend.events имеет другой интерфейс, используем локальный мок для совместимости.
 */

import { api, ApiResponse } from '../../services/api/client';
import { isMockMode } from '../../services/api/config';
import { EventType } from '../types';

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  endDate?: string;
  time: string;
  location: string;
  type: EventType;
  organizer: string;
  maxAttendees?: number;
  isVirtual: boolean;
  meetingLink?: string;
  tags: string[];
  attendees: string[];
}


// Вспомогательные функции
const generateId = () => Math.random().toString(36).substring(2, 11);

// Мок API - сохраняем локальную реализацию для совместимости интерфейса
const mockEventsApi = {
  getAll: async (): Promise<ApiResponse<Event[]>> => {
    const events = JSON.parse(localStorage.getItem('alumni_events') || '[]');
    return { success: true, data: events };
  },

  getById: async (id: string): Promise<ApiResponse<Event>> => {
    const events = JSON.parse(localStorage.getItem('alumni_events') || '[]');
    const event = events.find((e: Event) => e.id === id);
    if (!event) return { success: false, error: 'Мероприятие не найдено', status: 404 };
    return { success: true, data: event };
  },

  create: async (eventData: Partial<Event>): Promise<ApiResponse<Event>> => {
    const events = JSON.parse(localStorage.getItem('alumni_events') || '[]');
    const newEvent: Event = {
      id: generateId(),
      title: eventData.title || '',
      description: eventData.description || '',
      date: eventData.date || new Date().toISOString(),
      time: eventData.time || '',
      location: eventData.location || '',
      type: eventData.type || 'Социальное',
      organizer: eventData.organizer || '',
      isVirtual: eventData.isVirtual || false,
      tags: eventData.tags || [],
      attendees: [],
      ...eventData,
    };
    events.push(newEvent);
    localStorage.setItem('alumni_events', JSON.stringify(events));
    return { success: true, data: newEvent };
  },

  register: async (eventId: string): Promise<ApiResponse<void>> => {
    const currentUser = JSON.parse(localStorage.getItem('alumni_current_user') || 'null');
    if (!currentUser) return { success: false, error: 'Не авторизован' };
    
    const events = JSON.parse(localStorage.getItem('alumni_events') || '[]');
    const event = events.find((e: Event) => e.id === eventId);
    if (event && !event.attendees.includes(currentUser.id)) {
      event.attendees.push(currentUser.id);
      localStorage.setItem('alumni_events', JSON.stringify(events));
    }
    return { success: true };
  },

  unregister: async (eventId: string): Promise<ApiResponse<void>> => {
    const currentUser = JSON.parse(localStorage.getItem('alumni_current_user') || 'null');
    if (!currentUser) return { success: false, error: 'Не авторизован' };
    
    const events = JSON.parse(localStorage.getItem('alumni_events') || '[]');
    const event = events.find((e: Event) => e.id === eventId);
    if (event) {
      event.attendees = event.attendees.filter((id: string) => id !== currentUser.id);
      localStorage.setItem('alumni_events', JSON.stringify(events));
    }
    return { success: true };
  },
};

// Main API
export const eventsApi = {
  getAll: async (params?: Record<string, string>): Promise<ApiResponse<Event[]>> => {
    if (isMockMode()) {
      return mockEventsApi.getAll();
    }
    return api.get<Event[]>('/events', params || undefined);
  },

  getById: async (id: string): Promise<ApiResponse<Event>> => {
    if (isMockMode()) {
      return mockEventsApi.getById(id);
    }
    return api.get<Event>(`/events/${id}`, undefined);
  },

  create: async (event: Partial<Event>): Promise<ApiResponse<Event>> => {
    if (isMockMode()) {
      return mockEventsApi.create(event);
    }
    return api.post<Event>('/events', event);
  },

  register: async (eventId: string): Promise<ApiResponse<void>> => {
    if (isMockMode()) {
      return mockEventsApi.register(eventId);
    }
    return api.post<void>(`/events/${eventId}/register`);
  },

  unregister: async (eventId: string): Promise<ApiResponse<void>> => {
    if (isMockMode()) {
      return mockEventsApi.unregister(eventId);
    }
    return api.delete<void>(`/events/${eventId}/register`);
  },
};

export default eventsApi;
