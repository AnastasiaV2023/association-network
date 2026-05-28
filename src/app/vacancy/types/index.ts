// Re-export для обратной совместимости
export type { VacancyInterview } from '../services/vacancyInterviewService';

export type VacancyType = 'Проектная работа' | 'Полная занятость' | 'Стажировка' | 'Частичная занятость' | 'Удаленная работа';

export interface Vacancy {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  requirements: string[];
  postedBy: string;
  postedDate: Date;
  applicants: number;
  contactEmail: string;
  contactPhone?: string;
  applicationDeadline?: Date;
  userId?: string;
  employerId?: string;
  employerName?: string;
}

export const getVacancyStatusLabel = (status: string): string => {
  if (status === 'pending') return 'На рассмотрении';
  if (status === 'rejected') return 'Отклонена';
  if (status === 'approved') return 'Одобрена';
  return 'Неизвестно';
};

export const getVacancyStatusColor = (status: string): string => {
  if (status === 'pending') return 'bg-amber-100 text-amber-700';
  if (status === 'rejected') return 'bg-red-100 text-red-700';
  if (status === 'approved') return 'bg-green-100 text-green-700';
  return 'bg-gray-100 text-gray-700';
};

export interface VacancyWithStatus extends Vacancy {
  status: 'pending' | 'approved' | 'rejected';
  submittedAt?: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
}

export interface VacancyApplication {
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  employerId?: string;
  employerName?: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantAvatar?: string;
  applicantPhone?: string;
  coverLetter: string;
  resume?: string;
  portfolio?: string;
  expectedSalary?: string;
  appliedAt: Date;
  status: 'pending'  | 'accepted' | 'rejected';
  statusNotes?: string;
  reviewedAt?: Date;
  reviewedBy?: string;
}