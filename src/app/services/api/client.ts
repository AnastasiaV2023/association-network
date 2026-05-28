/**
 * HTTP-клиент с поддержкой mock и реального API
 * 
 * Обеспечивает унифицированный интерфейс для выполнения запросов
 * независимо от источника данных.
 */

import { getApiMode, setApiMode, getBaseUrl, getDefaultHeaders, setAuthToken, clearAuthToken } from './config';

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
}

/**
 * Основная функция выполнения запросов
 */
export async function apiClient<T = any>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<ApiResponse<T>> {
  const mode = getApiMode();
  
  if (mode === 'mock') {
    return mockAdapter<T>(endpoint, config);
  }
  
  return httpAdapter<T>(endpoint, config);
}

// ==================== HTTP Adapter (реальный API) ====================

async function httpAdapter<T>(endpoint: string, config: RequestConfig): Promise<ApiResponse<T>> {
  const baseUrl = getBaseUrl();
  const headers = { ...getDefaultHeaders(), ...config.headers };
  
  // Добавляем параметры запроса
  let url = `${baseUrl}${endpoint}`;
  if (config.params) {
    const params = new URLSearchParams(config.params).toString();
    url += `?${params}`;
  }
  
  try {
    const response = await fetch(url, {
      method: config.method || 'GET',
      headers,
      body: config.body ? JSON.stringify(config.body) : undefined,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      return {
        success: false,
        error: data.message || 'Ошибка запроса',
        status: response.status,
      };
    }
    
    return {
      success: true,
      data,
      status: response.status,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Ошибка сети',
    };
  }
}

// ==================== Mock Adapter (localStorage) ====================

/**
 * Адаптер для localStorage
 * 
 * Интерпретирует endpoint как ключ localStorage и выполняет
 * соответствующую операцию.
 * 
 * Поддерживаемые endpoints:
 * - GET /users -> localStorage.getItem('users')
 * - POST /users -> localStorage.setItem('users', ...)
 * - и т.д.
 */
async function mockAdapter<T>(endpoint: string, config: RequestConfig): Promise<ApiResponse<T>> {
  // Эмуляция задержки сети (для реалистичности)
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
  
  const [resource, id] = endpoint.replace(/^\//, '').split('/');
  const storageKey = `alumni_${resource}`;
  const method = config.method || 'GET';
  
  try {
    // Получить все записи
    if (method === 'GET' && !id) {
      const data = localStorage.getItem(storageKey);
      return {
        success: true,
        data: data ? JSON.parse(data) : [],
      };
    }
    
    // Получить одну запись
    if (method === 'GET' && id) {
      const data = localStorage.getItem(storageKey);
      const items = data ? JSON.parse(data) : [];
      const item = items.find((i: any) => i.id === id);
      
      if (!item) {
        return { success: false, error: 'Not found', status: 404 };
      }
      
      return { success: true, data: item };
    }
    
    // Создать запись
    if (method === 'POST') {
      const data = localStorage.getItem(storageKey);
      const items: any[] = data ? JSON.parse(data) : [];
      
      const newItem = {
        ...config.body,
        id: config.body.id || `${resource}_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      
      items.push(newItem);
      localStorage.setItem(storageKey, JSON.stringify(items));
      
      return { success: true, data: newItem };
    }
    
    // Обновить запись
    if (method === 'PUT' && id) {
      const data = localStorage.getItem(storageKey);
      const items: any[] = data ? JSON.parse(data) : [];
      const index = items.findIndex((i: any) => i.id === id);
      
      if (index === -1) {
        return { success: false, error: 'Not found', status: 404 };
      }
      
      items[index] = { ...items[index], ...config.body, updatedAt: new Date().toISOString() };
      localStorage.setItem(storageKey, JSON.stringify(items));
      
      return { success: true, data: items[index] };
    }
    
    // Удалить запись
    if (method === 'DELETE' && id) {
      const data = localStorage.getItem(storageKey);
      const items: any[] = data ? JSON.parse(data) : [];
      const filtered = items.filter((i: any) => i.id !== id);
      
      localStorage.setItem(storageKey, JSON.stringify(filtered));
      
      return { success: true };
    }
    
    return { success: false, error: 'Unsupported operation' };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Mock error',
    };
  }
}

// ==================== Convenience Methods ====================

export const api = {
  get: <T = any>(endpoint: string, params?: Record<string, string> | undefined) =>
    apiClient<T>(endpoint, { method: 'GET', params }),
    
  post: <T = any>(endpoint: string, body?: any) =>
    apiClient<T>(endpoint, { method: 'POST', body }),
    
  put: <T = any>(endpoint: string, body?: any) =>
    apiClient<T>(endpoint, { method: 'PUT', body }),
    
  patch: <T = any>(endpoint: string, body?: any) =>
    apiClient<T>(endpoint, { method: 'PATCH', body }),
    
  delete: <T = any>(endpoint: string) =>
    apiClient<T>(endpoint, { method: 'DELETE' }),
    
  // Утилиты
  setAuthToken,
  clearAuthToken,
  getApiMode,
  setApiMode,
};

export default api;
