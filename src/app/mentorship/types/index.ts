// Re-export barrel file for mentorship types
// All types are defined in the parent types.ts file

export type {
  // Mentor types
  Mentor,
  MentorApplication,
  MentorStats,
  MentorshipStats,
  
  // Mentorship application types
  MentorshipApplication,
  
  // Session types
  MentorshipSession,
  
  // Review types
  MentorReview,
  
  // Props types
  MentorshipModuleProps,
  MentorReviewsProps,
  SessionsListProps,
} from '../types';

// Additional types that extend the base types
export interface CreateMentorshipApplication {
  mentorId: string;
  menteeId: string;
  menteeGoals: string;
  menteeExperience: string;
  preferredTime: string;
  sessionType: string;
  duration: string;
  resume?: string;
}

export interface UpdateMentorshipApplication {
  menteeGoals?: string;
  menteeExperience?: string;
  preferredTime?: string;
  sessionType?: string;
  duration?: string;
  resume?: string;
  status?: 'pending' | 'accepted' | 'rejected';
}

// Simple mentor profile for display
export interface MentorProfile {
  userId: string;
  name: string;
  avatar?: string;
  title: string;
  company: string;
  expertise: string[];
  bio: string;
  availability: string;
  rating: number;
  reviewCount: number;
  sessionCount: number;
}