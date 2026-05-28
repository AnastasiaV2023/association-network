/**
 *
 * Централизованные типы для использования во всём приложении
 */

// ==================== AUTH TYPES ====================

export type UserRole = 'Admin' | 'Alumni' | 'Mentor' | 'Employer' | 'User';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  roles?: UserRole[];
  avatar?: string;
  graduationYear?: number;
  major?: string;
  bio?: string;
  title?: string;
  company?: string;
  location?: string;
  skills?: string[];
  interests?: string[];
  isMentor?: boolean;
  schoolHelpStatus?: 'ready' | 'not_available';
  classLetter?: 'А' | 'Б' | 'В' | 'Г' | 'Д' | 'Е' | 'Ё' | 'Ж' | 'З' | 'И' | 'Й' | 'К' | 'Л' | 'М' | 'Н' | 'О' | 'П' | 'Р' | 'С' | 'Т' | 'У' | 'Ф' | 'Х' | 'Ц' | 'Ч' | 'Ш' | 'Щ' | 'Ъ' | 'Ы' | 'Ь' | 'Э' | 'Ю' | 'Я';
  createdAt?: Date | string;
  isActive?: boolean;
}

export interface UserWithRole {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  graduationYear?: number;
  major?: string;
  classLetter?: string;
  schoolHelpStatus?: 'ready' | 'not_available';
}

export interface AuthResponse {
  user: User;
  token?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

// ==================== API TYPES ====================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: any;
  headers?: Record<string, string>;
  params?: Record<string, string>;
  requireAuth?: boolean;
}
