import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Users, Briefcase, Award, Calendar, MessageSquare, Loader2 } from 'lucide-react';
import { authService } from '../profile/services/auth';
import { useAdminData } from './hooks/useAdminData';
import { UsersSection } from './sections/UsersSection';
import { VacanciesSection } from './sections/VacanciesSection';
import { MentorshipSection } from './sections/MentorshipSection';
import { EventsSection } from './sections/EventsSection';
import { PostsSection } from './sections/PostsSection';

export function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users');
  
  const {
    loading,
    users,
    vacancies,
    mentorApplications,
    employerApplications,
    events,
    posts,
    loadAll,
    refreshSection,
  } = useAdminData();

  // Проверка прав и загрузка данных
  useEffect(() => {
    if (!authService.isAdmin()) {
      navigate('/feed');
      return;
    }
    loadAll();
  }, []);

  if (loading.initial) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="size-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold text-emerald-600">Панель управления</h1>
        <p className="text-gray-500">Управление пользователями, контентом и заявками</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex w-full gap-2 bg-gray-100 p-1 rounded-2xl">
          <TabsTrigger value="users" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <Users className="size-4 mr-2" />Пользователи
          </TabsTrigger>
          <TabsTrigger value="vacancies" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <Briefcase className="size-4 mr-2" />Вакансии
          </TabsTrigger>
          <TabsTrigger value="mentorship" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <Award className="size-4 mr-2" />Менторство
          </TabsTrigger>
          <TabsTrigger value="events" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <Calendar className="size-4 mr-2" />Мероприятия
          </TabsTrigger>
          <TabsTrigger value="posts" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <MessageSquare className="size-4 mr-2" />Посты
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-6">
          <UsersSection users={users} loading={loading.users} onRefresh={() => refreshSection('users')} />
        </TabsContent>

        <TabsContent value="vacancies" className="mt-6">
          <VacanciesSection 
            vacancies={vacancies} 
            employerApplications={employerApplications}
            loading={loading.vacancies || loading.employerApps} 
            onRefresh={(section) => refreshSection(section)} 
          />
        </TabsContent>

        <TabsContent value="mentorship" className="mt-6">
          <MentorshipSection 
            applications={mentorApplications} 
            loading={loading.mentorApps} 
            onRefresh={() => {
              refreshSection('mentorApps');
              refreshSection('users'); // Обновляем список пользователей для отображения бейджа "Ментор"
            }} 
          />
        </TabsContent>

        <TabsContent value="events" className="mt-6">
          <EventsSection events={events} onRefresh={() => refreshSection('events')} />
        </TabsContent>

        <TabsContent value="posts" className="mt-6">
          <PostsSection posts={posts} onRefresh={() => refreshSection('posts')} />
        </TabsContent>
      </Tabs>
    </div>
  );
}