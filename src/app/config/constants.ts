// Application Constants - Mock Only Setup

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'alumni_auth_token',
  AUTH_USER: 'alumni_auth_user',
  REGISTERED_USERS: 'alumni_registered_users',
  APPLICATIONS: 'alumni_applications',
  MENTORSHIP_APPLICATIONS: 'alumni_mentorship_applications',
  EVENT_REGISTRATIONS: 'alumni_event_registrations',
} as const;

// Application statuses
export const APPLICATION_STATUSES = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
} as const;

// Event types
export const EVENT_TYPES = {
  MEETUP: 'meetup',
  WEBINAR: 'webinar',
  WORKSHOP: 'workshop',
  CONFERENCE: 'conference',
  NETWORKING: 'networking',
} as const;

// Validation patterns
export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^\+?[\d\s\-)]+$/,
  URL: /^https?:\/\/.+/,
} as const;

// Error messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Ошибка соединения.',
  UNAUTHORIZED: 'Авторизуйтесь.',
  FORBIDDEN: 'Нет доступа.',
  NOT_FOUND: 'Не найдено.',
  SERVER_ERROR: 'Ошибка сервера.',
  VALIDATION_ERROR: 'Ошибка валидации.',
} as const;
