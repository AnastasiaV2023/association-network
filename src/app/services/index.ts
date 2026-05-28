/**
 * Alumni Network - Services Index
 * 
 * Главный экспорт всех сервисов приложения.
 * Рекомендуется использовать модульные API (authApi, alumniApi, postsApi и т.д.)
 * для нового кода вместо единого apiService.
 */

// ==================== Модульные API (Рекомендуется) ====================

// Auth API - Аутентификация и авторизация
export { default as authService, authService as auth } from '../profile/services/auth';
export type { LoginRequest, RegisterRequest, User, AuthResponse } from '../profile/types';

// Alumni API - Профили выпускников
export { alumniService, alumniService as alumni } from '../alumni/services/alumniService';
export type { AlumniProfile, AlumniFiltersType } from '../alumni/types';

// Posts API - Лента новостей
export { default as postsApi, postsApi as posts } from '../post/services/postsApi';
export type { Post } from '../post/services/postsApi';

// Chat API - Чаты и сообщения
export { default as chatApi, chatApi as chat } from '../chat/chatApi';
export type { Chat, Message } from '../chat/chatApi';

// Events API - Мероприятия
export { default as eventsApi, eventsApi as events } from '../events/services/eventsApi';
export type { Event } from '../events/services/eventsApi';

// Vacancies API - Вакансии
export { default as vacanciesApi, vacanciesApi as vacancies } from '../vacancy/services/vacanciesApi';
export type { Vacancy } from '../vacancy/services/vacanciesApi';

// Mentorship API - Менторство
export { mentorReviewService } from '../mentorship/services/mentorReviewService';
export { mentorshipSessionService } from '../mentorship/services/mentorshipSessionService';
// Note: localMentorshipApi and mentorshipApi deprecated - use mentorService and mentorshipService
export { mentorshipService } from '../mentorship/services/mentorshipService';

// ==================== Унифицированный API (для обратной совместимости) ====================
// ApiService.ts удален - используйте модульные API или MockBackend

// Индивидуальные сервисы (для обратной совместимости)
export { mentorService } from '../mentorship/services/mentorService';
export { employerService } from '../vacancy/services/employerService';
export { vacancyApplicationService } from '../vacancy/services/vacancyApplicationService';
export { vacancyInterviewService } from '../vacancy/services/vacancyInterviewService';

// ==================== API-клиент и утилиты ====================

export { api, apiClient } from './api/client';
export { getApiMode, setApiMode, isMockMode } from './api/config';

// Типы
export type { ApiResponse, RequestConfig } from './api/client';