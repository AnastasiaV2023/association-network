/**
 * Единые типы для модуля менторства
 * Централизованное определение всех интерфейсов модуля
 */

// ==================== МЕНТОР ====================

/**
 * Основной интерфейс ментора
 * Используется для approved менторов в каталоге
 */
export interface Mentor {
  id: string;                    // ID заявки ментора
  mentorId: string;              // ID пользователя-ментора
  userId: string;                // Альтернативное поле для совместимости
  
  // Имя и контакты
  mentorName: string;
  userName: string;              // Для совместимости с AdminPage
  userEmail?: string;            // Для совместимости с AdminPage
  
  // Аватар
  mentorAvatar: string;
  avatar: string;                // Для совместимости
  
  // Работа
  mentorTitle: string;           // Должность
  currentJob: string;            // Для совместимости с AdminPage
  title: string;                 // Для совместимости
  
  mentorCompany: string;         // Компания
  company: string;               // Для совместимости с AdminPage
  
  // Информация о менторе
  expertise: string[];           // Области экспертизы
  availability: string;          // Доступность
  bio: string;                   // О себе
  motivation?: string;           // Для совместимости с AdminPage
  experience?: string;           // Для совместимости с AdminPage
  
  // Статус заявки
  status: 'pending' | 'approved' | 'rejected';
  
  // Даты
  appliedAt: Date;
  submittedAt?: string;          // Для совместимости с AdminPage (ISO строка)
  approvedAt?: Date;
  reviewedAt?: string;           // Для совместимости с AdminPage
  reviewedBy?: string;           // Для совместимости с AdminPage
  updatedAt?: string;
  revokedAt?: string;
  
  // Статистика
  mentees: number;               // Количество учеников
  rating?: number;               // Рейтинг
  sessionCount: number;          // Количество сессий
  reviewCount: number;           // Количество отзывов
  
  // Дополнительно
  graduationYear?: number;       // Год выпуска
  major?: string;                // Специальность
  rejectionReason?: string;      // Причина отклонения
}

/**
 * Алиас для обратной совместимости с админкой
 */
export type MentorApplication = Mentor;

/**
 * Интерфейс для заявки на менторство (ученик → ментор)
 */
export interface MentorshipApplication {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorAvatar: string;
  mentorCompany: string;
  mentorTitle: string;
  
  menteeId: string;
  menteeName: string;
  menteeEmail: string;
  menteeAvatar: string;
  menteeBio: string;
  menteeSkills: string[];
  menteeExperience: string;
  menteeGoals: string;
  
  preferredTime: string;
  sessionType: string;
  duration: string;
  resume?: string;                 // Base64 резюме
  
  appliedAt: Date;
  status: 'pending' | 'accepted' | 'rejected';
  mentorNotes?: string;
}

// ==================== СЕССИИ ====================

export interface MentorshipSession {
  id: string;
  applicationId: string;
  mentorId: string;
  menteeId: string;
  mentorName: string;
  menteeName: string;
  title: string;
  description: string;
  scheduledAt: Date;
  duration: number;                // в минутах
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

// ==================== ОТЗЫВЫ ====================

export interface MentorReview {
  id: string;
  mentorId: string;
  menteeId: string;
  menteeName: string;
  menteeAvatar: string;
  rating: number;
  title: string;
  content: string;
  pros?: string;
  cons?: string;
  feedback?: string;
  isAnonymous: boolean;
  helpful?: number;
  sessionDate?: Date;
  createdAt: Date;
  isVisible?: boolean;
}

// ==================== СТАТИСТИКА ====================

export interface MentorStats {
  totalApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
  completedSessions: number;
  averageRating: number;
}

export interface MentorshipStats {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
  acceptanceRate: number;
}

// ==================== ПРОПСЫ ====================

export interface MentorshipModuleProps {
  mentors: Mentor[];
}

export interface MentorReviewsProps {
  mentorId: string;
  showAddReview?: boolean;
}

export interface SessionsListProps {
  userId: string;
  role: 'mentor' | 'mentee';
}
