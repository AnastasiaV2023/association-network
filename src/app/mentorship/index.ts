// Экспорт страницы
export { MentorshipPage } from './MentorshipPage';

// Экспорт основных компонентов
export { MentorshipModule } from './MentorshipModule';
export { MenteeDashboard } from './MenteeDashboard';
export { MentorDashboard } from './MentorDashboard';
export { MentorRegistrationForm } from './MentorRegistrationForm';
export { SessionsList } from './SessionsList';
export { MentorReviews } from './MentorReviews';

// Экспорт сервисов
export { mentorshipSessionService } from './services/mentorshipSessionService';
export { mentorReviewService } from './services/mentorReviewService';
export { mentorService } from './services/mentorService';
// Note: localMentorshipApi and mentorshipApi deprecated - use mentorService and mentorshipService
export { mentorshipService } from './services/mentorshipService';

// Экспорт типов
export type {
  MentorApplication,
  MentorshipApplication,
  MentorshipSession,
  MentorReview,
  MentorStats,
  Mentor,
} from './types';

export type { 
  MentorProfile,
  CreateMentorshipApplication,
  UpdateMentorshipApplication,
} from './types/index';