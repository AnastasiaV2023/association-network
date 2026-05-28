// Сервис выпускников - адаптер для обратной совместимости
// Этот сервис использует те же ключи хранилища, что и MockBackend, для бесшовной интеграции

import { AlumniProfile, AlumniFiltersType } from '../types';
import { alumni as mockAlumniData } from '../data/mockAlumni';
import { authService } from '../../profile/services/auth';

// Ключ хранилища, совместимый с MockBackend
const DELAY_MS = 300;

// Вспомогательная функция для имитации задержки
const delay = (ms: number = DELAY_MS) => new Promise(resolve => setTimeout(resolve, ms));

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Получение всех пользователей из authService
const getRegisteredUsers = (): AlumniProfile[] => {
  try {
    const registeredUsers = authService.getRegisteredUsersAsAlumni();
    return registeredUsers.map((user: any) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar || '',
      title: user.title || 'Выпускник',
      company: user.company || 'Не указано',
      location: user.location || 'Не указано',
      graduationYear: user.graduationYear || new Date().getFullYear(),
      major: user.major || 'Не указано',
      classLetter: (user.classLetter as any) || 'А',
      bio: user.bio || 'Выпускник ассоциации',
      skills: user.skills || [],
      interests: user.interests || [],
      isMentor: user.isMentor || false,
      schoolHelpStatus: user.schoolHelpStatus || 'ready',
    }));
  } catch {
    return [];
  }
};

// Сборка всех выпускников (mock + зарегистрированные)
const getAllAlumniInternal = (): AlumniProfile[] => {
  const mockAlumni = mockAlumniData.map(alum => ({
    ...alum,
    schoolHelpStatus: alum.schoolHelpStatus || 'ready',
  }));
  const registered = getRegisteredUsers();
  
  // Удаляем дубликаты по id
  const existingIds = new Set(mockAlumni.map(a => a.id));
  const uniqueRegistered = registered.filter(r => !existingIds.has(r.id));
  
  return [...mockAlumni, ...uniqueRegistered];
};

// Основной сервис
export const alumniService = {
  // Получить всех выпускников
  async getAll(): Promise<ApiResponse<AlumniProfile[]>> {
    await delay();
    try {
      const data = getAllAlumniInternal();
      return { success: true, data };
    } catch (error) {
      return { success: false, error: 'Ошибка загрузки' };
    }
  },

  // Получить выпускника по ID
  async getById(id: string): Promise<ApiResponse<AlumniProfile>> {
    await delay();
    try {
      const alumni = getAllAlumniInternal();
      const profile = alumni.find(a => a.id === id);
      if (!profile) {
        return { success: false, error: 'Не найдено' };
      }
      return { success: true, data: profile };
    } catch (error) {
      return { success: false, error: 'Ошибка загрузки' };
    }
  },

  // Поиск по тексту
  async search(query: string): Promise<ApiResponse<AlumniProfile[]>> {
    await delay();
    try {
      const alumni = getAllAlumniInternal();
      const q = query.toLowerCase();
      const filtered = alumni.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.company.toLowerCase().includes(q) ||
        a.skills.some(s => s.toLowerCase().includes(q))
      );
      return { success: true, data: filtered };
    } catch (error) {
      return { success: false, error: 'Ошибка поиска' };
    }
  },

  // Фильтрация с сервера (для реального API)
  async getFiltered(filters: AlumniFiltersType): Promise<ApiResponse<AlumniProfile[]>> {
    await delay();
    try {
      let result = getAllAlumniInternal();
      
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(a =>
          a.name.toLowerCase().includes(q) ||
          a.title.toLowerCase().includes(q) ||
          a.company.toLowerCase().includes(q) ||
          a.skills.some(s => s.toLowerCase().includes(q))
        );
      }
      
      if (filters.graduationYears?.length) {
        result = result.filter(a => filters.graduationYears!.includes(a.graduationYear));
      }
      
      if (filters.companies?.length) {
        result = result.filter(a => filters.companies!.includes(a.company));
      }
      
      if (filters.locations?.length) {
        result = result.filter(a => filters.locations!.includes(a.location));
      }
      
      if (filters.classLetters?.length) {
        result = result.filter(a => filters.classLetters!.includes(a.classLetter));
      }
      
      if (filters.isMentor !== null && filters.isMentor !== undefined) {
        result = result.filter(a => a.isMentor === filters.isMentor);
      }
      
      if (filters.schoolHelpStatus?.length) {
        result = result.filter(a => filters.schoolHelpStatus!.includes(a.schoolHelpStatus!));
      }
      
      return { success: true, data: result };
    } catch (error) {
      return { success: false, error: 'Ошибка фильтрации' };
    }
  },
};