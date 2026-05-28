import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { EventType } from '../types';

// Форматирование даты мероприятия
export const formatEventDate = (date: Date, withTime?: boolean): string => {
  if (withTime) {
    return format(date, 'd MMMM yyyy, HH:mm', { locale: ru });
  }
  return format(date, 'd MMMM yyyy', { locale: ru });
};

// Получение метки типа мероприятия
export const getEventTypeLabel = (type: EventType): string => {
  const labels: { [K in EventType]: string } = {
    'Нетворкинг': 'Нетворкинг',
    'Воркшоп': 'Воркшоп',
    'Социальное': 'Социальное',
    'Карьера': 'Карьера',
    'Встреча выпускников': 'Встреча выпускников',
  };
  return labels[type];
};

// Получение цвета для типа мероприятия
export const getEventTypeColor = (type: EventType): string => {
  const colors: { [K in EventType]: string } = {
    'Нетворкинг': 'bg-blue-100 text-blue-700 border-blue-200',
    'Воркшоп': 'bg-purple-100 text-purple-700 border-purple-200',
    'Социальное': 'bg-pink-100 text-pink-700 border-pink-200',
    'Карьера': 'bg-green-100 text-green-700 border-green-200',
    'Встреча выпускников': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  };
  return colors[type];
};

// Проверка, является ли мероприятие предстоящим
export const isUpcomingEvent = (eventDate: Date): boolean => {
  return new Date(eventDate) > new Date();
};

// Проверка, является ли мероприятие прошедшим
export const isPastEvent = (eventDate: Date): boolean => {
  return new Date(eventDate) < new Date();
};

// Получение статуса мероприятия
export const getEventStatus = (eventDate: Date, maxAttendees?: number, registeredCount?: number): {
  label: string;
  color: string;
} => {
  const now = new Date();
  
  if (eventDate < now) {
    return { label: 'Прошедшее', color: 'bg-gray-100 text-gray-600' };
  }
  
  if (maxAttendees !== undefined && registeredCount !== undefined && registeredCount >= maxAttendees) {
    return { label: 'Мест нет', color: 'bg-red-100 text-red-700' };
  }
  
  return { label: 'Предстоит', color: 'bg-green-100 text-green-700' };
};

// Генерация уникального ID
export const generateId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

// Сохранение в localStorage с обработкой ошибок
export const saveToLocalStorage = <T>(key: string, data: T): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(`Ошибка сохранения (key: ${key}):`, error);
    return false;
  }
};

// Загрузка из localStorage с обработкой ошибок
export const loadFromLocalStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const data = localStorage.getItem(key);
    if (!data) return defaultValue;
    return JSON.parse(data);
  } catch (error) {
    console.error(`Ошибка загрузки (key: ${key}):`, error);
    return defaultValue;
  }
};

// Фильтрация мероприятий по тексту (поиск)
export const filterEventsByText = (events: any[], searchText: string): any[] => {
  if (!searchText.trim()) return events;
  
  const query = searchText.toLowerCase();
  return events.filter(event => 
    event.title.toLowerCase().includes(query) ||
    event.description.toLowerCase().includes(query) ||
    event.tags?.some((tag: string) => tag.toLowerCase().includes(query))
  );
};

// Фильтрация мероприятий по типам
export const filterEventsByTypes = (events: any[], types: string[]): any[] => {
  if (!types.length) return events;
  return events.filter(event => types.includes(event.type));
};

// Фильтрация мероприятий по датам
export const filterEventsByDateRange = (
  events: any[], 
  fromDate?: Date, 
  toDate?: Date
): any[] => {
  let filtered = events;
  
  if (fromDate) {
    filtered = filtered.filter(event => new Date(event.date) >= fromDate);
  }
  
  if (toDate) {
    filtered = filtered.filter(event => new Date(event.date) <= toDate);
  }
  
  return filtered;
};

// Получение инициалов из имени
export const getInitials = (name: string | undefined | null): string => {
  if (!name || name === 'undefined' || name === 'null' || name === '') return 'U';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Форматирование времени
export const formatTime = (timeString: string): string => {
  // timeString может быть в формате "14:00" или "14:00 - 17:00"
  return timeString;
};

// Проверка, заполнено ли мероприятие
export const isEventFull = (maxAttendees: number | undefined, registeredCount: number): boolean => {
  if (maxAttendees === undefined) return false;
  return registeredCount >= maxAttendees;
};

// Получение процента заполнения
export const getEventCapacityPercent = (maxAttendees: number | undefined, registeredCount: number): number => {
  if (!maxAttendees) return 0;
  return Math.min(100, Math.round((registeredCount / maxAttendees) * 100));
};

// Сортировка мероприятий по дате (ближайшие первыми)
export const sortEventsByDate = (events: any[], ascending: boolean = true): any[] => {
  return [...events].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return ascending ? dateA - dateB : dateB - dateA;
  });
};

// Группировка мероприятий по месяцам
export const groupEventsByMonth = (events: any[]): Record<string, any[]> => {
  const grouped: Record<string, any[]> = {};
  
  events.forEach(event => {
    const monthKey = format(new Date(event.date), 'MMMM yyyy', { locale: ru });
    if (!grouped[monthKey]) {
      grouped[monthKey] = [];
    }
    grouped[monthKey].push(event);
  });
  
  return grouped;
};

// Валидация данных мероприятия
export const validateEventData = (data: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!data.title?.trim()) {
    errors.push('Название обязательно');
  }
  
  if (!data.description?.trim()) {
    errors.push('Описание обязательно');
  }
  
  if (!data.date) {
    errors.push('Дата обязательна');
  } else if (new Date(data.date) < new Date()) {
    errors.push('Дата не может быть в прошлом');
  }
  
  if (!data.time?.trim()) {
    errors.push('Время обязательно');
  }
  
  if (!data.isVirtual && !data.location?.trim()) {
    errors.push('Место проведения обязательно');
  }
  
  return { isValid: errors.length === 0, errors };
};