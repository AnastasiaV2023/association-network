/**
 * EventService - пример использования API-клиента
 * 
 * Этот сервис демонстрирует, как использовать унифицированный API-клиент
 * для работы с данными. Клиент автоматически выбирает адаптер (mock/real)
 * на основе конфигурации.
 * 
 * Для переключения на реальный API:
 * ```typescript
 * import { setApiMode } from '../api/config';
 * setApiMode('real');
 * ```
 */

import { api, ApiResponse } from '../../services/api/client';
import { Event as AlumniEvent } from './eventsApi';

/**
 * Интерфейс сервиса мероприятий
 * 
 * Определяет контракт, который должен реализовать любой адаптер
 */
export interface IEventService {
  getAll(): Promise<ApiResponse<AlumniEvent[]>>;
  getById(id: string): Promise<ApiResponse<AlumniEvent>>;
  create(event: Omit<AlumniEvent, 'id'>): Promise<ApiResponse<AlumniEvent>>;
  update(id: string, event: Partial<AlumniEvent>): Promise<ApiResponse<AlumniEvent>>;
  delete(id: string): Promise<ApiResponse>;
  
  register(eventId: string, userId: string): Promise<ApiResponse>;
  unregister(eventId: string, userId: string): Promise<ApiResponse>;
  getRegistrations(eventId: string): Promise<ApiResponse<any[]>>;
}

/**
 * Реализация EventService через API-клиент
 * 
 * Все операции проходят через единый интерфейс,
 * что позволяет легко подменить источник данных.
 */
export const eventService: IEventService = {
  /**
   * Получить все мероприятия
   */
  async getAll(): Promise<ApiResponse<AlumniEvent[]>> {
    return api.get<AlumniEvent[]>('/events');
  },

  /**
   * Получить мероприятие по ID
   */
  async getById(id: string): Promise<ApiResponse<AlumniEvent>> {
    return api.get<AlumniEvent>(`/events/${id}`);
  },

  /**
   * Создать мероприятие
   */
  async create(eventData: Omit<AlumniEvent, 'id'>): Promise<ApiResponse<AlumniEvent>> {
    return api.post<AlumniEvent>('/events', eventData);
  },

  /**
   * Обновить мероприятие
   */
  async update(id: string, eventData: Partial<AlumniEvent>): Promise<ApiResponse<AlumniEvent>> {
    return api.put<AlumniEvent>(`/events/${id}`, eventData);
  },

  /**
   * Удалить мероприятие
   */
  async delete(id: string): Promise<ApiResponse> {
    return api.delete(`/events/${id}`);
  },

  /**
   * Зарегистрироваться на мероприятие
   */
  async register(eventId: string, userId: string): Promise<ApiResponse> {
    return api.post(`/events/${eventId}/registrations`, { userId });
  },

  /**
   * Отменить регистрацию
   */
  async unregister(eventId: string, userId: string): Promise<ApiResponse> {
    return api.delete(`/events/${eventId}/registrations/${userId}`);
  },

  /**
   * Получить список регистраций на мероприятие
   */
  async getRegistrations(eventId: string): Promise<ApiResponse<any[]>> {
    return api.get(`/events/${eventId}/registrations`);
  },
};

export default eventService;
