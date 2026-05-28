import { VacancyInterview } from "../vacancy/types";

export const getInitials = (name: string | undefined | null): string => {
  if (!name || name === 'undefined' || name === 'null' || name === '') return '';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const getVacancyStatusLabel = (status: string): string => {
  if (status === 'pending') return 'На рассмотрении';
  if (status === 'rejected') return 'Отклонена';
  return 'Неизвестно';
};

export const getVacancyStatusColor = (status: string): string => {
  if (status === 'pending') return 'bg-gray-100 text-gray-700';
  if (status === 'rejected') return 'bg-gray-100 text-gray-700';
  return 'bg-gray-100 text-gray-700';
};

export const getEventTypeLabel = (type: string): string => {
  const labels: Record<string, string> = {
    networking: 'Нетворкинг',
    workshop: 'Воркшоп',
    social: 'Социальное',
    career: 'Карьера',
    reunion: 'Встреча выпускников',
  };
  return labels[type] || type;
};

export const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'accepted': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'rejected': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

export const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'На рассмотрении';
      case 'accepted': return 'Принято';
      case 'rejected': return 'Отклонено';
      default: return status;
    }
  };

export const getInterviewStatusColor = (status: VacancyInterview['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'rescheduled': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

export const getInterviewStatusText = (status: VacancyInterview['status']) => {
    switch (status) {
      case 'scheduled': return 'Запланировано';
      case 'completed': return 'Завершено';
      case 'cancelled': return 'Отменено';
      case 'rescheduled': return 'Перенесено';
      default: return status;
    }
  };

export const getEmployerStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'accepted': return 'bg-emerald-100 text-emerald-800';
      case 'rejected': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };