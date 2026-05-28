import { AlumniEvent } from '../types';
import { mockEvents } from '../data/mockEvents';
import { eventRegistrationService } from './eventRegistrationService';

const STORAGE_KEY = 'alumni_user_events';

export const userEventsService = {
  // Получить все пользовательские мероприятия из localStorage
  getUserEvents(): AlumniEvent[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const events = JSON.parse(data);
      return events.map((e: any) => ({
        ...e,
        date: new Date(e.date),
        endDate: e.endDate ? new Date(e.endDate) : undefined,
        createdAt: e.createdAt ? new Date(e.createdAt) : undefined,
      }));
    } catch {
      return [];
    }
  },

  // Получить мероприятия конкретного пользователя
  getEventsByUser(userId: string): AlumniEvent[] {
    return this.getUserEvents().filter(e => e.organizerId === userId);
  },

  // Получить все мероприятия (mock + пользовательские)
  getAllEvents(): AlumniEvent[] {
    const userEvents = this.getUserEvents();
    
    // Обновляем registeredCount для mock событий
    const updatedMockEvents = mockEvents.map(event => ({
      ...event,
      registeredCount: eventRegistrationService.getEventRegistrationCount(event.id),
    }));
    
    // Новые пользовательские мероприятия идут первыми
    return [...userEvents, ...updatedMockEvents];
  },

  // Создать мероприятие
  createEvent(
    eventData: Omit<AlumniEvent, 'id' | 'registeredCount' | 'isUserCreated' | 'createdAt'>
  ): AlumniEvent {
    const newEvent: AlumniEvent = {
      ...eventData,
      id: `user_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      registeredCount: 0,
      isUserCreated: true,
      createdAt: new Date(),
    };

    const events = this.getUserEvents();
    events.unshift(newEvent);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));

    return newEvent;
  },

  // Обновить мероприятие
  updateEvent(eventId: string, updates: Partial<AlumniEvent>): { success: boolean; error?: string } {
    try {
      const events = this.getUserEvents();
      const index = events.findIndex(e => e.id === eventId);
      
      if (index === -1) {
        return { success: false, error: 'Мероприятие не найдено' };
      }

      events[index] = { ...events[index], ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить мероприятие' };
    }
  },

  // Удалить мероприятие
  deleteEvent(eventId: string): { success: boolean; error?: string } {
    try {
      const events = this.getUserEvents();
      const filtered = events.filter(e => e.id !== eventId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить мероприятие' };
    }
  },
};