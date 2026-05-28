// notificationService.ts - Сервис уведомлений

export interface Notification {
  id: string;
  userId: string;
  type: 'vacancy_application_accepted' | 'vacancy_application_rejected' | 'vacancy_approved' | 'vacancy_rejected' | 'mentorship_accepted' | 'mentorship_rejected' | 'mentor_application_approved' | 'mentor_application_rejected' | 'employer_application_approved' | 'employer_application_rejected' | 'session_scheduled' | 'session_cancelled' | 'session_completed';
  title: string;
  message: string;
  createdAt: Date;
  isRead: boolean;
  relatedId?: string; // ID связанной заявки/вакансии/сессии
}

const NOTIFICATIONS_KEY = 'alumni_notifications';

class NotificationService {
  // Получить все уведомления пользователя
  getNotifications(userId: string): Notification[] {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const notifications: Notification[] = data ? JSON.parse(data) : [];
      
      return notifications
        .filter(n => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch {
      return [];
    }
  }

  // Получить количество непрочитанных уведомлений
  getUnreadCount(userId: string): number {
    const notifications = this.getNotifications(userId);
    return notifications.filter(n => !n.isRead).length;
  }

  // Добавить уведомление
  addNotification(notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>): Notification {
    const data = localStorage.getItem(NOTIFICATIONS_KEY);
    const notifications: Notification[] = data ? JSON.parse(data) : [];

    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      isRead: false,
    };

    notifications.push(newNotification);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));

    return newNotification;
  }

  // Уведомление о статусе заявки на вакансию
  notifyVacancyApplication(userId: string, vacancyTitle: string, status: 'accepted' | 'rejected'): void {
    const isAccepted = status === 'accepted';

    this.addNotification({
      userId,
      type: isAccepted ? 'vacancy_application_accepted' : 'vacancy_application_rejected',
      title: isAccepted ? 'Вашу заявку приняли! 🎉' : 'Вашу заявку отклонили',
      message: isAccepted
        ? `Поздравляем! Ваша заявка на вакансию "${vacancyTitle}" была принята.`
        : `К сожалению, ваша заявка на вакансию "${vacancyTitle}" была отклонена.`,
      relatedId: vacancyTitle,
    });
  }

  // Уведомление о статусе заявки на менторство
  notifyMentorshipApplication(userId: string, mentorName: string, status: 'accepted' | 'rejected'): void {
    const isAccepted = status === 'accepted';
    
    this.addNotification({
      userId,
      type: isAccepted ? 'mentorship_accepted' : 'mentorship_rejected',
      title: isAccepted ? 'Вашу заявку приняли! 🎉' : 'Вашу заявку отклонили',
      message: isAccepted 
        ? `Поздравляем! Ментор ${mentorName} принял вашу заявку на менторство.`
        : `К сожалению, ментор ${mentorName} отклонил вашу заявку на менторство.`,
      relatedId: mentorName,
    });
  }

  // Уведомление о статусе заявки на статус ментора
  notifyMentorApplication(userId: string, status: 'approved' | 'rejected', rejectionReason?: string): void {
    const isApproved = status === 'approved';
    
    this.addNotification({
      userId,
      type: isApproved ? 'mentor_application_approved' : 'mentor_application_rejected',
      title: isApproved ? 'Вы стали ментором! 🎉' : 'Заявка на ментора отклонена',
      message: isApproved 
        ? 'Поздравляем! Ваша заявка на статус ментора была одобрена. Теперь вы можете помогать другим выпускникам.'
        : `Ваша заявка на статус ментора была отклонена.${rejectionReason ? ` Причина: ${rejectionReason}` : ''}`,
    });
  }

  // Уведомление о статусе вакансии
  notifyVacancyStatus(userId: string, vacancyId: string, status: 'approved' | 'rejected', reason?: string): void {
    const isApproved = status === 'approved';
    
    this.addNotification({
      userId,
      type: isApproved ? 'vacancy_approved' : 'vacancy_rejected',
      title: isApproved ? 'Вакансия одобрена! 🎉' : 'Вакансия отклонена',
      message: isApproved 
        ? 'Ваша вакансия была одобрена администратором и теперь доступна всем пользователям.'
        : `Ваша вакансия была отклонена.${reason ? ` Причина: ${reason}` : ''}`,
      relatedId: vacancyId,
    });
  }

  // Уведомление о статусе заявки на статус работодателя
  notifyEmployerApplication(userId: string, status: 'approved' | 'rejected', rejectionReason?: string): void {
    const isApproved = status === 'approved';
    
    this.addNotification({
      userId,
      type: isApproved ? 'employer_application_approved' : 'employer_application_rejected',
      title: isApproved ? 'Вы стали работодателем! 🎉' : 'Заявка на работодателя отклонена',
      message: isApproved 
        ? 'Поздравляем! Ваша заявка на статус работодателя была одобрена. Теперь вы можете размещать вакансии.'
        : `Ваша заявка на статус работодателя была отклонена.${rejectionReason ? ` Причина: ${rejectionReason}` : ''}`,
    });
  }

  // Уведомление о запланированной сессии
  notifySessionScheduled(userId: string, mentorName: string, sessionTitle: string, date: Date): void {
    this.addNotification({
      userId,
      type: 'session_scheduled',
      title: 'Запланирована новая сессия! 📅',
      message: `Ментор ${mentorName} запланировал сессию "${sessionTitle}" на ${date.toLocaleDateString('ru-RU')} в ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}.`,
    });
  }

  // Уведомление об отмене сессии
  notifySessionCancelled(userId: string, sessionTitle: string): void {
    this.addNotification({
      userId,
      type: 'session_cancelled',
      title: 'Сессия отменена',
      message: `Сессия "${sessionTitle}" была отменена.`,
    });
  }

  // Уведомление о завершении сессии
  notifySessionCompleted(userId: string, sessionTitle: string, rating: number): void {
    this.addNotification({
      userId,
      type: 'session_completed',
      title: 'Сессия завершена! ✨',
      message: `Сессия "${sessionTitle}" завершена. Спасибо за оценку ${rating}/5!`,
    });
  }

  // Пометить уведомление как прочитанное
  markAsRead(notificationId: string): void {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const notifications: Notification[] = data ? JSON.parse(data) : [];

      const updated = notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      );

      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }

  markAllAsRead(userId: string): void {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const notifications: Notification[] = data ? JSON.parse(data) : [];

      const updated = notifications.map(n => 
        n.userId === userId ? { ...n, isRead: true } : n
      );

      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to mark notifications as read:', error);
    }
  }

  deleteNotification(notificationId: string): void {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const notifications: Notification[] = data ? JSON.parse(data) : [];

      const updated = notifications.filter(n => n.id !== notificationId);
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  }

  clearAllNotifications(userId: string): void {
    try {
      const data = localStorage.getItem(NOTIFICATIONS_KEY);
      const notifications: Notification[] = data ? JSON.parse(data) : [];

      const updated = notifications.filter(n => n.userId !== userId);
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  }
}

export const notificationService = new NotificationService();
