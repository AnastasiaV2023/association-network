/**
 * API модуль
 * 
 * Унифицированный слой для работы с данными с поддержкой
 * переключения между mock (localStorage) и реальным API.
 * 
 * @example
 * ```typescript
 * // Импорт и использование
 * import { api, setApiMode, getApiMode } from './api';
 * 
 * // Переключение на реальный API
 * setApiMode('real');
 * 
 * // Получение данных (работает одинаково для обоих режимов)
 * const { data, success } = await api.get('/events');
 * ```
 * 
 * @example
 * ```typescript
 * // Использование типизированного сервиса
 * import { eventService } from './api/eventService';
 * 
 * const { data: events } = await eventService.getAll();
 * ```
 */

export { api, apiClient, type ApiResponse, type RequestConfig } from './client';
export { 
  getApiMode, 
  setApiMode, 
  getBaseUrl, 
  setBaseUrl,
  setAuthToken,
  clearAuthToken,
  isMockMode,
  type ApiMode 
} from './config';

// Типизированные сервисы
export { eventService, type IEventService } from '../../events/services/eventService';

export default null;
