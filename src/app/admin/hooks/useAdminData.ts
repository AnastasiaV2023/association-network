import { useState, useCallback } from 'react';
import { authService, User, UserRole } from '../../profile/services/auth';
import { mentorService } from '../../mentorship/services/mentorService';
import { alumni } from '../../alumni/data/mockAlumni';
import { vacancies as mockVacancies } from '../../vacancy/data/mockVacancy';
import { Post } from '../../post/types';
import { mockEvents } from '../../events/data/mockEvents';
import { postsService } from '../../post/services/postsService';
import { vacancyStorageService } from '../../vacancy/services/vacancyStorageService';
import { employerService, EmployerApplication } from '../../vacancy/services/employerService';
import { userEventsService } from '../../events/services/userEventsService';
import { toast } from 'sonner';

export interface MentorApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  graduationYear: number;
  major: string;
  currentJob: string;
  company: string;
  experience: string;
  expertise: string[];
  bio: string;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  revokedAt?: string;
}

export function useAdminData() {
  const [loading, setLoading] = useState({
    initial: true,
    users: false,
    vacancies: false,
    mentorApps: false,
    employerApps: false,
  });

  const [users, setUsers] = useState<User[]>([]);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [mentorApplications, setMentorApplications] = useState<MentorApplication[]>([]);
  const [employerApplications, setEmployerApplications] = useState<EmployerApplication[]>([]);
  const [events, setEvents] = useState(mockEvents);
  const [posts, setPosts] = useState<Post[]>([]);

  // Загрузка пользователей
  const loadUsers = useCallback(async () => {
    setLoading(prev => ({ ...prev, users: true }));
    try {
      const allUsers = authService.getAllUsers() || [];
      const mockUsers = alumni.map(alum => ({
        id: alum.id,
        email: alum.email || `${alum.name.toLowerCase().replace(' ', '.')}@example.com`,
        name: alum.name,
        role: alum.isMentor ? 'Mentor' as UserRole : 'Alumni' as UserRole,
        roles: alum.isMentor ? ['Mentor'] : [],
        avatar: alum.avatar,
        graduationYear: alum.graduationYear,
        major: alum.major,
        title: alum.title,
        company: alum.company,
        location: alum.location,
        bio: alum.bio,
        skills: alum.skills || [],
        interests: alum.interests || [],
        isActive: true,
        createdAt: new Date('2020-01-01'),
      } as User));
      const existingIds = new Set(allUsers.map(u => u.id));
      setUsers([...allUsers, ...mockUsers.filter(m => !existingIds.has(m.id))]);
    } catch (error) {
      toast.error('Не удалось загрузить пользователей');
    } finally {
      setLoading(prev => ({ ...prev, users: false }));
    }
  }, []);

  // Загрузка вакансий
  const loadVacancies = useCallback(async () => {
    setLoading(prev => ({ ...prev, vacancies: true }));
    try {
      const stored = vacancyStorageService.getAllVacancies() || [];
      const mock = mockVacancies.map(v => ({ ...v, isActive: true, status: 'approved' }));
      const existingIds = new Set(stored.map(v => v.id));
      setVacancies([...stored, ...mock.filter(m => !existingIds.has(m.id))]);
    } catch (error) {
      toast.error('Не удалось загрузить вакансии');
    } finally {
      setLoading(prev => ({ ...prev, vacancies: false }));
    }
  }, []);

  // Загрузка заявок на менторство
  const loadMentorApplications = useCallback(async () => {
    setLoading(prev => ({ ...prev, mentorApps: true }));
    try {
      const enrich = (app: any, status: string): MentorApplication => ({
        id: app.id,
        userId: app.userId || app.mentorId || '',
        userName: app.userName || app.mentorName || 'Пользователь',
        userEmail: app.userEmail || app.mentorEmail || '',
        graduationYear: app.graduationYear || 0,
        major: app.major || '',
        currentJob: app.currentJob || app.mentorTitle || '',
        company: app.company || app.mentorCompany || '',
        experience: app.experience || '',
        expertise: app.expertise || [],
        bio: app.bio || '',
        motivation: app.motivation || '',
        status: status as any,
        submittedAt: app.submittedAt || app.appliedAt || new Date().toISOString(),
        reviewedAt: app.reviewedAt,
        reviewedBy: app.reviewedBy,
        rejectionReason: app.rejectionReason,
        revokedAt: app.revokedAt,
      });
      
      const pending = (mentorService.getPendingApplications() || []).map((a: any) => enrich(a, 'pending'));
      const approved = (mentorService.getApprovedMentors() || []).map((a: any) => enrich(a, 'approved'));
      const rejected = (mentorService.getAllMentors() || [])
        .filter((m: any) => m.status === 'rejected')
        .map((a: any) => enrich(a, 'rejected'));
      
      setMentorApplications([...pending, ...approved, ...rejected]);
    } catch (error) {
      toast.error('Не удалось загрузить заявки на менторство');
    } finally {
      setLoading(prev => ({ ...prev, mentorApps: false }));
    }
  }, []);

  // Загрузка заявок работодателей
  const loadEmployerApplications = useCallback(async () => {
    setLoading(prev => ({ ...prev, employerApps: true }));
    try {
      setEmployerApplications(employerService.getAllApplications() || []);
    } catch (error) {
      toast.error('Не удалось загрузить заявки работодателей');
    } finally {
      setLoading(prev => ({ ...prev, employerApps: false }));
    }
  }, []);

  // Загрузка мероприятий и постов
  const loadEvents = useCallback(async () => {
    try {
      const allEvents = userEventsService.getAllEvents();
      setEvents(allEvents);
    } catch (error) {
      toast.error('Не удалось загрузить мероприятия');
    }
  }, []);

  const loadPosts = useCallback(async () => {
    try {
      setPosts(postsService.getAllPosts() || []);
    } catch (error) {
      toast.error('Не удалось загрузить посты');
    }
  }, []);

  // Загрузка всех данных
  const loadAll = useCallback(async () => {
    setLoading(prev => ({ ...prev, initial: true }));
    await Promise.all([
      loadUsers(),
      loadVacancies(),
      loadMentorApplications(),
      loadEmployerApplications(),
      loadEvents(),
      loadPosts(),
    ]);
    setLoading(prev => ({ ...prev, initial: false }));
  }, [loadUsers, loadVacancies, loadMentorApplications, loadEmployerApplications, loadEvents, loadPosts]);

  // Обновление конкретной секции
  const refreshSection = useCallback((section: string) => {
    switch (section) {
      case 'users': loadUsers(); break;
      case 'vacancies': loadVacancies(); break;
      case 'mentorApps': loadMentorApplications(); break;
      case 'employerApps': loadEmployerApplications(); break;
      case 'events': loadEvents(); break;
      case 'posts': loadPosts(); break;
      default: loadAll();
    }
  }, [loadUsers, loadVacancies, loadMentorApplications, loadEmployerApplications, loadEvents, loadPosts, loadAll]);

  return {
    loading,
    users, setUsers,
    vacancies, setVacancies,
    mentorApplications, setMentorApplications,
    employerApplications, setEmployerApplications,
    events, setEvents,
    posts, setPosts,
    loadAll,
    refreshSection,
  };
}