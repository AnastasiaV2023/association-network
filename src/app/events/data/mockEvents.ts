import { EventType } from '../types';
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

export const mockEvents: AlumniEvent[] = [
  {
    id: '1',
    title: 'Ежегодная встреча выпускников 2026',
    description: 'Присоединяйтесь к главному событию года! Встреча с однокурсниками, нетворкинг с выпускниками разных лет и празднование наших общих достижений.',
    date: new Date(2026, 5, 15, 18, 0),
    endDate: new Date(2026, 5, 15, 23, 0),
    time: '18:00 - 23:00',
    location: 'Главный зал, Дом выпускников, Москва',
    type: 'Встреча выпускников',
    organizer: 'Ассоциация выпускников',
    maxAttendees: 500,
    registeredCount: 234,
    isVirtual: false,
    tags: ['Встреча выпускников', 'Нетворкинг', 'Фуршет', 'Все курсы'],
  },
  {
    id: '2',
    title: 'IT-карьера: как попасть в AI',
    description: 'Эксперты из VK, Яндекса и Ozon расскажут о карьерных возможностях в сфере искусственного интеллекта.',
    date: new Date(2026, 2, 5, 14, 0),
    endDate: new Date(2026, 2, 5, 17, 0),
    time: '14:00 - 17:00',
    location: 'Онлайн',
    type: 'Воркшоп',
    organizer: 'Михаил Кузнецов',
    maxAttendees: 100,
    registeredCount: 78,
    isVirtual: true,
    meetingLink: 'https://telemost.yandex.ru/j/example',
    tags: ['IT', 'Искусственный интеллект', 'Карьера', 'Онлайн'],
  },
  {
    id: '3',
    title: 'Митап предпринимателей',
    description: 'Неформальная встреча выпускников-основателей стартапов и бизнес-лидеров.',
    date: new Date(2026, 2, 20, 18, 30),
    endDate: new Date(2026, 2, 20, 21, 0),
    time: '18:30 - 21:00',
    location: 'Бизнес-инкубатор НИУ ВШЭ, ул. Мясницкая, 20',
    type: 'Нетворкинг',
    organizer: 'Игорь Морозов',
    maxAttendees: 75,
    registeredCount: 45,
    isVirtual: false,
    tags: ['Бизнес', 'Стартапы', 'Инвестиции', 'Нетворкинг'],
  },
  {
    id: '4',
    title: 'Женщины в лидерстве',
    description: 'Вдохновляющая дискуссия с успешными женщинами-руководителями из числа выпускниц.',
    date: new Date(2026, 3, 8, 12, 0),
    endDate: new Date(2026, 3, 8, 14, 0),
    time: '12:00 - 14:00',
    location: 'Онлайн',
    type: 'Карьера',
    organizer: 'Александра Смирнова',
    maxAttendees: 200,
    registeredCount: 156,
    isVirtual: true,
    meetingLink: 'https://telemost.yandex.ru/j/example',
    tags: ['Лидерство', 'Женщины в бизнесе', 'Карьера', 'Онлайн'],
  },
  {
    id: '5',
    title: 'Весенний турнир по гольфу',
    description: 'Ежегодный турнир выпускников в гольф-клубе "Пирогово".',
    date: new Date(2026, 3, 25, 8, 0),
    endDate: new Date(2026, 3, 25, 16, 0),
    time: '8:00 - 16:00',
    location: 'Гольф-клуб "Пирогово", Мытищинский район',
    type: 'Социальное',
    organizer: 'Спортивный клуб выпускников',
    maxAttendees: 80,
    registeredCount: 62,
    isVirtual: false,
    tags: ['Гольф', 'Спорт', 'Активный отдых', 'Нетворкинг'],
  },
  {
    id: '6',
    title: 'Мастер-класс по резюме и собеседованиям',
    description: 'HR-специалисты из крупных компаний разберут ваши резюме и помогут подготовиться к собеседованиям.',
    date: new Date(2026, 2, 28, 10, 0),
    endDate: new Date(2026, 2, 28, 15, 0),
    time: '10:00 - 15:00',
    location: 'Центр карьеры, каб. 201',
    type: 'Карьера',
    organizer: 'Елена Васильева',
    maxAttendees: 50,
    registeredCount: 38,
    isVirtual: false,
    tags: ['Карьера', 'Резюме', 'Собеседование', 'HR'],
  },
  {
    id: '7',
    title: 'Интенсив по Data Science',
    description: 'Однодневный интенсив: Python, SQL, визуализация данных.',
    date: new Date(2026, 4, 10, 9, 0),
    endDate: new Date(2026, 4, 10, 17, 0),
    time: '9:00 - 17:00',
    location: 'Технопарк "Сколково", Большой бульвар, 42',
    type: 'Воркшоп',
    organizer: 'Дмитрий Попов',
    maxAttendees: 30,
    registeredCount: 28,
    isVirtual: false,
    tags: ['Data Science', 'Python', 'Аналитика', 'Обучение'],
  },
  {
    id: '8',
    title: 'Выпуск 2016 - 10 лет!',
    description: 'Десять лет после окончания университета! Экскурсия по кампусу, встреча с преподавателями.',
    date: new Date(2026, 5, 1, 15, 0),
    endDate: new Date(2026, 5, 1, 22, 0),
    time: '15:00 - 22:00',
    location: 'Главный корпус и Дом выпускников',
    type: 'Встреча выпускников',
    organizer: 'Ассоциация выпускников',
    maxAttendees: 200,
    registeredCount: 87,
    isVirtual: false,
    tags: ['Встреча выпускников', '10 лет', 'Выпуск 2016', 'Ностальгия'],
  },
  {
    id: '9',
    title: 'Кофе-чат: Смена профессии',
    description: 'Неформальная онлайн-встреча для тех, кто задумывается о смене карьеры.',
    date: new Date(2026, 2, 22, 10, 0),
    endDate: new Date(2026, 2, 22, 11, 0),
    time: '10:00 - 11:00',
    location: 'Онлайн',
    type: 'Нетворкинг',
    organizer: 'Комитет по менторству',
    registeredCount: 24,
    isVirtual: true,
    meetingLink: 'https://telemost.yandex.ru/j/example',
    tags: ['Карьера', 'Онлайн', 'Нетворкинг', 'Смена профессии'],
  },
  {
    id: '10',
    title: 'День волонтера',
    description: 'Благотворительная акция в фонде "Нужна помощь".',
    date: new Date(2026, 4, 3, 9, 0),
    endDate: new Date(2026, 4, 3, 14, 0),
    time: '9:00 - 14:00',
    location: 'Фонд "Нужна помощь", ул. Добра, 45',
    type: 'Социальное',
    organizer: 'Волонтерское объединение выпускников',
    maxAttendees: 40,
    registeredCount: 31,
    isVirtual: false,
    tags: ['Волонтерство', 'Благотворительность', 'Помощь людям'],
  },
];