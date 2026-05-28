// Типы для вакансий
export interface VacancyWithStatus {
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
  postedDate: string;
  userId?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

// Сервис для работы с вакансиями в localStorage
// Note: Unified with vacanciesApi.ts to use 'alumni_vacancies' storage key
const vacancyStorageService = {
  STORAGE_KEY: 'alumni_vacancies',

  // Получить все пользовательские вакансии
  getAllVacancies(): VacancyWithStatus[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  },

  getVacanciesByUser(userId: string): VacancyWithStatus[] {
    try {
      const vacancies = this.getAllVacancies();
      return vacancies.filter(v => v.userId === userId);
    } catch (error) {
      return [];
    }
  },

  getUserVacancies(): VacancyWithStatus[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  },

  // Сохранить вакансию
  saveVacancy(vacancy: VacancyWithStatus): { success: boolean; error?: string } {
    try {
      const vacancies = this.getAllVacancies();
      const existingIndex = vacancies.findIndex(v => v.id === vacancy.id);
      
      if (existingIndex >= 0) {
        vacancies[existingIndex] = vacancy;
      } else {
        vacancies.unshift(vacancy); // Добавляем новые в начало
      }
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(vacancies));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось сохранить вакансию' };
    }
  },
  
// Удалить вакансию (Admin может удалить любую)
  deleteVacancy(vacancyId: string): { success: boolean; error?: string } {
    try {
      const vacancies = this.getUserVacancies();
      const vacancy = vacancies.find(v => v.id === vacancyId);
      if (!vacancy) return { success: false, error: 'Вакансия не найдена' };
      
      // Admin может удалить вакансию любого статуса
      const filtered = vacancies.filter(v => v.id !== vacancyId);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить вакансию' };
    }
  },

  // Обновить вакансию
  updateVacancy(vacancyId: string, updates: Partial<VacancyWithStatus>): { success: boolean; error?: string } {
    try {
      const vacancies = this.getAllVacancies();
      const index = vacancies.findIndex(v => v.id === vacancyId);
      if (index === -1) return { success: false, error: 'Вакансия не найдена' };
      
      if (vacancies[index].status !== 'pending') {
        return { success: false, error: 'Нельзя редактировать обработанную вакансию' };
      }
      
      vacancies[index] = { ...vacancies[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(vacancies));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить вакансию' };
    }
  },
  
  // Обновить статус вакансии (для админа)
  updateVacancyStatus(vacancyId: string, status: 'pending' | 'approved' | 'rejected'): { success: boolean; error?: string } {
    try {
      const vacancies = this.getAllVacancies();
      const index = vacancies.findIndex(v => v.id === vacancyId);
      if (index === -1) return { success: false, error: 'Вакансия не найдена' };
      
      vacancies[index].status = status;
      vacancies[index].reviewedAt = new Date().toISOString();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(vacancies));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить статус вакансии' };
    }
  },
};

export { vacancyStorageService };
