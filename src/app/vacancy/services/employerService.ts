// services/employerService.ts - Сервис заявок работодателей
import { authService } from '../../profile/services/auth';

export interface EmployerApplication {
  id: string;
  employerId: string;
  employerName: string;
  employerEmail: string;
  employerAvatar: string;
  companyName: string;
  companyDescription: string;
  location?: string;
  type?: string;
  salary?: string;
  logo?: string;
  expertise: string[];
  contactEmail?: string;
  contactPhone?: string;
  appliedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  approvedAt?: Date;
}

const EMPLOYER_APPLICATIONS_KEY = 'alumni_employer_applications';

export const employerService = {
  // Получить все заявки
  getAllApplications(): EmployerApplication[] {
    try {
      const applicationsJson = localStorage.getItem(EMPLOYER_APPLICATIONS_KEY);
      if (!applicationsJson) return [];
      const applications = JSON.parse(applicationsJson);
      return applications.map((app: any) => ({
        ...app,
        appliedAt: new Date(app.appliedAt),
        approvedAt: app.approvedAt ? new Date(app.approvedAt) : undefined
      }));
    } catch {
      return [];
    }
  },

  // Получить заявки конкретного работодателя
  getEmployerApplications(employerId: string): EmployerApplication[] {
    try {
      const applications = this.getAllApplications();
      return applications.filter(app => app.employerId === employerId);
    } catch {
      return [];
    }
  },

  // Получить одобренных работодателей
  getApprovedEmployers(): EmployerApplication[] {
    try {
      const applications = this.getAllApplications();
      return applications.filter(app => app.status === 'approved');
    } catch {
      return [];
    }
  },

  // Получить заявку по ID
  getApplicationById(applicationId: string): EmployerApplication | null {
    try {
      const applications = this.getAllApplications();
      return applications.find(app => app.id === applicationId) || null;
    } catch {
      return null;
    }
  },

  // Подать заявку на становление работодателем
  applyAsEmployer(
    employerData: Omit<EmployerApplication, 'id' | 'employerId' | 'employerName' | 'employerEmail' | 'employerAvatar' | 'appliedAt' | 'status' | 'approvedAt' | 'rejectionReason'>
  ): { success: boolean; error?: string; application?: EmployerApplication } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      // Проверяем, есть ли уже заявка
      const existingApplications = this.getEmployerApplications(currentUser.id);
      const existing = existingApplications.length > 0 ? existingApplications[0] : null;
      
      if (existing) {
        if (existing.status === 'pending') {
          return { success: false, error: 'У вас уже есть заявка на рассмотрении' };
        }
        if (existing.status === 'approved') {
          return { success: false, error: 'Вы уже являетесь работодателем' };
        }
        // Если отклонена, удаляем старую заявку и создаем новую
        if (existing.status === 'rejected') {
          const filtered = existingApplications.filter(app => app.id !== existing.id);
          localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(filtered));
        }
      }

      const application: EmployerApplication = {
        id: `employer_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        employerId: currentUser.id,
        employerName: currentUser.name,
        employerEmail: currentUser.email,
        employerAvatar: currentUser.avatar || '',
        companyName: employerData.companyName,
        companyDescription: employerData.companyDescription,
        location: employerData.location,
        type: employerData.type,
        salary: employerData.salary,
        logo: employerData.logo,
        expertise: employerData.expertise,
        contactEmail: employerData.contactEmail,
        contactPhone: employerData.contactPhone,
        appliedAt: new Date(),
        status: 'pending'
      };

      const applications = this.getAllApplications();
      applications.unshift(application); // Добавляем в начало списка
      localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(applications));

      return { success: true, application };
    } catch (error) {
      return { success: false, error: 'Не удалось подать заявку' };
    }
  },

  // Обновить заявку работодателя (как mentorService.updateMentor)
  updateApplication(
    applicationId: string,
    updates: Partial<Omit<EmployerApplication, 'id' | 'employerId' | 'employerName' | 'employerEmail' | 'employerAvatar' | 'appliedAt' | 'approvedAt' | 'status' | 'rejectionReason'>>
  ): { success: boolean; error?: string; application?: EmployerApplication } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex(app => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }
      
      const application = applications[applicationIndex];
      
      // Разрешаем редактирование независимо от статуса (как mentorService)
      applications[applicationIndex] = {
        ...application,
        ...updates
      };

      localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true, application: applications[applicationIndex] };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить заявку' };
    }
  },

  // Delete employer application
  deleteApplication(applicationId: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex(app => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      applications.splice(applicationIndex, 1);
      localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить заявку' };
    }
  },

  // Leave employer status (like mentorService.leaveMentorStatus)
  leaveEmployerStatus(employerId: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const employerApp = applications.find(app => app.employerId === employerId && app.status === 'approved');
      
      if (!employerApp) {
        return { success: false, error: 'Вы не являетесь работодателем' };
      }

      // Set status to rejected with a reason
      const applicationIndex = applications.findIndex(app => app.id === employerApp.id);
      applications[applicationIndex] = {
        ...applications[applicationIndex],
        status: 'rejected',
        rejectionReason: 'Пользователь отказался от статуса работодателя'
      };

      localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отказаться от статуса' };
    }
  },

  // Restore employer status (like mentorService.restoreMentor)
  restoreEmployer(employerId: string): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const employerApp = applications.find(app => app.employerId === employerId && app.status === 'rejected');
      
      if (!employerApp) {
        return { success: false, error: 'Нет отклонённой заявки для восстановления' };
      }

      // Set status back to approved
      const applicationIndex = applications.findIndex(app => app.id === employerApp.id);
      applications[applicationIndex] = {
        ...applications[applicationIndex],
        status: 'approved',
        rejectionReason: undefined,
        approvedAt: new Date()
      };

      localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(applications));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось восстановить статус' };
    }
  },

  // Update application status (for admins)
  updateApplicationStatus(
    applicationId: string, 
    status: 'pending' | 'approved' | 'rejected',
    rejectionReason?: string,
    approvedBy?: string
  ): { success: boolean; error?: string } {
    try {
      const applications = this.getAllApplications();
      const applicationIndex = applications.findIndex(app => app.id === applicationId);
      
      if (applicationIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }
      
      const updates: any = { status };
      if (rejectionReason !== undefined) {
        updates.rejectionReason = rejectionReason;
      }
      if (status === 'approved' && !approvedBy) {
        updates.approvedAt = new Date();
      }
      
      applications[applicationIndex] = {
        ...applications[applicationIndex],
        ...updates
      };
      localStorage.setItem(EMPLOYER_APPLICATIONS_KEY, JSON.stringify(applications));

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить статус' };
    }
  },

  // Get employer stats
  getEmployerStats(employerId: string) {
    const applications = this.getEmployerApplications(employerId);
    return {
      total: applications.length,
      pending: applications.filter(app => app.status === 'pending').length,
      approved: applications.filter(app => app.status === 'approved').length,
      rejected: applications.filter(app => app.status === 'rejected').length
    };
  },

  // Check if user has applied
  hasUserApplied(employerId: string): boolean {
    try {
      const applications = this.getEmployerApplications(employerId);
      return applications.length > 0;
    } catch {
      return false;
    }
  },

  // Search applications
  searchApplications(query: {
    employerId?: string;
    status?: 'pending' | 'approved' | 'rejected';
    dateFrom?: Date;
    dateTo?: Date;
  }): EmployerApplication[] {
    try {
      let applications = this.getAllApplications();
      
      if (query.employerId) {
        applications = applications.filter(a => a.employerId === query.employerId);
      }
      
      if (query.status) {
        applications = applications.filter(a => a.status === query.status);
      }
      
      if (query.dateFrom) {
        applications = applications.filter(a => new Date(a.appliedAt) >= query.dateFrom!);
      }
      
      if (query.dateTo) {
        applications = applications.filter(a => new Date(a.appliedAt) <= query.dateTo!);
      }
      
      return applications;
    } catch {
      return [];
    }
  },

  // Get statistics
  getStats() {
    const applications = this.getAllApplications();
    return {
      total: applications.length,
      pending: applications.filter(a => a.status === 'pending').length,
      approved: applications.filter(a => a.status === 'approved').length,
      rejected: applications.filter(a => a.status === 'rejected').length,
      approvalRate: applications.length > 0 
        ? Math.round((applications.filter(a => a.status === 'approved').length / applications.length) * 100)
        : 0
    };
  }
};
