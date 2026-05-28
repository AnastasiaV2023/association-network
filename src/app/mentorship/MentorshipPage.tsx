import { format } from 'date-fns';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle,
  Clock,
  Edit,
  FileText,
  GraduationCap,
  Star,
  Trash2,
  UserPlus,
  Users,
  Video
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { MenteeDashboard } from './MenteeDashboard';
import { MentorDashboard } from './MentorDashboard';
import { MentorRegistrationForm } from './MentorRegistrationForm';
import { MentorshipModule } from './MentorshipModule';
import { SessionsList } from './SessionsList';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { mentors as mockMentors } from './data/mockMentor';
import { useAppSelector } from '../store/hooks';
import { mentorService } from './services/mentorService';
import type { Mentor } from './types';

export function MentorshipPage() {
  const { currentUser } = useAppSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [userApplication, setUserApplication] = useState<Mentor | null>(null);
  const [activeTab, setActiveTab] = useState('find-mentors');

  // Инициализация активной вкладки из URL
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'become-mentor') {
      setActiveTab('become-mentor');
    } else {
      setActiveTab('find-mentors');
    }
  }, [searchParams]);

  // Определяем, является ли пользователь ментором
  const isMentor = userApplication?.status === 'approved';

  // Основной эффект для загрузки данных
  useEffect(() => {
    const allApplications = mentorService.getApprovedMentors();
    
    const allMentors: Mentor[] = [...mockMentors];
    
    allApplications.forEach((app: Mentor) => {
      if (!allMentors.some(m => m.mentorId === app.mentorId)) {
        allMentors.push(app);
      }
    });
    
    setMentors(allMentors);
    
    if (currentUser) {
      const apps = mentorService.getApplicationsByUser(currentUser.id);
      setUserApplication(apps[0] || null);
    }
  }, [currentUser, refreshKey]);

  const handleMentorRegistered = () => {
    setRefreshKey(prev => prev + 1);
    setShowRegistrationForm(false);
    setTimeout(() => {
      setActiveTab('become-mentor');
      setSearchParams({ tab: 'become-mentor' });
      toast.success('Заявка отправлена! Ожидайте рассмотрения.');
    }, 300);
  };

  const handleApplicationUpdated = () => {
    setRefreshKey(prev => prev + 1);
    setShowRegistrationForm(false);
    setTimeout(() => {
      if (currentUser) {
        const apps = mentorService.getApplicationsByUser(currentUser.id);
        setUserApplication(apps[0] || null);
      }
    }, 100);
  };

  const handleDeleteApplication = () => {
    if (!userApplication) return;
    
    const result = mentorService.deleteApplication(userApplication.id);
    
    if (result.success) {
      toast.success('Заявка удалена');
      setUserApplication(null);
      setRefreshKey(prev => prev + 1);
      setShowRegistrationForm(false);
    } else {
      toast.error(result.error || 'Не удалось удалить заявку');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          Менторство выпускников
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Соединяем опытных выпускников с начинающими специалистами для карьерного роста и развития
        </p>
      </div>

      {currentUser ? (
        isMentor ? (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">Панель менторства</h2>
              <p className="text-gray-500">Управляйте вашим менторством</p>
            </div>
            
            <Tabs defaultValue="mentor-dashboard" className="w-full">
              <TabsList className="grid w-full grid-cols-5 gap-2 bg-gray-100 p-1 rounded-2xl">
                <TabsTrigger value="find-mentors" className="rounded-xl data-[state=active]:bg-white">
                  <GraduationCap className="size-4 mr-2" />
                  Найти менторов
                </TabsTrigger>
                <TabsTrigger value="mentor-dashboard" className="rounded-xl data-[state=active]:bg-white">
                  <Users className="size-4 mr-2" />
                  Мои ученики
                </TabsTrigger>
                <TabsTrigger value="sessions" className="rounded-xl data-[state=active]:bg-white">
                  <Video className="size-4 mr-2" />
                  Сессии
                </TabsTrigger>
                <TabsTrigger value="my-applications" className="rounded-xl data-[state=active]:bg-white">
                  <FileText className="size-4 mr-2" />
                  Мои заявки
                </TabsTrigger>
                <TabsTrigger value="my-profile" className="rounded-xl data-[state=active]:bg-white">
                  <UserPlus className="size-4 mr-2" />
                  Моя анкета
                </TabsTrigger>
              </TabsList>

              <TabsContent value="mentor-dashboard" className="mt-6">
                <MentorDashboard mentorId={currentUser.id} />
              </TabsContent>

              <TabsContent value="sessions" className="mt-6">
                <SessionsList userId={currentUser.id} role="mentor" />
              </TabsContent>

              <TabsContent value="my-applications" className="mt-6">
                <MenteeDashboard 
                  menteeId={currentUser.id} 
                  onApplicationUpdated={handleApplicationUpdated}
                  key={refreshKey}
                />
              </TabsContent>

              <TabsContent value="my-profile" className="mt-6">
                {showRegistrationForm ? (
                  <MentorRegistrationForm 
                    onMentorRegistered={handleMentorRegistered}
                    onCancel={() => {
                      setShowRegistrationForm(false);
                      setRefreshKey(prev => prev + 1);
                    }}
                    existingApplication={userApplication}
                    onApplicationUpdated={handleApplicationUpdated}
                  />
                ) : userApplication ? (
                  <div className="space-y-6">
                    <Card className={`rounded-2xl overflow-hidden border-2 ${
                      userApplication.status === 'approved' ? 'border-green-200' :
                      userApplication.status === 'pending' ? 'border-emerald-200' :
                      'border-gray-200'
                    }`}>
                      <CardHeader className={`border-b ${
                        userApplication.status === 'approved' ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' :
                        userApplication.status === 'pending' ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200' :
                        'bg-gradient-to-r from-gray-50 to-emerald-50 border-gray-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {userApplication.status === 'approved' ? (
                              <CheckCircle className="size-6 text-green-600" />
                            ) : userApplication.status === 'pending' ? (
                              <Clock className="size-6 text-emerald-600" />
                            ) : (
                              <Clock className="size-6 text-emerald-700" />
                            )}
                            <CardTitle className="text-xl">Моя анкета ментора</CardTitle>
                          </div>
                          <Badge className={`px-3 py-1 ${
                            userApplication.status === 'approved' ? 'bg-green-100 text-green-700' :
                            userApplication.status === 'pending' ? 'bg-gray-100 text-gray-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {userApplication.status === 'approved' ? 'Одобрен' :
                             userApplication.status === 'pending' ? 'На рассмотрении' :
                             'Отклонён'}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <div className="space-y-6">
                          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                            <Avatar className="size-20 ring-4 ring-emerald-200">
                              <AvatarImage src={userApplication?.mentorAvatar} />
                              <AvatarFallback className="bg-emerald-500 text-white text-2xl">
                                {userApplication?.mentorName?.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-2xl">{userApplication?.mentorName}</h3>
                              <p className="text-gray-600 text-lg">{userApplication?.mentorTitle}</p>
                              <p className="text-gray-500">{userApplication?.mentorCompany}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 bg-gray-50 rounded-xl">
                              <div className="flex items-center gap-2 text-gray-500 mb-2">
                                <Briefcase className="size-4" />
                                <span className="text-sm font-medium">Должность</span>
                              </div>
                              <p className="font-medium">{userApplication?.mentorTitle}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-xl">
                              <div className="flex items-center gap-2 text-gray-500 mb-2">
                                <Building2 className="size-4" />
                                <span className="text-sm font-medium">Компания</span>
                              </div>
                              <p className="font-medium">{userApplication?.mentorCompany}</p>
                            </div>
                          </div>

                          <div className="p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-2 text-gray-500 mb-3">
                              <Award className="size-4" />
                              <span className="text-sm font-medium">Области экспертизы</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {userApplication?.expertise?.map((skill, idx) => (
                                <Badge key={idx} className="bg-emerald-100 text-emerald-700 px-3 py-1">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-2 text-gray-500 mb-3">
                              <Users className="size-4" />
                              <span className="text-sm font-medium">О себе</span>
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                              {userApplication?.bio}
                            </p>
                          </div>

                          <div className="p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-2 text-gray-500 mb-3">
                              <Calendar className="size-4" />
                              <span className="text-sm font-medium">Доступность</span>
                            </div>
                            <p className="text-gray-700">{userApplication?.availability || 'Не указано'}</p>
                          </div>

                          {userApplication.status === 'approved' && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-green-50 rounded-xl">
                              <div className="text-center">
                                <p className="text-2xl font-bold text-green-700">{userApplication.mentees || 0}</p>
                                <p className="text-xs text-green-600">Ученики</p>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-bold text-green-700">{userApplication.rating?.toFixed(1) || '—'}</p>
                                <p className="text-xs text-green-600">Рейтинг</p>
                              </div>
                              <div className="text-center">
                                <p className="text-2xl font-bold text-green-700">
                                  {format(new Date(userApplication.approvedAt || userApplication.appliedAt), 'dd.MM.yyyy')}
                                </p>
                                <p className="text-xs text-green-600">Одобрен</p>
                              </div>
                            </div>
                          )}

                          <div className="flex gap-3 pt-4 border-t">
                            <Button 
                              onClick={() => setShowRegistrationForm(true)}
                              className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                            >
                              <Edit className="size-4 mr-2" />
                              Редактировать анкету
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={handleDeleteApplication}
                              className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                              <Trash2 className="size-4 mr-2" />
                              Удалить анкету
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <Card className="rounded-2xl text-center py-12">
                    <CardContent>
                      <Users className="size-16 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-xl font-semibold mb-2">Анкета не найдена</h3>
                      <p className="text-gray-500 mb-4">
                        У вас нет анкеты ментора. Подайте заявку, чтобы стать ментором.
                      </p>
                      <Button onClick={() => setShowRegistrationForm(true)}>
                        Подать заявку
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="find-mentors" className="mt-6">
                <MentorshipModule mentors={mentors} />
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4 gap-2 bg-gray-100 p-1 rounded-2xl">
              <TabsTrigger value="find-mentors" className="rounded-xl data-[state=active]:bg-white">
                <GraduationCap className="size-4 mr-2" />
                Найти менторов
              </TabsTrigger>
              <TabsTrigger value="sessions" className="rounded-xl data-[state=active]:bg-white">
                <Video className="size-4 mr-2" />
                Сессии
              </TabsTrigger>
              <TabsTrigger value="my-applications" className="rounded-xl data-[state=active]:bg-white">
                <FileText className="size-4 mr-2" />
                Мои заявки
              </TabsTrigger>
              <TabsTrigger value="become-mentor" className="rounded-xl data-[state=active]:bg-white">
                <UserPlus className="size-4 mr-2" />
                Стать ментором
              </TabsTrigger>
            </TabsList>

            <TabsContent value="find-mentors" className="mt-6">
              <MentorshipModule mentors={mentors} />
            </TabsContent>

            <TabsContent value="sessions" className="mt-6">
              <SessionsList userId={currentUser.id} role="mentee" />
            </TabsContent>

            <TabsContent value="my-applications" className="mt-6">
              <MenteeDashboard 
                menteeId={currentUser.id} 
                onApplicationUpdated={handleApplicationUpdated}
                key={refreshKey}
              />
            </TabsContent>

            <TabsContent value="become-mentor" className="mt-6">
              {showRegistrationForm ? (
                <MentorRegistrationForm 
                  onMentorRegistered={handleMentorRegistered}
                  onCancel={() => {
                    setShowRegistrationForm(false);
                    setRefreshKey(prev => prev + 1);
                  }}
                  existingApplication={userApplication}
                  onApplicationUpdated={handleApplicationUpdated}
                />
              ) : userApplication && userApplication.status === 'pending' ? (
                <Card className="rounded-2xl overflow-hidden border-2 border-emerald-200">
                  <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Clock className="size-6 text-emerald-600" />
                        <CardTitle className="text-xl">Моя заявка на статус ментора</CardTitle>
                      </div>
                      <Badge className="bg-gray-100 text-gray-700 px-3 py-1">
                        <Clock className="size-3 mr-1" />
                        На рассмотрении
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex gap-3 pt-4 border-t">
                      <Button 
                        onClick={() => setShowRegistrationForm(true)}
                        className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500"
                      >
                        <Edit className="size-4 mr-2" />
                        Редактировать заявку
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handleDeleteApplication}
                        className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4 mr-2" />
                        Удалить заявку
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : userApplication && userApplication.status === 'approved' ? (
                <Card className="rounded-2xl text-center py-12">
                  <CardContent>
                    <CheckCircle className="size-16 mx-auto mb-4 text-green-600" />
                    <h3 className="text-xl font-semibold mb-2">Вы ментор!</h3>
                    <p className="text-gray-500 mb-4">Поздравляем! Вы уже в каталоге менторов.</p>
                    <Button onClick={() => window.location.reload()}>Обновить страницу</Button>
                  </CardContent>
                </Card>
              ) : userApplication && userApplication.status === 'rejected' ? (
                <Card className="rounded-2xl overflow-hidden border-2 border-gray-200">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-emerald-50 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <Clock className="size-6 text-emerald-700" />
                      <CardTitle className="text-xl">Заявка отклонена</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    {userApplication.rejectionReason && (
                      <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                        <p className="text-gray-700">{userApplication.rejectionReason}</p>
                      </div>
                    )}
                    <Button 
                      onClick={() => setShowRegistrationForm(true)}
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-500"
                    >
                      <UserPlus className="size-4 mr-2" />
                      Подать новую заявку
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  <Card className="rounded-2xl">
                    <CardHeader>
                      <CardTitle>Почему стоит стать ментором?</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="text-center">
                          <div className="bg-emerald-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                            <Users className="size-6 text-emerald-600" />
                          </div>
                          <h3 className="font-semibold mb-2">Развитие лидерских качеств</h3>
                          <p className="text-sm text-gray-500">Научитесь эффективно передавать знания</p>
                        </div>
                        <div className="text-center">
                          <div className="bg-emerald-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                            <Calendar className="size-6 text-emerald-600" />
                          </div>
                          <h3 className="font-semibold mb-2">Гибкий график</h3>
                          <p className="text-sm text-gray-500">Вы сами определяете время встреч</p>
                        </div>
                        <div className="text-center">
                          <div className="bg-emerald-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                            <Star className="size-6 text-emerald-600" />
                          </div>
                          <h3 className="font-semibold mb-2">Расширение сети контактов</h3>
                          <p className="text-sm text-gray-500">Познакомьтесь с талантливыми специалистами</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <div className="text-center">
                    <Button 
                      size="lg" 
                      onClick={() => setShowRegistrationForm(true)}
                      className="rounded-xl px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500"
                    >
                      <UserPlus className="size-5 mr-2" />
                      Подать заявку на менторство
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )
      ) : (
        <>
          <Tabs defaultValue="find-mentors" className="w-full">
            <TabsContent value="find-mentors" className="mt-6">
              <MentorshipModule mentors={mentors} />
            </TabsContent>
          </Tabs>
          <div className="text-center py-4 mt-8">
            <p className="text-gray-500">
              Чтобы подать заявку на менторство или оставить заявку ментору,{' '}
              <Button variant="link" onClick={() => window.location.href = '/login'} className="text-emerald-600 p-0 h-auto font-semibold">
                войдите в систему
              </Button>
            </p>
          </div>
        </>
      )}
    </div>
  );
}