// Типы мероприятий
export type EventType = 'Нетворкинг' | 'Воркшоп' | 'Социальное' | 'Карьера' | 'Встреча выпускников';

export interface AlumniEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  endDate?: Date;
  time: string;
  location: string;
  type: EventType;
  organizer: string;
  organizerId?: string;
  maxAttendees?: number;
  registeredCount: number;
  image?: string;
  isVirtual: boolean;
  meetingLink?: string;
  tags: string[];
  isUserCreated?: boolean;
  createdAt?: Date;
}

export interface EventRegistration {
  eventId: string;
  userId: string;
  userName: string;
  userEmail: string;
  registeredAt: Date;
}

// Типы для постов
export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  timestamp: Date;
  isActive: boolean;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timestamp: Date;
}

// Типы для фильтрации
export interface EventFilters {
  types?: EventType[];
  fromDate?: Date;
  toDate?: Date;
  search?: string;
  showOnlyVirtual?: boolean;
  showOnlyUserCreated?: boolean;
}