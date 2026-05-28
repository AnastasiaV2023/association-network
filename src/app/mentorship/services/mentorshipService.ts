// services/mentorshipService.ts
import { authService } from '../../profile/services/auth';
import type { MentorshipApplication } from '../types';

// Реэкспорт для обратной совместимости
export type { MentorshipApplication } from '../types';

const MENTORSHIP_APPLICATIONS_KEY = 'alumni_mentorship_applications';

export const mentorshipService = {
  // Получить все заявки
  getAllApplications(): MentorshipApplication[] {
    try {
      const applicationsJson = localStorage.getItem(MENTORSHIP_APPLICATIONS_KEY);
      if (!applicationsJson) return [];
      const applications = JSON.parse(applicationsJson);
      return applications.map((app: any) => ({
        ...app,
        appliedAt: new Date(app.appliedAt)
      }));
    } catch {
      return [];
    }
  },

  // Получить заявки для конкретного ментора
  getMentorApplications(mentorId: string): MentorshipApplication[] {
    try {
      const applications = this.getAllApplications();
      return applications.filter(app => app.mentorId === mentorId);
    } catch {
      return [];
    }
  },

  // Получить заявки от конкретного ученика
  getMenteeApplications(menteeId: string): MentorshipApplication[] {
    try {
      const applications = this.getAllApplications();
      return applications.filter(app => app.menteeId === menteeId);
    } catch {
      return [];
    }
  },

  // Получить заявку по ID
  getApplicationById(applicationId: string): MentorshipApplication | null {
    try {
      const applications = this.getAllApplications();
      return applications.find(app => app.id === applicationId) || null;
    } catch {
      return null;
    }
  },

  // Подать заявку на менторство
  applyForMentorship(
    mentorId: string,
    mentorName: string,
    mentorAvatar: string,
    mentorCompany: string,
    mentorTitle: string,
    menteeData: {
      goals: string;
      experience: string;
      preferredTime: string;
      sessionType: string;
      duration: string;
      resume?: string;
    }
  ): { success: boolean; error?: string; application?: MentorshipApplication } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      // Check if already applied
      const existingApplications = this.getMentorApplications(mentorId);
      const alreadyApplied = existingApplications.some(app => app.menteeId === currentUser.id);
      
      if (alreadyApplied) {
        return { success: false, error: 'Вы уже подали заявку этому ментору' };
      }

      const application: MentorshipApplication = {
        id: `mentorship_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        mentorId,
        mentorName,
        mentorAvatar,
        mentorCompany,
        mentorTitle,
        menteeId: currentUser.id,
        menteeName: currentUser.name,
        menteeEmail: currentUser.email,
        menteeAvatar: currentUser.avatar || '',
        menteeBio: currentUser.bio || '',
        menteeSkills: currentUser.skills || [],
        menteeExperience: menteeData.experience,
        menteeGoals: menteeData.goals,
        preferredTime: menteeData.preferredTime,
        sessionType: menteeData.sessionType,
        duration: menteeData.duration,
        resume: menteeData.resume,
        appliedAt: new Date(),
        status: 'pending'
      };

      const applications = this.getAllApplications();
      applications.unshift(application); // Добавляем в начало списка
      localStorage.setItem(MENTORSHIP_APPLICATIONS_KEY, JSON.stringify(applications));

      return { success: true, application };
    } catch (error) {
      return { success: false, error: 'Не удалось подать заявку' };
    }
  },

  updateApplication(
    applicationId: string,
    updates: {
      menteeGoals?: string;
      menteeExperience?: string;
      preferredTime?: string;
      sessionType?: string;
      duration?: string;
      resume?: string;
      status?: MentorshipApplication['status'];
      mentorNotes?: string;
    }
  ): { success: boolean; error?: string; application?: MentorshipApplication } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex((app: any) => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }
      
      const application = applications[applicationIndex];
      
      if (application.status !== 'pending' && ('menteeGoals' in updates || 'menteeExperience' in updates || 'preferredTime' in updates || 'sessionType' in updates || 'duration' in updates || 'resume' in updates)) {
        return { success: false, error: 'Нельзя редактировать обработанную заявку' };
      }
      
      applications[applicationIndex] = {
        ...application,
        ...updates
      };

      localStorage.setItem(MENTORSHIP_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true, application: applications[applicationIndex] };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить заявку' };
    }
  },

  deleteApplication(applicationId: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex((app: any) => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      applications.splice(applicationIndex, 1);
      localStorage.setItem(MENTORSHIP_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить заявку' };
    }
  },

  updateApplicationStatus(applicationId: string, status: MentorshipApplication['status']): { success: boolean; error?: string } {
    try {
      return this.updateApplication(applicationId, { status });
    } catch (error) {
      return { success: false, error: 'Не удалось обновить статус' };
    }
  },

  updateMentorNotes(applicationId: string, mentorNotes: string): { success: boolean; error?: string } {
    try {
      return this.updateApplication(applicationId, { mentorNotes });
    } catch (error) {
      return { success: false, error: 'Не удалось обновить заметки' };
    }
  },

  hasUserApplied(mentorId: string, menteeId: string): boolean {
    try {
      const applications = this.getAllApplications().filter((a: any) => a.mentorId === mentorId);
      return applications.some((app: any) => app.menteeId === menteeId);
    } catch {
      return false;
    }
  },

  searchApplications(query: {
    mentorId?: string;
    menteeId?: string;
    status?: MentorshipApplication['status'];
    dateFrom?: Date;
    dateTo?: Date;
  }): MentorshipApplication[] {
    try {
      let applications = this.getAllApplications();
      
      if (query.mentorId) {
        applications = applications.filter((a: any) => a.mentorId === query.mentorId);
      }
      
      if (query.menteeId) {
        applications = applications.filter((a: any) => a.menteeId === query.menteeId);
      }
      
      if (query.status) {
        applications = applications.filter((a: any) => a.status === query.status);
      }
      
      if (query.dateFrom) {
        applications = applications.filter((a: any) => new Date(a.appliedAt) >= query.dateFrom!);
      }
      
      if (query.dateTo) {
        applications = applications.filter((a: any) => new Date(a.appliedAt) <= query.dateTo!);
      }
      
      return applications;
    } catch {
      return [];
    }
  },
};