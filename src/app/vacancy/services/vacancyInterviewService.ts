// services/vacancyInterviewService.ts
import { authService } from '../../profile/services/auth';

export interface VacancyInterview {
  id: string;
  applicationId: string;
  vacancyId: string;
  vacancyTitle: string;
  employerId: string;
  employerName: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantAvatar: string;
  title: string;
  description: string;
  scheduledAt: Date;
  duration: number; // в минутах
  type: 'video' | 'offline' | 'chat';
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  meetingLink?: string;
  location?: string;
  notes?: string;
  feedback?: string;
  rating?: number;
  createdAt: Date;
  updatedAt: Date;
}

const INTERVIEWS_KEY = 'alumni_vacancy_interviews';

export const vacancyInterviewService = {
  // Get all interviews
  getAllInterviews(): VacancyInterview[] {
    try {
      const interviewsJson = localStorage.getItem(INTERVIEWS_KEY);
      if (!interviewsJson) return [];
      const interviews = JSON.parse(interviewsJson);
      return interviews.map((i: any) => ({
        ...i,
        scheduledAt: new Date(i.scheduledAt),
        createdAt: new Date(i.createdAt),
        updatedAt: new Date(i.updatedAt)
      }));
    } catch {
      return [];
    }
  },

  // Get interviews for an employer
  getEmployerInterviews(employerId: string): VacancyInterview[] {
    try {
      const interviews = this.getAllInterviews();
      return interviews.filter(i => i.employerId === employerId);
    } catch {
      return [];
    }
  },

  // Get interviews for an applicant
  getApplicantInterviews(applicantId: string): VacancyInterview[] {
    try {
      const interviews = this.getAllInterviews();
      return interviews.filter(i => i.applicantId === applicantId);
    } catch {
      return [];
    }
  },

  // Get upcoming interviews for user
  getUpcomingInterviews(userId: string, role: 'employer' | 'applicant'): VacancyInterview[] {
    const interviews = role === 'employer' 
      ? this.getEmployerInterviews(userId)
      : this.getApplicantInterviews(userId);
    
    const now = new Date();
    return interviews
      .filter(i => i.status === 'scheduled' && new Date(i.scheduledAt) > now)
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  },

  // Get past interviews for user
  getPastInterviews(userId: string, role: 'employer' | 'applicant'): VacancyInterview[] {
    const interviews = role === 'employer' 
      ? this.getEmployerInterviews(userId)
      : this.getApplicantInterviews(userId);
    
    const now = new Date();
    return interviews
      .filter(i => i.status === 'completed' || new Date(i.scheduledAt) < now)
      .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());
  },

  // Schedule a new interview
  scheduleInterview(interviewData: {
    applicationId: string;
    vacancyId: string;
    vacancyTitle: string;
    employerId: string;
    employerName: string;
    applicantId: string;
    applicantName: string;
    applicantEmail: string;
    applicantAvatar: string;
    title: string;
    description: string;
    scheduledAt: Date;
    duration: number;
    type: 'video' | 'offline' | 'chat';
    meetingLink?: string;
    location?: string;
  }): { success: boolean; error?: string; interview?: VacancyInterview } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      const newInterview: VacancyInterview = {
        id: `interview_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        ...interviewData,
        status: 'scheduled',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const interviews = this.getAllInterviews();
      interviews.push(newInterview);
      localStorage.setItem(INTERVIEWS_KEY, JSON.stringify(interviews));

      return { success: true, interview: newInterview };
    } catch (error) {
      return { success: false, error: 'Не удалось запланировать собеседование' };
    }
  },

  updateInterview(
    interviewId: string,
    updates: Partial<VacancyInterview>
  ): { success: boolean; error?: string; interview?: VacancyInterview } {
    try {
      const interviews = this.getAllInterviews();
      const interviewIndex = interviews.findIndex((i: any) => i.id === interviewId);
      
      if (interviewIndex === -1) {
        return { success: false, error: 'Собеседование не найдено' };
      }

      interviews[interviewIndex] = {
        ...interviews[interviewIndex],
        ...updates,
        updatedAt: new Date()
      };

      localStorage.setItem(INTERVIEWS_KEY, JSON.stringify(interviews));
      return { success: true, interview: interviews[interviewIndex] };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить собеседование' };
    }
  },

  cancelInterview(interviewId: string, reason?: string): { success: boolean; error?: string } {
    try {
      const interviews = this.getAllInterviews();
      const interviewIndex = interviews.findIndex((i: any) => i.id === interviewId);
      
      if (interviewIndex === -1) {
        return { success: false, error: 'Собеседование не найдено' };
      }

      interviews[interviewIndex] = {
        ...interviews[interviewIndex],
        status: 'cancelled',
        notes: reason,
        updatedAt: new Date()
      };

      localStorage.setItem(INTERVIEWS_KEY, JSON.stringify(interviews));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отменить собеседование' };
    }
  },

  completeInterview(
    interviewId: string,
    feedback?: string,
    rating?: number
  ): { success: boolean; error?: string } {
    try {
      const interviews = this.getAllInterviews();
      const interviewIndex = interviews.findIndex((i: any) => i.id === interviewId);
      
      if (interviewIndex === -1) {
        return { success: false, error: 'Собеседование не найдено' };
      }

      interviews[interviewIndex] = {
        ...interviews[interviewIndex],
        status: 'completed',
        feedback,
        rating,
        updatedAt: new Date()
      };

      localStorage.setItem(INTERVIEWS_KEY, JSON.stringify(interviews));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось завершить собеседование' };
    }
  },

  rescheduleInterview(
    interviewId: string,
    newDate: Date,
    newDuration?: number
  ): { success: boolean; error?: string } {
    try {
      const interviews = this.getAllInterviews();
      const interviewIndex = interviews.findIndex((i: any) => i.id === interviewId);
      
      if (interviewIndex === -1) {
        return { success: false, error: 'Собеседование не найдено' };
      }

      interviews[interviewIndex] = {
        ...interviews[interviewIndex],
        scheduledAt: newDate,
        duration: newDuration || interviews[interviewIndex].duration,
        status: 'rescheduled',
        updatedAt: new Date()
      };

      localStorage.setItem(INTERVIEWS_KEY, JSON.stringify(interviews));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось перенести собеседование' };
    }
  },

  // Get interview by ID
  getInterviewById(interviewId: string): VacancyInterview | null {
    try {
      const interviews = this.getAllInterviews();
      return interviews.find(i => i.id === interviewId) || null;
    } catch {
      return null;
    }
  },
};
