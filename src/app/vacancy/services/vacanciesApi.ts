/**
 * Vacancies API - Модуль для работы с вакансиями
 */

import { api, ApiResponse } from '../../services/api/client';
import { isMockMode } from '../../services/api/config';

export interface Vacancy {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  type: string;
  salary?: string;
  description: string;
  requirements: string[];
  postedBy: string;
  createdAt: string;
}

// Вспомогательные функции
const generateId = () => Math.random().toString(36).substring(2, 11);

// Мок API
const mockVacanciesApi = {
  getAll: async (): Promise<ApiResponse<Vacancy[]>> => {
    const vacancies = JSON.parse(localStorage.getItem('alumni_vacancies') || '[]');
    return { success: true, data: vacancies };
  },

  getById: async (id: string): Promise<ApiResponse<Vacancy>> => {
    const vacancies = JSON.parse(localStorage.getItem('alumni_vacancies') || '[]');
    const vacancy = vacancies.find((v: Vacancy) => v.id === id);
    if (!vacancy) return { success: false, error: 'Вакансия не найдена', status: 404 };
    return { success: true, data: vacancy };
  },

  create: async (vacancyData: Partial<Vacancy>): Promise<ApiResponse<Vacancy>> => {
    const currentUser = JSON.parse(localStorage.getItem('alumni_current_user') || 'null');
    const vacancies = JSON.parse(localStorage.getItem('alumni_vacancies') || '[]');
    
    const newVacancy: Vacancy = {
      id: generateId(),
      title: vacancyData.title || '',
      company: vacancyData.company || '',
      location: vacancyData.location || '',
      type: vacancyData.type || 'Полная занятость',
      description: vacancyData.description || '',
      requirements: vacancyData.requirements || [],
      postedBy: currentUser?.id || '',
      createdAt: new Date().toISOString(),
      ...vacancyData,
    };
    
    vacancies.push(newVacancy);
    localStorage.setItem('alumni_vacancies', JSON.stringify(vacancies));
    return { success: true, data: newVacancy };
  },

  apply: async (_vacancyId: string, _coverLetter: string): Promise<ApiResponse<void>> => {
    // В mock-режиме просто возвращаем успех
    return { success: true };
  },

  getApplications: async (): Promise<ApiResponse<any[]>> => {
    return { success: true, data: [] };
  },
};

// Main API
export const vacanciesApi = {
  getAll: async (params?: Record<string, string>): Promise<ApiResponse<Vacancy[]>> => {
    if (isMockMode()) {
      return mockVacanciesApi.getAll();
    }
    return api.get<Vacancy[]>('/vacancies', params || undefined);
  },

  getById: async (id: string): Promise<ApiResponse<Vacancy>> => {
    if (isMockMode()) {
      return mockVacanciesApi.getById(id);
    }
    return api.get<Vacancy>(`/vacancies/${id}`, undefined);
  },

  create: async (vacancy: Partial<Vacancy>): Promise<ApiResponse<Vacancy>> => {
    if (isMockMode()) {
      return mockVacanciesApi.create(vacancy);
    }
    return api.post<Vacancy>('/vacancies', vacancy);
  },

  apply: async (vacancyId: string, coverLetter: string): Promise<ApiResponse<void>> => {
    if (isMockMode()) {
      return mockVacanciesApi.apply(vacancyId, coverLetter);
    }
    return api.post<void>(`/vacancies/${vacancyId}/apply`, { coverLetter });
  },

  getApplications: async (): Promise<ApiResponse<any[]>> => {
    if (isMockMode()) {
      return mockVacanciesApi.getApplications();
    }
    return api.get('/vacancies/applications', undefined);
  },
};

export default vacanciesApi;
