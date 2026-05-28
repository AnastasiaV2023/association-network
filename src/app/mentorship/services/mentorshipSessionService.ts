// services/mentorshipSessionService.ts
import { authService } from '../../profile/services/auth';
import type { MentorshipSession } from '../types';

// Re-export for backward compatibility
export type { MentorshipSession } from '../types';

// Используем глобальный ключ для всех сессий (один для всех пользователей)
const SESSIONS_KEY = 'alumni_mentorship_sessions';

export const mentorshipSessionService = {
  // Get all sessions (глобальные сессии)
  getAllSessions(): MentorshipSession[] {
    try {
      const sessionsJson = localStorage.getItem(SESSIONS_KEY);
      if (!sessionsJson) return [];
      const sessions = JSON.parse(sessionsJson);
      return sessions.map((s: any) => ({
        ...s,
        scheduledAt: new Date(s.scheduledAt),
        createdAt: new Date(s.createdAt),
        updatedAt: new Date(s.updatedAt)
      }));
    } catch {
      return [];
    }
  },

  // Get sessions for a mentor
  getMentorSessions(mentorId: string): MentorshipSession[] {
    const sessions = this.getAllSessions();
    return sessions.filter(s => s.mentorId === mentorId);
  },

  // Get sessions for a mentee
  getMenteeSessions(menteeId: string): MentorshipSession[] {
    const sessions = this.getAllSessions();
    return sessions.filter(s => s.menteeId === menteeId);
  },

  // Get upcoming sessions for user
  getUpcomingSessions(userId: string, role: 'mentor' | 'mentee'): MentorshipSession[] {
    const sessions = role === 'mentor' 
      ? this.getMentorSessions(userId)
      : this.getMenteeSessions(userId);
    
    const now = new Date();
    return sessions
      .filter(s => s.status === 'scheduled' && new Date(s.scheduledAt) > now)
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  },

  // Get past sessions for user
  getPastSessions(userId: string, role: 'mentor' | 'mentee'): MentorshipSession[] {
    const sessions = role === 'mentor' 
      ? this.getMentorSessions(userId)
      : this.getMenteeSessions(userId);
    
    const now = new Date();
    return sessions
      .filter(s => s.status === 'completed' || (s.status === 'scheduled' && new Date(s.scheduledAt) < now))
      .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime());
  },

  // Schedule a new session
  scheduleSession(sessionData: {
    applicationId: string;
    mentorId: string;
    menteeId: string;
    mentorName: string;
    menteeName: string;
    title: string;
    description: string;
    scheduledAt: Date;
    duration: number;
    type: 'video' | 'offline' | 'chat';
    meetingLink?: string;
    location?: string;
  }): { success: boolean; error?: string; session?: MentorshipSession } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      const newSession: MentorshipSession = {
        id: `session_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        ...sessionData,
        status: 'scheduled',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const sessions = this.getAllSessions();
      sessions.push(newSession);
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      
      // Триггерим событие для синхронизации между вкладками/пользователями
      window.dispatchEvent(new CustomEvent('sessionsUpdated', { detail: newSession }));

      return { success: true, session: newSession };
    } catch (error) {
      return { success: false, error: 'Не удалось запланировать сессию' };
    }
  },

  updateSession(
    sessionId: string,
    updates: Partial<MentorshipSession>
  ): { success: boolean; error?: string; session?: MentorshipSession } {
    try {
      const sessions = this.getAllSessions();
      const sessionIndex = sessions.findIndex((s: any) => s.id === sessionId);
      
      if (sessionIndex === -1) {
        return { success: false, error: 'Сессия не найдена' };
      }

      sessions[sessionIndex] = {
        ...sessions[sessionIndex],
        ...updates,
        updatedAt: new Date()
      };

      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      window.dispatchEvent(new CustomEvent('sessionsUpdated'));
      
      return { success: true, session: sessions[sessionIndex] };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить сессию' };
    }
  },

  cancelSession(sessionId: string, reason?: string): { success: boolean; error?: string } {
    try {
      const sessions = this.getAllSessions();
      const sessionIndex = sessions.findIndex((s: any) => s.id === sessionId);
      
      if (sessionIndex === -1) {
        return { success: false, error: 'Сессия не найдена' };
      }

      sessions[sessionIndex] = {
        ...sessions[sessionIndex],
        status: 'cancelled',
        notes: reason,
        updatedAt: new Date()
      };

      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      window.dispatchEvent(new CustomEvent('sessionsUpdated'));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отменить сессию' };
    }
  },

  completeSession(
    sessionId: string,
    feedback?: string,
    rating?: number
  ): { success: boolean; error?: string } {
    try {
      const sessions = this.getAllSessions();
      const sessionIndex = sessions.findIndex((s: any) => s.id === sessionId);
      
      if (sessionIndex === -1) {
        return { success: false, error: 'Сессия не найдена' };
      }

      sessions[sessionIndex] = {
        ...sessions[sessionIndex],
        status: 'completed',
        feedback,
        rating,
        updatedAt: new Date()
      };

      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      window.dispatchEvent(new CustomEvent('sessionsUpdated'));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось завершить сессию' };
    }
  },

  rescheduleSession(
    sessionId: string,
    newDate: Date,
    newDuration?: number
  ): { success: boolean; error?: string } {
    try {
      const sessions = this.getAllSessions();
      const sessionIndex = sessions.findIndex((s: any) => s.id === sessionId);
      
      if (sessionIndex === -1) {
        return { success: false, error: 'Сессия не найдена' };
      }

      sessions[sessionIndex] = {
        ...sessions[sessionIndex],
        scheduledAt: newDate,
        duration: newDuration || sessions[sessionIndex].duration,
        status: 'rescheduled',
        updatedAt: new Date()
      };

      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
      window.dispatchEvent(new CustomEvent('sessionsUpdated'));
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось перенести сессию' };
    }
  },

  // Get session by ID
  getSessionById(sessionId: string): MentorshipSession | null {
    const sessions = this.getAllSessions();
    return sessions.find(s => s.id === sessionId) || null;
  },
};