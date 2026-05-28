// services/mentorService.ts
import { authService, UserRole } from '../../profile/services/auth';
import type { Mentor } from '../types';

const MENTORS_KEY = 'alumni_mentors';

// Реэкспорт типа для обратной совместимости
export type { Mentor as MentorApplication, MentorStats } from '../types';


export const mentorService = {
  // Получить все заявки менторов (включая ожидающие)
  getAllMentors(): Mentor[] {
    try {
      const mentorsJson = localStorage.getItem(MENTORS_KEY);
      if (!mentorsJson) {
        return [];
      }
      const mentors = JSON.parse(mentorsJson);
      return mentors.map((m: any) => ({
        ...m,
        userId: m.userId || m.mentorId,
        userName: m.userName || m.mentorName,
        currentJob: m.currentJob || m.mentorTitle,
        company: m.company || m.mentorCompany,
        userEmail: m.userEmail || '',
        submittedAt: m.submittedAt || m.appliedAt,
        appliedAt: m.appliedAt ? new Date(m.appliedAt) : new Date(),
        approvedAt: m.approvedAt ? new Date(m.approvedAt) : undefined
      }));
    } catch (error) {
      return [];
    }
  },

  // Получить одобренных менторов
  getApprovedMentors(): Mentor[] {
    try {
      const mentors = this.getAllMentors();
      return mentors.filter(mentor => mentor.status === 'approved');
    } catch (error) {
      return [];
    }
  },

  // Получить ожидающие заявки
  getPendingApplications(): Mentor[] {
    try {
      const mentors = this.getAllMentors();
      return mentors.filter(mentor => mentor.status === 'pending');
    } catch (error) {
      return [];
    }
  },

  // Получить ментора по ID
  getMentorBy(mentorId: string): Mentor | null {
    try {
      const mentors = this.getAllMentors();
      return mentors.find(mentor => mentor.mentorId === mentorId) || null;
    } catch (error) {
      return null;
    }
  },

  // Зарегистрировать нового ментора (ожидает одобрения)
  registerMentor(mentorData: {
    mentorTitle: string;
    mentorCompany: string;
    expertise: string[];
    availability: string;
    bio: string;
  }): { success: boolean; error?: string; mentor?: Mentor } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      // Проверяем, есть ли у пользователя уже заявка
      const existingApplications = this.getAllMentors();
      const existing = existingApplications.find(m => m.mentorId === currentUser.id);
      
      if (existing) {
        if (existing.status === 'pending') {
          return { success: false, error: 'У вас уже есть заявка на рассмотрении' };
        }
        if (existing.status === 'approved') {
          return { success: false, error: 'Вы уже являетесь ментором' };
        }
        // Если отклонена, удаляем старую заявку и создаем новую
        if (existing.status === 'rejected') {
          const filtered = existingApplications.filter(m => m.id !== existing.id);
          localStorage.setItem(MENTORS_KEY, JSON.stringify(filtered));
        }
      }

      const newMentor: Mentor = {
        id: `mentor_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        mentorId: currentUser.id,
        userId: currentUser.id,
        mentorName: currentUser.name,
        userName: currentUser.name,
        mentorAvatar: typeof currentUser.avatar === 'string' ? currentUser.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=0d9488&color=fff`,
        mentorTitle: mentorData.mentorTitle,
        currentJob: mentorData.mentorTitle,
        mentorCompany: mentorData.mentorCompany,
        company: mentorData.mentorCompany,
        expertise: mentorData.expertise,
        availability: mentorData.availability,
        bio: mentorData.bio,
        motivation: mentorData.bio,
        userEmail: currentUser.email,
        status: 'pending',
        appliedAt: new Date(),
        submittedAt: new Date().toISOString(),
        mentees: 0,
        rating: 0,
        sessionCount: 0,
        reviewCount: 0,
        title: '',
        avatar: typeof currentUser.avatar === 'string' ? currentUser.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=0d9488&color=fff`
      };

      const mentors = this.getAllMentors();
      mentors.unshift(newMentor); // Добавляем в начало списка
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      return { success: true, mentor: newMentor };
    } catch (error) {
      return { success: false, error: 'Не удалось подать заявку на менторство' };
    }
  },

  // Одобрить заявку ментора (по ID заявки)
  approveMentor(applicationId: string): { success: boolean; error?: string; mentor?: Mentor } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(mentor => mentor.id === applicationId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      const updatedMentor = {
        ...mentors[mentorIndex],
        status: 'approved' as const,
        approvedAt: new Date()
      };

      mentors[mentorIndex] = updatedMentor;
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      // Обновляем роль пользователя на Ментор
      const users = authService.getAllUsers();
      const userIndex = users.findIndex(user => user.id === updatedMentor.mentorId);
      
      if (userIndex !== -1) {
        const userRoles = users[userIndex].roles || [];
        if (!userRoles.includes('Mentor')) {
          userRoles.push('Mentor');
        }
        users[userIndex] = {
          ...users[userIndex],
          role: 'Mentor' as const,
          isMentor: true,
          roles: userRoles
        };
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user if it's the same
        const currentUser = authService.getCurrentUser();
        if (currentUser && currentUser.id === updatedMentor.mentorId) {
          const currentUserRoles = currentUser.roles || [];
          if (!currentUserRoles.includes('Mentor')) {
            currentUserRoles.push('Mentor');
          }
          localStorage.setItem('currentUser', JSON.stringify({
            ...currentUser,
            role: 'Mentor' as const,
            isMentor: true,
            roles: currentUserRoles
          }));
        }
      }

      return { success: true, mentor: updatedMentor };
    } catch (error) {
      return { success: false, error: 'Не удалось одобрить заявку' };
    }
  },

  rejectMentor(applicationId: string, reason?: string): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(mentor => mentor.id === applicationId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      mentors[mentorIndex] = {
        ...mentors[mentorIndex],
        status: 'rejected' as const,
        rejectionReason: reason
      };
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отклонить заявку' };
    }
  },

  // Revoke mentor status (for already approved mentors) - by application ID
  revokeMentor(applicationId: string, reason?: string): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(mentor => mentor.id === applicationId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Заявка ментора не найдена' };
      }

      // Update mentor status to rejected
      mentors[mentorIndex] = {
        ...mentors[mentorIndex],
        status: 'rejected' as const,
        rejectionReason: reason || 'Статус ментора отозван администратором',
        revokedAt: new Date().toISOString()
      };
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      // Change user role back to Alumni (but keep other roles)
      const users = authService.getAllUsers();
      const userIndex = users.findIndex(user => user.id === mentors[mentorIndex].mentorId);
      
      if (userIndex !== -1) {
        const userRoles = (users[userIndex].roles || []).filter(r => r !== 'Mentor') as UserRole[];
        users[userIndex] = {
          ...users[userIndex],
          role: userRoles.length > 0 ? userRoles[0] : 'Alumni' as const,
          isMentor: false,
          roles: userRoles
        };
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user if it's the same
        const currentUser = authService.getCurrentUser();
        if (currentUser && currentUser.id === mentors[mentorIndex].mentorId) {
          const currentUserRoles = (currentUser.roles || []).filter(r => r !== 'Mentor') as UserRole[];
          localStorage.setItem('currentUser', JSON.stringify({
            ...currentUser,
            role: currentUserRoles.length > 0 ? currentUserRoles[0] : 'Alumni' as const,
            isMentor: false,
            roles: currentUserRoles
          }));
        }
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отозвать статус ментора' };
    }
  },

  restoreMentor(applicationId: string): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(mentor => mentor.id === applicationId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Заявка ментора не найдена' };
      }

      mentors[mentorIndex] = {
        ...mentors[mentorIndex],
        status: 'approved' as const,
        rejectionReason: undefined,
        revokedAt: undefined,
        approvedAt: mentors[mentorIndex].approvedAt ? new Date(mentors[mentorIndex].approvedAt) : new Date()
      };
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      const users = authService.getAllUsers();
      const userIndex = users.findIndex(user => user.id === mentors[mentorIndex].mentorId);
      
      if (userIndex !== -1) {
        const userRoles = users[userIndex].roles || [];
        if (!userRoles.includes('Mentor')) {
          userRoles.push('Mentor');
        }
        users[userIndex] = {
          ...users[userIndex],
          role: 'Mentor' as const,
          isMentor: true,
          roles: userRoles
        };
        localStorage.setItem('users', JSON.stringify(users));
        
        const currentUser = authService.getCurrentUser();
        if (currentUser && currentUser.id === mentors[mentorIndex].mentorId) {
          const currentUserRoles = currentUser.roles || [];
          if (!currentUserRoles.includes('Mentor')) {
            currentUserRoles.push('Mentor');
          }
          localStorage.setItem('currentUser', JSON.stringify({
            ...currentUser,
            role: 'Mentor' as const,
            isMentor: true,
            roles: currentUserRoles
          }));
        }
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось восстановить статус ментора' };
    }
  },

  // Voluntarily leave mentor status (for mentors who want to step down)
  leaveMentorStatus(mentorId: string): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(mentor => mentor.mentorId === mentorId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Ментор не найден' };
      }

      // Update mentor status to rejected (left voluntarily)
      mentors[mentorIndex] = {
        ...mentors[mentorIndex],
        status: 'rejected' as const,
        rejectionReason: 'Добровольный отказ от статуса ментора',
        revokedAt: new Date().toISOString()
      };
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      // Remove Mentor role from roles array, keep other roles
      const users = authService.getAllUsers();
      const userIndex = users.findIndex(user => user.id === mentorId);
      
      if (userIndex !== -1) {
        const userRoles = (users[userIndex].roles || []).filter(r => r !== 'Mentor') as UserRole[];
        users[userIndex] = {
          ...users[userIndex],
          role: userRoles.length > 0 ? userRoles[0] : 'Alumni' as const,
          isMentor: false,
          roles: userRoles
        };
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user if it's the same
        const currentUser = authService.getCurrentUser();
        if (currentUser && currentUser.id === mentorId) {
          const currentUserRoles = (currentUser.roles || []).filter(r => r !== 'Mentor') as UserRole[];
          localStorage.setItem('currentUser', JSON.stringify({
            ...currentUser,
            role: currentUserRoles.length > 0 ? currentUserRoles[0] : 'Alumni' as const,
            isMentor: false,
            roles: currentUserRoles
          }));
        }
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отказаться от статуса ментора' };
    }
  },

  getApplicationsByUser(userId: string): Mentor[] {
    try {
      const mentors = this.getAllMentors();
      return mentors.filter(mentor => mentor.mentorId === userId);
    } catch (error) {
      return [];
    }
  },

  // Update mentor profile
  updateMentor(mentorId: string, updates: Partial<Mentor>): { success: boolean; error?: string; mentor?: Mentor } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(mentor => mentor.mentorId === mentorId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Ментор не найден' };
      }

      const updatedMentor = {
        ...mentors[mentorIndex],
        ...updates
      };

      mentors[mentorIndex] = updatedMentor;
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));

      return { success: true, mentor: updatedMentor };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить профиль ментора' };
    }
  },

  // Delete mentor application (by application ID, not mentorId)
  deleteApplication(applicationId: string): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(m => m.id === applicationId);
      
      if (mentorIndex === -1) {
        return { success: false, error: 'Заявка не найдена' };
      }

      const deletedMentor = mentors[mentorIndex];
      
      // Если заявка была одобрена, нужно также обновить роль пользователя
      if (deletedMentor.status === 'approved') {
        const users = authService.getAllUsers();
        const userIndex = users.findIndex(user => user.id === deletedMentor.mentorId);
        
        if (userIndex !== -1) {
          // Удаляем 'Mentor' из roles массива, сохраняя другие роли
          const userRoles = (users[userIndex].roles || []).filter(r => r !== 'Mentor') as UserRole[];
          users[userIndex] = {
            ...users[userIndex],
            role: userRoles.length > 0 ? userRoles[0] : 'Alumni' as const,
            isMentor: false,
            roles: userRoles
          };
          localStorage.setItem('users', JSON.stringify(users));
          
          // Обновляем текущего пользователя, если это он
          const currentUser = authService.getCurrentUser();
          if (currentUser && currentUser.id === deletedMentor.mentorId) {
            const currentUserRoles = (currentUser.roles || []).filter(r => r !== 'Mentor') as UserRole[];
            localStorage.setItem('currentUser', JSON.stringify({
              ...currentUser,
              role: currentUserRoles.length > 0 ? currentUserRoles[0] : 'Alumni' as const,
              isMentor: false,
              roles: currentUserRoles
            }));
          }
        }
      }

      // Удаляем заявку из хранилища
      mentors.splice(mentorIndex, 1);
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить заявку' };
    }
  },

  updateApplication(mentorId: string, updates: Partial<Mentor>): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const mentorIndex = mentors.findIndex(m => m.mentorId === mentorId);
      if (mentorIndex === -1) return { success: false, error: 'Заявка не найдена' };

      mentors[mentorIndex] = { ...mentors[mentorIndex], ...updates };
      localStorage.setItem(MENTORS_KEY, JSON.stringify(mentors));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить заявку' };
    }
  },

  // Delete mentor (only for approved mentors)
  deleteMentor(mentorId: string): { success: boolean; error?: string } {
    try {
      const mentors = this.getAllMentors();
      const filteredMentors = mentors.filter(mentor => mentor.mentorId !== mentorId);
      
      if (filteredMentors.length === mentors.length) {
        return { success: false, error: 'Ментор не найден' };
      }

      localStorage.setItem(MENTORS_KEY, JSON.stringify(filteredMentors));

      // Update user role
      const currentUser = authService.getCurrentUser();
      if (currentUser && currentUser.id === mentorId) {
        const updatedUser = {
          ...currentUser,
          role: 'Alumni',
          isMentor: false
        };
        localStorage.setItem('currentUser', JSON.stringify(updatedUser));
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить профиль ментора' };
    }
  },

  // Search and filter mentors
  searchMentors(query: {
    search?: string;
    expertise?: string[];
    company?: string;
    minRating?: number;
    availability?: string;
  }): Mentor[] {
    try {
      let mentors = this.getApprovedMentors();
      
      // Search by name, title, company, or bio
      if (query.search) {
        const searchLower = query.search.toLowerCase();
        mentors = mentors.filter(m => 
          m.mentorName.toLowerCase().includes(searchLower) ||
          m.mentorTitle.toLowerCase().includes(searchLower) ||
          m.mentorCompany.toLowerCase().includes(searchLower) ||
          m.bio.toLowerCase().includes(searchLower) ||
          m.expertise.some(e => e.toLowerCase().includes(searchLower))
        );
      }
      
      // Filter by expertise
      if (query.expertise && query.expertise.length > 0) {
        mentors = mentors.filter(m =>
          query.expertise!.some(exp => 
            m.expertise.some(e => e.toLowerCase().includes(exp.toLowerCase()))
          )
        );
      }
      
      // Filter by company
      if (query.company) {
        mentors = mentors.filter(m => 
          m.mentorCompany.toLowerCase().includes(query.company!.toLowerCase())
        );
      }
      
      // Filter by availability
      if (query.availability) {
        mentors = mentors.filter(m => 
          m.availability.toLowerCase().includes(query.availability!.toLowerCase())
        );
      }
      
      return mentors;
    } catch (error) {
      return [];
    }
  },

  getMentorsByExpertise(expertise: string): Mentor[] {
    try {
      const mentors = this.getApprovedMentors();
      const expertiseLower = expertise.toLowerCase();
      return mentors.filter(m => 
        m.expertise.some(e => e.toLowerCase().includes(expertiseLower))
      );
    } catch (error) {
      return [];
    }
  },

  getExpertiseAreas(): string[] {
    try {
      const expertiseSet = new Set<string>();
      const mentors = this.getApprovedMentors();
      mentors.forEach(m => m.expertise?.forEach(e => expertiseSet.add(e)));
      return Array.from(expertiseSet).sort();
    } catch (error) {
      return [];
    }
  },

  getCompanies(): string[] {
    try {
      const companiesSet = new Set<string>();
      const mentors = this.getApprovedMentors();
      mentors.forEach(m => m.mentorCompany && companiesSet.add(m.mentorCompany));
      return Array.from(companiesSet).sort();
    } catch (error) {
      return [];
    }
  }
};