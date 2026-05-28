/**
 * Инициализация приложения
 * 
 * Настраивает начальное состояние приложения при запуске.
 * Здесь можно переключить режим API.
 * 
 * @example
 * // Для использования реального API раскомментируйте строку ниже:
 * // import { setApiMode } from '../api/config';
 * // setApiMode('real');
 */

import { authService } from './profile/services/auth';

/**
 * Инициализировать приложение
 * 
 * Выполняет необходимые настройки при запуске:
 * - Инициализация администратора
 * - Настройка API (раскомментировать для реального API)
 */
export function initializeApp(): void {
  // Инициализация администратора (для демо)
  authService.initializeAdmin();
  
  // === Переключение на реальный API (раскомментировать для продакшена) ===
  // import { setApiMode, setBaseUrl } from './services/api/config';
  // setApiMode('real');
  // setBaseUrl('https://api.your-domain.com');
}

export default initializeApp;
