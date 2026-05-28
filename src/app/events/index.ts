// Экспорт всех форм приложения

// Экспорт типов
export type { AlumniEvent, EventRegistration, Post, Comment, EventFilters, EventType } from './types';

// Экспорт компонентов
export { EventsPage } from './EventsPage';
export { EventsCalendar } from './components/EventsCalendar';
export { EventsList } from './components/EventsList';
export { EventCard } from './components/EventCard';
export { CreateEventForm } from './components/CreateEventForm';
export { EventDetailsDialog } from './components/EventDetailsDialog';

// Экспорт хуков
export { useEvents } from './hooks/useEvents';

// Экспорт сервисов (для обратной совместимости)
export { eventRegistrationService } from './services/eventRegistrationService';
export { userEventsService } from './services/userEventsService';

// Экспорт mock данных
export { mockEvents } from './data/mockEvents';