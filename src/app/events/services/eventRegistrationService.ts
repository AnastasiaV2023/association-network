import { EventRegistration } from '../types';

const STORAGE_KEY = 'alumni_event_registrations';

export const eventRegistrationService = {
  // Получить все регистрации
  getAllRegistrations(): EventRegistration[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  // Получить регистрации пользователя
  getUserRegistrations(userId: string): EventRegistration[] {
    return this.getAllRegistrations().filter(reg => reg.userId === userId);
  },

  // Получить ID событий, на которые зарегистрирован пользователь
  getUserRegisteredEventIds(userId: string): string[] {
    return this.getUserRegistrations(userId).map(reg => reg.eventId);
  },

  // Проверить, зарегистрирован ли пользователь
  isUserRegistered(eventId: string, userId: string): boolean {
    return this.getAllRegistrations().some(
      reg => reg.eventId === eventId && reg.userId === userId
    );
  },

  // Получить количество регистраций на событие
  getEventRegistrationCount(eventId: string): number {
    return this.getAllRegistrations().filter(reg => reg.eventId === eventId).length;
  },

  // Зарегистрировать пользователя
  registerForEvent(eventId: string, userId: string, userName: string, userEmail: string): boolean {
    try {
      const registrations = this.getAllRegistrations();
      
      if (this.isUserRegistered(eventId, userId)) {
        return false;
      }

      const newRegistration: EventRegistration = {
        eventId,
        userId,
        userName,
        userEmail,
        registeredAt: new Date(),
      };

      registrations.push(newRegistration);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(registrations));
      return true;
    } catch {
      return false;
    }
  },

  // Отменить регистрацию
  unregisterFromEvent(eventId: string, userId: string): boolean {
    try {
      const registrations = this.getAllRegistrations();
      const filtered = registrations.filter(
        reg => !(reg.eventId === eventId && reg.userId === userId)
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      return true;
    } catch {
      return false;
    }
  },
};