import { VacancyApplication } from '../types';
import { authService } from '../../profile/services/auth';

const VACANCY_APPLICATIONS_KEY = 'alumni_vacancy_applications';

export const vacancyApplicationService = {
  // Получить все заявки
  getAllApplications(): VacancyApplication[] {
    try {
      const applicationsJson = localStorage.getItem(VACANCY_APPLICATIONS_KEY);
      if (!applicationsJson) return [];
      
      const applications = JSON.parse(applicationsJson);
      return applications.map((app: any) => ({
        ...app,
        appliedAt: new Date(app.appliedAt)
      }));
    } catch (error) {
      return [];
    }
  },

  // Получить заявки для конкретной вакансии
  getApplicationsByVacancy(vacancyId: string): VacancyApplication[] {
    const applications = this.getAllApplications();
    return applications.filter(app => app.vacancyId === vacancyId);
  },

  // Получить заявки для всех вакансий работодателя
  getApplicationsByEmployer(employerId: string): VacancyApplication[] {
    try {
      const storageKey = 'alumni_vacancies';
      const stored = localStorage.getItem(storageKey);
      if (!stored) return [];

      const vacancies = JSON.parse(stored);
      const employerVacancyIds = vacancies
        .filter((v: any) => v.employerId === employerId)
        .map((v: any) => v.id);

      if (employerVacancyIds.length === 0) return [];

      const allApplications = this.getAllApplications();
      return allApplications.filter(app => employerVacancyIds.includes(app.vacancyId));
    } catch (error) {
      return [];
    }
  },

  // Получить заявки конкретного соискателя
  getApplicationsByApplicant(applicantId: string): VacancyApplication[] {
    const applications = this.getAllApplications();
    return applications.filter(app => app.applicantId === applicantId);
  },

  // Подать заявку на вакансию
  applyToVacancy(applicationData: Omit<VacancyApplication, 'id' | 'appliedAt' | 'status'>): { success: boolean; error?: string; application?: VacancyApplication } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      // Проверяем, не откликался ли уже пользователь
      const existingApplications = this.getApplicationsByApplicant(currentUser.id);
      const alreadyApplied = existingApplications.some(app => app.vacancyId === applicationData.vacancyId);
      
      if (alreadyApplied) {
        return { success: false, error: 'Вы уже откликнулись на эту вакансию' };
      }

      const newApplication: VacancyApplication = {
        ...applicationData,
        id: `application_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        appliedAt: new Date(),
        status: 'pending'
      };

      // Save application - добавляем в начало списка
      const applications = this.getAllApplications();
      applications.unshift(newApplication);
      localStorage.setItem(VACANCY_APPLICATIONS_KEY, JSON.stringify(applications));

      return { success: true, application: newApplication };
    } catch (error) {
      return { success: false, error: 'Не удалось подать заявку' };
    }
  },

  getApplicationStatus(applicationId: string, status: VacancyApplication['status'], notes?: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex(app => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      applications[applicationIndex] = {
        ...applications[applicationIndex],
        status,
        statusNotes: notes,
        reviewedAt: new Date()
      };

      localStorage.setItem(VACANCY_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить статус заявки' };
    }
  },

  updateApplication(applicationId: string, updates: Partial<Omit<VacancyApplication, 'id' | 'appliedAt' | 'status'>>): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex(app => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      applications[applicationIndex] = {
        ...applications[applicationIndex],
        ...updates
      };

      localStorage.setItem(VACANCY_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить заявку' };
    }
  },

  updateApplicationStatus(applicationId: string, status: VacancyApplication['status'], notes?: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex(app => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      applications[applicationIndex] = {
        ...applications[applicationIndex],
        status,
        statusNotes: notes || applications[applicationIndex].statusNotes,
        reviewedAt: new Date()
      };

      localStorage.setItem(VACANCY_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить статус заявки' };
    }
  },

  deleteApplication(applicationId: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const filteredApplications = applications.filter(app => app.id !== applicationId);
      
      if (filteredApplications.length === applications.length) {
        return { success: false, error: 'Заявка не найдена' };
      }

      localStorage.setItem(VACANCY_APPLICATIONS_KEY, JSON.stringify(filteredApplications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить заявку' };
    }
  },

  // Check if user has applied to vacancy
  hasUserApplied(vacancyId: string, userId: string): boolean {
    const userApplications = this.getApplicationsByApplicant(userId);
    return userApplications.some(app => app.vacancyId === vacancyId);
  }
}
