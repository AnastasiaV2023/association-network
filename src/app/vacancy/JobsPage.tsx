import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { useAppSelector } from '../store/hooks';
import { VacanciesBoard } from './VacanciesBoard';
import { vacancyApplicationService } from './services/vacancyApplicationService';
import { employerService, EmployerApplication } from './services/employerService';
import { VacancyCreateForm } from './VacancyCreateForm';
import { vacancyService } from './services/vacancyService';
import { VacancyWithStatus, VacancyApplication } from './types';
import { EmployerDashboard } from './EmployerDashboard';
import { ApplicantDashboard } from './ApplicantDashboard';
import { InterviewList } from './InterviewList';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { MultiSelect } from '../components/ui/multi-select';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { getEmployerStatusColor, getStatusText } from '../config/helpers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import {
  Briefcase,
  FileText,
  TrendingUp,
  Building,
  Building2,
  Users,
  Clock,
  Edit,
  Trash2,
  Save,
  CheckCircle,
  UserPlus,
  X,
  PlusCircle,
  Award,
  MapPin,
  DollarSign,
  Mail,
  Search,
  Filter,
  Eye,
  Loader2,
  Video
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { vacancies as mockVacancies } from './data/mockVacancy';
import { Vacancy } from './types';

export function JobsPage() {
  const { currentUser } = useAppSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const [employerApplication, setEmployerApplication] = useState<EmployerApplication | undefined>(undefined);
  const [activeTab, setActiveTab] = useState('find-jobs');
  const [allVacancies, setAllVacancies] = useState<(Vacancy | VacancyWithStatus)[]>([]);
  const [showEmployerForm, setShowEmployerForm] = useState(false);
  const [showVacancyForm, setShowVacancyForm] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState<any>(null);
  
  // Search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);

  // Инициализация активной вкладки из URL
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'become-employer') {
      setActiveTab('become-employer');
    } else if (tab === 'my-employer-profile') {
      setActiveTab('my-employer-profile');
    } else if (tab === 'find-jobs') {
      setActiveTab('find-jobs');
    } else if (tab === 'my-applications') {
      setActiveTab('my-applications');
    } else if (tab === 'my-vacancies') {
      setActiveTab('my-vacancies');
    } else if (tab === 'applicants') {
      setActiveTab('applicants');
    } else if (tab === 'interviews') {
      setActiveTab('interviews');
    } else {
      setActiveTab('find-jobs');
    }
  }, [searchParams]);

  // Определяем, является ли пользователь работодателем
  const isEmployer = employerApplication?.status === 'approved';

  // Загрузка данных
  useEffect(() => {
    // Загружаем заявку на статус работодателя
    if (currentUser) {
      const userApplications = employerService.getEmployerApplications(currentUser.id);
      setEmployerApplication(userApplications[0] || undefined);
    }
    
    // Загружаем все вакансии (mock + одобренные работодатели + созданные вакансии)
    const approvedEmployers = employerService.getApprovedEmployers();
    const employerVacancies = approvedEmployers.flatMap(employer => 
      mockVacancies.map(v => ({
        ...v,
        employerId: employer.employerId,
        employerName: employer.companyName
      }))
    );
    // Загружаем одобренные вакансии из vacancyService (созданные пользователями)
    const userApprovedVacancies = vacancyService.getApprovedVacancies();
    const combined = [...mockVacancies, ...employerVacancies, ...userApprovedVacancies];
    setAllVacancies(combined);
  }, [currentUser, refreshKey]);

  const handleEmployerApplicationSubmitted = () => {
    setRefreshKey(prev => prev + 1);
    setShowEmployerForm(false);
    setTimeout(() => {
      if (currentUser) {
        const apps = employerService.getEmployerApplications(currentUser.id);
        setEmployerApplication(apps[0] || undefined);
      }
      // Остаёмся на вкладке become-employer, где будет показана заявка со статусом pending
      setActiveTab('become-employer');
      setSearchParams({ tab: 'become-employer' });
      toast.success('Заявка отправлена! Ожидайте рассмотрения.');
    }, 300);
  };

  const handleApplicationUpdated = () => {
    setRefreshKey(prev => prev + 1);
    setShowEmployerForm(false);
    setTimeout(() => {
      if (currentUser) {
        const apps = employerService.getEmployerApplications(currentUser.id);
        setEmployerApplication(apps[0] || undefined);
      }
    }, 100);
  };

  const handleDeleteEmployerApplication = () => {
    if (!employerApplication) return;
    
    const result = employerService.deleteApplication(employerApplication.id);
    
    if (result.success) {
      toast.success('Заявка удалена');
      setEmployerApplication(undefined);
      setRefreshKey(prev => prev + 1);
      setShowEmployerForm(false);
      setActiveTab('become-employer');
      setSearchParams({ tab: 'become-employer' });
    } else {
      toast.error(result.error || 'Не удалось удалить заявку');
    }
  };

  const handleVacancyCreated = () => {
    setRefreshKey(prev => prev + 1);
    setShowVacancyForm(false);
    setEditingVacancy(null);
  };

  const handleVacancyUpdated = () => {
    setRefreshKey(prev => prev + 1);
    setShowVacancyForm(false);
    setEditingVacancy(null);
  };

  const handleDeleteVacancyFromList = (vacancyId: string) => {
    const result = vacancyService.deleteVacancy(vacancyId);
    if (result.success) {
      toast.success('Вакансия удалена');
      setRefreshKey(prev => prev + 1);
    } else {
      toast.error(result.error || 'Не удалось удалить вакансию');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setSelectedLocations([]);
  };

  const hasActiveFilters = searchQuery || selectedTypes.length > 0 || selectedLocations.length > 0;

  // Unique values for filters
  const uniqueTypes = [...new Set(allVacancies.map(v => v.type))];
  const uniqueLocations = [...new Set(allVacancies.map(v => v.location))].sort();

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
          Вакансии выпускников
        </h1>
        <p className="text-xl text-emerald-800 mb-8 max-w-2xl mx-auto">
          Найдите работу своей мечты или разместите вакансию для талантливых выпускников
        </p>
      </div>

      {currentUser ? (
        isEmployer ? (
          // === РЕЖИМ РАБОТОДАТЕЛЯ ===
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-2">Панель работодателя</h2>
              <p className="text-gray-500">Управляйте вашими вакансиями и кандидатами</p>
            </div>
            
            <Tabs value={activeTab} onValueChange={(tab) => {
              setActiveTab(tab);
              setSearchParams({ tab });
            }} className="w-full">
              <TabsList className="grid w-full grid-cols-6 gap-2 bg-gray-100 p-1 rounded-2xl">
                <TabsTrigger value="find-jobs" className="rounded-2xl data-[state=active]:bg-white">
                  <Briefcase className="size-4 mr-2" />
                  Найти вакансии
                </TabsTrigger>
                <TabsTrigger value="applicants" className="rounded-2xl data-[state=active]:bg-white">
                  <Users className="size-4 mr-2" />
                  Кандидаты
                </TabsTrigger>
                <TabsTrigger value="my-vacancies" className="rounded-2xl data-[state=active]:bg-white">
                  <FileText className="size-4 mr-2" />
                  Мои вакансии
                </TabsTrigger>
                <TabsTrigger value="interviews" className="rounded-2xl data-[state=active]:bg-white">
                  <Video className="size-4 mr-2" />
                  Собеседования
                </TabsTrigger>
                <TabsTrigger value="my-applications" className="rounded-2xl data-[state=active]:bg-white">
                  <FileText className="size-4 mr-2" />
                  Мои отклики
                </TabsTrigger>
                <TabsTrigger value="my-employer-profile" className="rounded-2xl data-[state=active]:bg-white">
                  <Building className="size-4 mr-2" />
                  Моя анкета
                </TabsTrigger>
              </TabsList>

              <TabsContent value="find-jobs" className="mt-6 space-y-4">
                {/* Search and Filters Card */}
                <Card className="rounded-2xl">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                        <Input
                          placeholder="Поиск по названию или компании..."
                          className="pl-10 rounded-xl placeholder:text-emerald-700 placeholder:font-medium"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                            onClick={() => setSearchQuery('')}
                          >
                            <X className="size-3" />
                          </Button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-4">
                        <MultiSelect
                          options={uniqueTypes.map(type => ({ value: type, label: type }))}
                          selected={selectedTypes}
                          onChange={setSelectedTypes}
                          placeholder="Тип занятости"
                          className="w-[200px]"
                        />
                        <MultiSelect
                          options={uniqueLocations.map(location => ({ value: location, label: location }))}
                          selected={selectedLocations}
                          onChange={setSelectedLocations}
                          placeholder="Локация"
                          className="w-[200px]"
                        />
                        {hasActiveFilters && (
                          <Button variant="outline" onClick={clearFilters} className="rounded-xl">
                            <Filter className="size-4 mr-2" />
                            Сбросить фильтры
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <VacanciesBoard 
                  vacancies={allVacancies} 
                  searchQuery={searchQuery}
                  selectedTypes={selectedTypes}
                  selectedLocations={selectedLocations}
                  onApplicationSubmitted={() => setRefreshKey(prev => prev + 1)} 
                  key={refreshKey} 
                />
              </TabsContent>

              <TabsContent value="applicants" className="mt-6">
                <EmployerDashboard 
                  employerId={currentUser.id} 
                  key={refreshKey} 
                />
              </TabsContent>

              <TabsContent value="my-vacancies" className="mt-6">
                {showVacancyForm ? (
                  <VacancyCreateForm 
                    employerId={currentUser.id}
                    employerName={employerApplication?.companyName || currentUser.name || ''}
                    postedBy={currentUser.name || currentUser.id}
                    existingVacancy={editingVacancy}
                    onSuccess={editingVacancy ? handleVacancyUpdated : handleVacancyCreated}
                    onCancel={() => {
                      setShowVacancyForm(false);
                      setEditingVacancy(null);
                    }}
                  />
                ) : (
                  <EmployerVacanciesList 
                    employerId={currentUser.id}
                    onEdit={(vacancy) => {
                      setEditingVacancy(vacancy);
                      setShowVacancyForm(true);
                    }}
                    onDelete={handleDeleteVacancyFromList}
                    onCreate={() => {
                      setEditingVacancy(null);
                      setShowVacancyForm(true);
                    }}
                    refreshKey={refreshKey}
                  />
                )}
              </TabsContent>

              <TabsContent value="interviews" className="mt-6">
                <InterviewList userId={currentUser.id} role="employer" />
              </TabsContent>

              <TabsContent value="my-applications" className="mt-6">
                <ApplicantDashboard 
                  applicantId={currentUser.id} 
                  onApplicationUpdated={() => setRefreshKey(prev => prev + 1)}
                  key={refreshKey}
                />
              </TabsContent>

              <TabsContent value="my-employer-profile" className="mt-6">
                {showEmployerForm ? (
                  <EmployerRegistrationForm 
                    onMentorRegistered={handleEmployerApplicationSubmitted}
                    onCancel={() => {
                      setShowEmployerForm(false);
                      setRefreshKey(prev => prev + 1);
                    }}
                    existingApplication={employerApplication}
                    onApplicationUpdated={handleApplicationUpdated}
                  />
                ) : employerApplication ? (
                  <EmployerProfileCard 
                    employerApplication={employerApplication}
                    onEdit={() => setShowEmployerForm(true)}
                    onDelete={handleDeleteEmployerApplication}
                  />
                ) : (
                  <Card className="rounded-2xl text-center py-12">
                    <CardContent>
                      <Building2 className="size-16 mx-auto mb-4 text-gray-300" />
                      <h3 className="text-xl font-semibold mb-2">Анкета не найдена</h3>
                      <p className="text-gray-500 mb-4">
                        У вас нет анкеты работодателя. Подайте заявку, чтобы стать работодателем.
                      </p>
                      <Button onClick={() => {
                        setShowEmployerForm(true);
                        setActiveTab('my-employer-profile');
                      }}>
                        Подать заявку
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          // === РЕЖИМ ОБЫЧНОГО ПОЛЬЗОВАТЕЛЯ ===
          <Tabs value={activeTab} onValueChange={(tab) => {
            setActiveTab(tab);
            setSearchParams({ tab });
          }} className="w-full">
            <TabsList className="grid w-full grid-cols-4 gap-2 bg-gray-100 p-1 rounded-2xl">
              <TabsTrigger value="find-jobs" className="rounded-xl data-[state=active]:bg-white">
                <Briefcase className="size-4 mr-2" />
                Найти вакансии
              </TabsTrigger>
              <TabsTrigger value="interviews" className="rounded-xl data-[state=active]:bg-white">
                <Video className="size-4 mr-2" />
                Собеседования
              </TabsTrigger>
              <TabsTrigger value="my-applications" className="rounded-xl data-[state=active]:bg-white">
                <FileText className="size-4 mr-2" />
                Мои отклики
              </TabsTrigger>
              <TabsTrigger value="become-employer" className="rounded-xl data-[state=active]:bg-white">
                <UserPlus className="size-4 mr-2" />
                Стать работодателем
              </TabsTrigger>
            </TabsList>

            <TabsContent value="find-jobs" className="mt-6 space-y-4">
              {/* Search and Filters Card */}
              <Card className="rounded-2xl">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                      <Input
                        placeholder="Поиск по названию или компании..."
                        className="pl-10 rounded-xl placeholder:text-emerald-700 placeholder:font-medium"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      {searchQuery && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                          onClick={() => setSearchQuery('')}
                        >
                          <X className="size-3" />
                        </Button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-4">
                      <MultiSelect
                        options={uniqueTypes.map(type => ({ value: type, label: type }))}
                        selected={selectedTypes}
                        onChange={setSelectedTypes}
                        placeholder="Тип занятости"
                        className="w-[200px]"
                      />
                      <MultiSelect
                        options={uniqueLocations.map(location => ({ value: location, label: location }))}
                        selected={selectedLocations}
                        onChange={setSelectedLocations}
                        placeholder="Локация"
                        className="w-[200px]"
                      />
                      {hasActiveFilters && (
                        <Button variant="outline" onClick={clearFilters} className="rounded-xl">
                          <Filter className="size-4 mr-2" />
                          Сбросить фильтры
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <VacanciesBoard 
                vacancies={allVacancies} 
                searchQuery={searchQuery}
                selectedTypes={selectedTypes}
                selectedLocations={selectedLocations}
                onApplicationSubmitted={() => setRefreshKey(prev => prev + 1)} 
                key={refreshKey} 
              />
            </TabsContent>

            <TabsContent value="interviews" className="mt-6">
              <InterviewList userId={currentUser.id} role="applicant" />
            </TabsContent>

            <TabsContent value="my-applications" className="mt-6">
              <ApplicantDashboard 
                applicantId={currentUser.id} 
                onApplicationUpdated={() => setRefreshKey(prev => prev + 1)}
                key={refreshKey}
              />
            </TabsContent>

            <TabsContent value="become-employer" className="mt-6">
              {showEmployerForm ? (
                <EmployerRegistrationForm 
                  onMentorRegistered={handleEmployerApplicationSubmitted}
                  onCancel={() => {
                    setShowEmployerForm(false);
                    setRefreshKey(prev => prev + 1);
                  }}
                  existingApplication={employerApplication}
                  onApplicationUpdated={handleApplicationUpdated}
                />
              ) : employerApplication && employerApplication.status === 'pending' ? (
                <Card className="rounded-2xl overflow-hidden border-2 border-emerald-200">
                  <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Clock className="size-6 text-emerald-600" />
                        <CardTitle className="text-xl">Моя заявка на статус работодателя</CardTitle>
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
                        onClick={() => setShowEmployerForm(true)}
                        className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500"
                      >
                        <Edit className="size-4 mr-2" />
                        Редактировать заявку
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handleDeleteEmployerApplication}
                        className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4 mr-2" />
                        Удалить заявку
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : employerApplication && employerApplication.status === 'approved' ? (
                <Card className="rounded-2xl text-center py-12">
                  <CardContent>
                    <CheckCircle className="size-16 mx-auto mb-4 text-green-600" />
                    <h3 className="text-xl font-semibold mb-2">Вы работодатель!</h3>
                    <p className="text-gray-500 mb-4">
                      Поздравляем! Ваша заявка одобрена.
                    </p>
                    <Button onClick={() => window.location.reload()}>Обновить страницу</Button>
                  </CardContent>
                </Card>
              ) : employerApplication && employerApplication.status === 'rejected' ? (
                <Card className="rounded-2xl overflow-hidden border-2 border-emerald-200">
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-emerald-50 border-b border-emerald-200">
                    <div className="flex items-center gap-3">
                      <Clock className="size-6 text-emerald-700" />
                      <CardTitle className="text-xl">Заявка отклонена</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-4">
                    {employerApplication.rejectionReason && (
                      <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <p className="text-emerald-700">{employerApplication.rejectionReason}</p>
                      </div>
                    )}
                    <Button 
                      onClick={() => setShowEmployerForm(true)}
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
                      <CardTitle>Почему стоит стать работодателем?</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-6">
                        <div className="text-center">
                          <div className="bg-emerald-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                            <Users className="size-6 text-emerald-600" />
                          </div>
                          <h3 className="font-semibold mb-2">Доступ к талантам</h3>
                          <p className="text-sm text-gray-500">Найдите лучших выпускников для вашей компании</p>
                        </div>
                        <div className="text-center">
                          <div className="bg-emerald-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                            <Building2 className="size-6 text-emerald-600" />
                          </div>
                          <h3 className="font-semibold mb-2">Бренд работодателя</h3>
                          <p className="text-sm text-gray-500">Расскажите о вашей компании и вакансиях</p>
                        </div>
                        <div className="text-center">
                          <div className="bg-emerald-100 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                            <TrendingUp className="size-6 text-emerald-600" />
                          </div>
                          <h3 className="font-semibold mb-2">Эффективный поиск</h3>
                          <p className="text-sm text-gray-500">Получайте отклики напрямую от кандидатов</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <div className="text-center">
                    <Button 
                      size="lg" 
                      onClick={() => setShowEmployerForm(true)}
                      className="rounded-xl px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-500"
                    >
                      <UserPlus className="size-5 mr-2" />
                      Подать заявку на статус работодателя
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        )
      ) : (
        // === НЕАВТОРИЗОВАННЫЙ ПОЛЬЗОВАТЕЛЬ ===
        <div className="space-y-6">
          {/* Search and Filters */}
          <Card className="rounded-2xl">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                  <Input
                    placeholder="Поиск по названию или компании..."
                    className="pl-10 rounded-xl placeholder:text-emerald-700 placeholder:font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                      onClick={() => setSearchQuery('')}
                    >
                      <X className="size-3" />
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap gap-4">
                  <MultiSelect
                    options={uniqueTypes.map(type => ({ value: type, label: type }))}
                    selected={selectedTypes}
                    onChange={setSelectedTypes}
                    placeholder="Тип занятости"
                    className="w-[200px]"
                  />
                  <MultiSelect
                    options={uniqueLocations.map(location => ({ value: location, label: location }))}
                    selected={selectedLocations}
                    onChange={setSelectedLocations}
                    placeholder="Локация"
                    className="w-[200px]"
                  />
                  {hasActiveFilters && (
                    <Button variant="outline" onClick={clearFilters} className="rounded-xl">
                      <Filter className="size-4 mr-2" />
                      Сбросить фильтры
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <VacanciesBoard 
            vacancies={allVacancies} 
            searchQuery={searchQuery}
            selectedTypes={selectedTypes}
            selectedLocations={selectedLocations}
            onApplicationSubmitted={() => {}} 
          />

          <div className="text-center py-4">
            <p className="text-gray-500">
              Чтобы откликнуться на вакансию или разместить свою,{' '}
              <Button variant="link" onClick={() => window.location.href = '/login'} className="text-emerald-600 p-0 h-auto font-semibold">
                войдите в систему
              </Button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// === КОМПОНЕНТ КАРТОЧКИ ПРОФИЛЯ РАБОТОДАТЕЛЯ ===
function EmployerProfileCard({
  employerApplication,
  onEdit,
  onDelete
}: {
  employerApplication: EmployerApplication;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="space-y-6">
      <Card className={`rounded-2xl overflow-hidden border-2 ${
        employerApplication.status === 'approved' ? 'border-green-200' :
        employerApplication.status === 'pending' ? 'border-emerald-200' :
        'border-emerald-200'
      }`}>
        <CardHeader className={`border-b ${
          employerApplication.status === 'approved' ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' :
          employerApplication.status === 'pending' ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200' :
          'bg-gradient-to-r from-gray-50 to-emerald-50 border-emerald-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {employerApplication.status === 'approved' ? (
                <CheckCircle className="size-6 text-green-600" />
              ) : employerApplication.status === 'pending' ? (
                <Clock className="size-6 text-emerald-600" />
              ) : (
                <Clock className="size-6 text-emerald-700" />
              )}
              <CardTitle className="text-xl">Моя анкета работодателя</CardTitle>
            </div>
            <Badge className={`px-3 py-1 ${
              employerApplication.status === 'approved' ? 'bg-green-100 text-green-700' :
              employerApplication.status === 'pending' ? 'bg-gray-100 text-gray-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {employerApplication.status === 'approved' ? 'Одобрена' :
               employerApplication.status === 'pending' ? 'На рассмотрении' :
               'Отклонена'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
              <div className="size-20 ring-4 ring-emerald-200 rounded-xl bg-emerald-100 flex items-center justify-center overflow-hidden">
                {employerApplication.logo ? (
                  <img src={employerApplication.logo} alt={employerApplication.companyName} className="size-full object-cover" />
                ) : (
                  <Building2 className="size-8 text-emerald-600" />
                )}
              </div>
              <div>
                <h3 className="font-bold text-2xl">{employerApplication.companyName}</h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {employerApplication.location && (
                <div className="flex items-center gap-2 text-sm p-3 bg-gray-50 rounded-xl">
                <MapPin className="size-4 text-gray-400" />
                <span className="text-emerald-800">{employerApplication.location}</span>
              </div>
              )}
              {employerApplication.type && (
                <div className="flex items-center gap-2 text-sm p-3 bg-gray-50 rounded-xl">
                  <FileText className="size-4 text-gray-400" />
                  <span className="text-emerald-800">{employerApplication.type}</span>
                </div>
              )}
              {employerApplication.salary && (
                <div className="flex items-center gap-2 text-sm p-3 bg-gray-50 rounded-xl">
                  <DollarSign className="size-4 text-gray-400" />
                  <span className="text-emerald-800">{employerApplication.salary}</span>
                </div>
              )}
            </div>

            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-3">
                <FileText className="size-4" />
                <span className="text-sm font-medium">Описание компании</span>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {employerApplication.companyDescription}
              </p>
            </div>

            {employerApplication.expertise.length > 0 && (
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 text-gray-500 mb-3">
                  <Award className="size-4" />
                  <span className="text-sm font-medium">Требования к кандидатам</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {employerApplication.expertise.map((skill, idx) => (
                    <Badge key={idx} className="bg-emerald-100 text-emerald-700 px-3 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {(employerApplication.contactEmail || employerApplication.contactPhone) && (
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 text-gray-500 mb-3">
                  <Mail className="size-4" />
                  <span className="text-sm font-medium">Контакты</span>
                </div>
                <div className="space-y-2">
                  {employerApplication.contactEmail && (
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Email:</span>{' '}
                      <a href={`mailto:${employerApplication.contactEmail}`} className="text-emerald-600 hover:underline">
                        {employerApplication.contactEmail}
                      </a>
                    </p>
                  )}
                  {employerApplication.contactPhone && (
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Телефон:</span>{' '}
                      <a href={`tel:${employerApplication.contactPhone}`} className="text-emerald-600 hover:underline">
                        {employerApplication.contactPhone}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            )}

            {employerApplication.status === 'approved' && (
              <div className="grid grid-cols-3 gap-4 p-4 bg-green-50 rounded-xl">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-700">
                    {format(new Date(employerApplication.approvedAt || employerApplication.appliedAt), 'dd.MM.yyyy')}
                  </p>
                  <p className="text-xs text-green-600">Одобрена</p>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4 border-t">
              <Button 
                onClick={onEdit}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-500 hover:bg-emerald-600"
              >
                <Edit className="size-4 mr-2" />
                Редактировать анкету
              </Button>
              <Button 
                variant="outline" 
                onClick={onDelete}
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
  );
}

// === ФОРМА РЕГИСТРАЦИИ РАБОТОДАТЕЛЯ ===
function EmployerRegistrationForm({
  onMentorRegistered,
  onCancel,
  existingApplication,
  onApplicationUpdated
}: {
  onMentorRegistered: () => void;
  onCancel: () => void;
  existingApplication?: EmployerApplication;
  onApplicationUpdated: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    companyName: existingApplication?.companyName || '',
    companyDescription: existingApplication?.companyDescription || '',
    location: existingApplication?.location || '',
    type: existingApplication?.type || 'Полная занятость',
    salary: existingApplication?.salary || '',
    expertise: existingApplication?.expertise || [],
    contactEmail: existingApplication?.contactEmail || '',
    contactPhone: existingApplication?.contactPhone || ''
  });
  const [newSkill, setNewSkill] = useState('');

  const handleSubmit = async () => {
    if (!formData.companyName || !formData.companyDescription) {
      toast.error('Заполните обязательные поля');
      return;
    }

    setLoading(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));

    if (existingApplication) {
      const result = employerService.updateApplication(existingApplication.id, {
        companyName: formData.companyName,
        companyDescription: formData.companyDescription,
        location: formData.location,
        type: formData.type,
        salary: formData.salary,
        expertise: formData.expertise,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone
      });

      setLoading(false);

      if (result.success) {
        onApplicationUpdated();
        toast.success('Анкета обновлена');
        onMentorRegistered();
      } else {
        toast.error(result.error || 'Не удалось обновить заявку');
      }
    } else {
      const result = employerService.applyAsEmployer({
        companyName: formData.companyName,
        companyDescription: formData.companyDescription,
        location: formData.location,
        type: formData.type,
        salary: formData.salary,
        logo: undefined,
        expertise: formData.expertise,
        contactEmail: formData.contactEmail,
        contactPhone: formData.contactPhone
      });

      setLoading(false);

      if (result.success) {
        onApplicationUpdated();
        toast.success('Заявка отправлена на модерацию');
        onMentorRegistered();
      } else {
        toast.error(result.error || 'Не удалось подать заявку');
      }
    }
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      setFormData({ ...formData, expertise: [...formData.expertise, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (index: number) => {
    setFormData({ ...formData, expertise: formData.expertise.filter((_, i) => i !== index) });
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-2xl">
          {existingApplication ? 'Редактирование анкеты' : 'Заявка на статус работодателя'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label className="text-sm font-semibold">Название компании *</Label>
            <Input
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              placeholder="ООО «ТехноГрупп»"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-semibold">Локация</Label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Москва / Удаленно / Санкт-Петербург"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-semibold">Тип занятости</Label>
            <Select 
              value={formData.type} 
              onValueChange={(value) => setFormData({ ...formData, type: value })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Выберите тип" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Полная занятость">Полная занятость</SelectItem>
                <SelectItem value="Проектная работа">Проектная работа</SelectItem>
                <SelectItem value="Стажировка">Стажировка</SelectItem>
                <SelectItem value="Частичная занятость">Частичная занятость</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-semibold">Зарплатная вилка</Label>
            <Input
              value={formData.salary}
              onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
              placeholder="Например: 150 000 - 200 000 ₽"
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label className="text-sm font-semibold">Описание компании *</Label>
          <Textarea
            value={formData.companyDescription}
            onChange={(e) => setFormData({ ...formData, companyDescription: e.target.value })}
            placeholder="Расскажите о вашей компании..."
            className="mt-1 min-h-[120px]"
          />
        </div>

        <div>
          <Label className="text-sm font-semibold">Требования к кандидатам</Label>
          <div className="flex gap-2 mt-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Например: Java, Python, React..."
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            />
            <Button type="button" onClick={addSkill} variant="outline">
              <PlusCircle className="size-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {formData.expertise.map((skill, idx) => (
              <Badge key={idx} className="bg-emerald-100 text-emerald-700 px-3 py-1">
                {skill}
                <button onClick={() => removeSkill(idx)} className="ml-2 hover:text-emerald-700">
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-semibold">Контактный email</Label>
            <Input
              type="email"
              value={formData.contactEmail}
              onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
              placeholder="hr@company.com"
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-sm font-semibold">Контактный телефон</Label>
            <Input
              type="tel"
              value={formData.contactPhone}
              onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
              placeholder="+7 (999) 000-00-00"
              className="mt-1"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <Button variant="outline" onClick={onCancel} className="flex-1">
            <X className="size-4 mr-2" />
            Отмена
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500"
          >
            <Save className="size-4 mr-2" />
            {loading ? 'Отправка...' : existingApplication ? 'Сохранить изменения' : 'Отправить заявку'}
          </Button>
        </div>

        <p className="text-sm text-emerald-600 text-center">
          ⚠️ Заявка будет отправлена на модерацию администратору. После одобрения вы сможете размещать вакансии.
        </p>
      </CardContent>
    </Card>
  );
}

// === КОМПОНЕНТ СПИСКА ВАКАНСИЙ РАБОТОДАТЕЛЯ ===
function EmployerVacanciesList({
  employerId,
  onEdit,
  onDelete,
  onCreate,
  refreshKey
}: {
  employerId: string;
  onEdit: (vacancy: any) => void;
  onDelete: (vacancyId: string) => void;
  onCreate: () => void;
  refreshKey?: number;
}) {
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const userVacancies = vacancyService.getVacanciesByEmployer(employerId);
    setVacancies(userVacancies);
    setLoading(false);
  }, [employerId, refreshKey]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="size-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (vacancies.length === 0) {
    return (
      <Card className="rounded-2xl text-center py-12">
        <CardContent>
          <FileText className="size-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold mb-2">Нет вакансий</h3>
          <p className="text-gray-500 mb-4">Вы еще не создали вакансии</p>
          <Button onClick={onCreate} className="bg-gradient-to-r from-emerald-500 to-teal-500">
            <Briefcase className="size-4 mr-2" />
            Создать вакансию
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={onCreate} className="bg-gradient-to-r from-emerald-500 to-teal-500">
          <Briefcase className="size-4 mr-2" />
          Создать вакансию
        </Button>
      </div>
      {vacancies.map((vacancy) => (
        <Card key={vacancy.id} className="rounded-2xl">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{vacancy.title}</h3>
                    <p className="text-sm text-gray-500">{vacancy.company}</p>
                  </div>
                  <Badge className={
                    vacancy.status === 'approved' ? 'default' :
                    vacancy.status === 'pending' ? 'secondary' : 'destructive'
                  }>
                    {vacancy.status === 'approved' ? 'Активна' :
                     vacancy.status === 'pending' ? 'На модерации' : 'Отклонена'}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 mb-2">{vacancy.company}</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <p className="text-emerald-800">📍 {vacancy.location || 'Не указано'}</p>
                  <p className="font-medium">{vacancy.salary || 'По договоренности'}</p>
                  <p className="text-gray-500">Тип: {vacancy.type || 'Полная занятость'}</p>
                </div>
                <p className="text-sm text-emerald-800 mt-2 line-clamp-2">{vacancy.description}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <Button size="sm" variant="outline" onClick={() => onEdit(vacancy)}>
                  <Edit className="size-4 mr-1" />
                  Редактировать
                </Button>
                <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => onDelete(vacancy.id)}>
                  <Trash2 className="size-4 mr-1" />
                  Удалить
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}