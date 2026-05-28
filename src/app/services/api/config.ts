/**
 * Конфигурация API
 * 
 * Переключение между источниками данных:
 * - 'mock': localStorage (текущая демо-версия)
 * - 'real': реальный API сервер
 * 
 * Настройка через переменные окружения (.env):
 * - VITE_API_MODE=mock|real
 * - VITE_API_BASE_URL=http://localhost:3001/api
 * 
 * @example
 * // Для переключения на реальный API:
 * import { setApiMode } from './config';
 * setApiMode('real');
 */

export type ApiMode = 'mock' | 'real';

interface ApiConfig {
  mode: ApiMode;
  baseUrl: string;
  wsUrl: string;
  headers: Record<string, string>;
}

// Чтение из переменных окружения с значениями по умолчанию
const getEnv = (key: string, defaultValue: string): string => {
  return import.meta.env[key] || defaultValue;
};

// Текущая конфигурация
const config: ApiConfig = {
  mode: (getEnv('VITE_API_MODE', 'mock') as ApiMode) || 'mock',
  baseUrl: getEnv('VITE_API_BASE_URL', '/api'),
  wsUrl: getEnv('VITE_WS_URL', 'ws://localhost:3001/ws'),
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * Получить текущий режим API
 */
export function getApiMode(): ApiMode {
  return config.mode;
}

/**
 * Установить режим API (динамически)
 */
export function setApiMode(mode: ApiMode): void {
  config.mode = mode;
}

/**
 * Получить базовый URL API
 */
export function getBaseUrl(): string {
  return config.baseUrl;
}

/**
 * Установить базовый URL API
 */
export function setBaseUrl(url: string): void {
  config.baseUrl = url;
}

/**
 * Получить WebSocket URL
 */
export function getWsUrl(): string {
  return config.wsUrl;
}

/**
 * Установить WebSocket URL
 */
export function setWsUrl(url: string): void {
  config.wsUrl = url;
}

/**
 * Получить заголовки по умолчанию
 */
export function getDefaultHeaders(): Record<string, string> {
  return { ...config.headers };
}

/**
 * Добавить заголовок авторизации
 */
export function setAuthToken(token: string): void {
  config.headers['Authorization'] = `Bearer ${token}`;
}

/**
 * Удалить заголовок авторизации
 */
export function clearAuthToken(): void {
  delete config.headers['Authorization'];
}

/**
 * Проверить, используется ли mock-режим
 */
export function isMockMode(): boolean {
  return config.mode === 'mock';
}

export default config;
