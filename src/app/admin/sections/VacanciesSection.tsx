import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Building2, MapPin, DollarSign, CheckCircle, XCircle, Clock, RefreshCw, Search, Trash2, FilterX, Loader2, Briefcase, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { vacancyStorageService } from '../../vacancy/services/vacancyStorageService';
import { employerService } from '../../vacancy/services/employerService';
import { authService } from '../../profile/services/auth';
import { getVacancyStatusLabel, getVacancyStatusColor } from '../../config/helpers';
import { ViewVacancyDialog, DeleteVacancyDialog, ViewEmployerApplicationDialog } from '../dialogs/AdminDialogs';
import { notificationService } from '../../pages/notificationService';
import { toast } from 'sonner';

interface VacanciesSectionProps {
  vacancies: any[];
  employerApplications: any[];
  loading: boolean;
  onRefresh: (section: string) => void;
}

export function VacanciesSection({ vacancies, employerApplications, loading, onRefresh }: VacanciesSectionProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('vacancies');
  const [selectedVacancy, setSelectedVacancy] = useState<any>(null);
  const [selectedEmployerApp, setSelectedEmployerApp] = useState<any>(null);
  const [dialogs, setDialogs] = useState({ viewVacancy: false, deleteVacancy: false, viewEmployerApp: false });

  // Фильтрация вакансий
  const filteredVacancies = vacancies.filter(v => {
    const matchesSearch = !search || v.title.toLowerCase().includes(search.toLowerCase()) || v.company.toLowerCase().includes(search.toLowerCase());
    const status = v.status || 'approved';
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && status === statusFilter;
  });


  // Действия с вакансиями
  const handleApproveVacancy = (id: string) => {
    const vacancy = vacancies.find(v => v.id === id);
    vacancyStorageService.updateVacancyStatus(id, 'approved');
    if (vacancy?.userId) authService.updateUserRole(vacancy.userId, 'Employer');
    // Отправляем уведомление работодателю
    if (vacancy?.userId) {
      notificationService.notifyVacancyStatus(vacancy.userId, id, 'approved');
    }
    toast.success('Вакансия одобрена');
    onRefresh('vacancies');
  };

  const handleRejectVacancy = (id: string) => {
    const vacancy = vacancies.find(v => v.id === id);
    const reason = prompt('Укажите причину отказа:');
    if (reason?.trim()) {
      vacancyStorageService.updateVacancyStatus(id, 'rejected');
      // Отправляем уведомление работодателю
      if (vacancy?.userId) {
        notificationService.notifyVacancyStatus(vacancy.userId, id, 'rejected', reason);
      }
      toast.success('Вакансия отклонена');
      onRefresh('vacancies');
    }
  };

  const handleRestoreVacancy = (id: string) => {
    vacancyStorageService.updateVacancyStatus(id, 'pending');
    toast.success('Вакансия восстановлена');
    onRefresh('vacancies');
  };

  const handleDeleteVacancy = () => {
    if (selectedVacancy) {
      vacancyStorageService.deleteVacancy(selectedVacancy.id);
      toast.success('Вакансия удалена');
      setDialogs(prev => ({ ...prev, deleteVacancy: false }));
      onRefresh('vacancies');
    }
  };

  // Действия с заявками работодателей
  const handleApproveEmployer = (id: string) => {
    employerService.updateApplicationStatus(id, 'approved');
    const app = employerApplications.find(a => a.id === id);
    if (app) {
      authService.updateUserRole(app.employerId, 'Employer');
      // Отправляем уведомление пользователю
      notificationService.notifyEmployerApplication(app.employerId, 'approved');
    }
    toast.success('Заявка одобрена');
    onRefresh('employerApps');
    onRefresh('users'); // Обновляем список пользователей для отображения новой роли
  };

  const handleRejectEmployer = (id: string, reason?: string) => {
    const finalReason = reason || prompt('Укажите причину отказа:');
    if (finalReason?.trim()) {
      employerService.updateApplicationStatus(id, 'rejected', finalReason);
      const app = employerApplications.find(a => a.id === id);
      if (app) {
        authService.updateUserRole(app.employerId, 'Alumni'); // Убираем роль работодателя
        // Отправляем уведомление пользователю с причиной
        notificationService.notifyEmployerApplication(app.employerId, 'rejected', finalReason);
      }
      toast.success('Заявка отклонена');
      onRefresh('employerApps');
      onRefresh('users'); // Обновляем список пользователей
    }
  };

  const handleRevokeEmployer = (id: string) => {
    const reason = prompt('Укажите причину отзыва статуса:');
    if (reason?.trim()) {
      employerService.updateApplicationStatus(id, 'rejected', reason);
      const app = employerApplications.find(a => a.id === id);
      if (app) {
        authService.updateUserRole(app.employerId, 'Alumni');
        // Отправляем уведомление пользователю с причиной отзыва
        notificationService.notifyEmployerApplication(app.employerId, 'rejected', `Статус работодателя отозван. Причина: ${reason}`);
      }
      toast.success('Статус работодателя отозван');
      onRefresh('employerApps');
      onRefresh('users'); // Обновляем список пользователей
    }
  };

  const handleRestoreEmployer = (id: string) => {
    employerService.updateApplicationStatus(id, 'pending');
    const app = employerApplications.find(a => a.id === id);
    if (app) {
      authService.updateUserRole(app.employerId, 'Alumni'); // При восстановлении в pending убираем роль работодателя
      // Отправляем уведомление пользователю
      notificationService.notifyEmployerApplication(app.employerId, 'rejected', 'Ваша заявка на статус работодателя восстановлена на повторное рассмотрение.');
    }
    toast.success('Заявка восстановлена');
    onRefresh('employerApps');
    onRefresh('users'); // Обновляем список пользователей
  };

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="size-8 animate-spin text-emerald-600" /></div>;
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex w-full gap-2 bg-gray-100 p-1 rounded-2xl mb-6">
          <TabsTrigger value="vacancies" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <Briefcase className="size-4 mr-2" />Вакансии
          </TabsTrigger>
          <TabsTrigger value="employers" className="flex-1 rounded-xl data-[state=active]:bg-white justify-center">
            <Users className="size-4 mr-2" />Заявки работодателей
                      </TabsTrigger>
        </TabsList>

        <TabsContent value="vacancies" className="space-y-6 mt-0">
          {/* Список вакансий */}
          <Card className="rounded-3xl">
            <CardHeader><CardTitle className="text-2xl">Управление вакансиями</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" /><Input placeholder="Поиск вакансий..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" /></div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48"><SelectValue placeholder="Статус" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все</SelectItem><SelectItem value="pending">На рассмотрении</SelectItem>
                    <SelectItem value="approved">Одобренные</SelectItem><SelectItem value="rejected">Отклоненные</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => { setSearch(''); setStatusFilter('all'); }}><FilterX className="size-4 mr-2" />Сбросить</Button>
              </div>

              <div className="space-y-3">
                {filteredVacancies.map(v => {
                  const status = v.status || 'approved';
                  return (
                    <div key={v.id} className={`p-4 rounded-xl border-2 cursor-pointer ${getVacancyStatusColor(status)}`} onClick={() => { setSelectedVacancy(v); setDialogs(prev => ({ ...prev, viewVacancy: true })); }}>
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-2"><h4 className="font-bold">{v.title}</h4><Badge className={getVacancyStatusColor(status)}>{getVacancyStatusLabel(status)}</Badge></div>
                          <div className="flex items-center gap-3 text-sm text-gray-600 mb-2"><Building2 className="size-4" />{v.company}<MapPin className="size-4" />{v.location}{v.salary && <><DollarSign className="size-4" />{v.salary}</>}</div>
                          <p className="text-gray-700 line-clamp-2">{v.description}</p>
                          {v.rejectionReason && status === 'rejected' && <p className="text-xs text-emerald-700 mt-1">Причина: {v.rejectionReason}</p>}
                          <p className="text-xs text-gray-400 mt-2">от {v.postedBy || v.userId || 'unknown'} • {formatDistanceToNow(new Date(v.postedDate || v.submittedAt || Date.now()), { addSuffix: true, locale: ru })}</p>
                        </div>
                        <div className="flex gap-1 ml-4">
                          {status === 'pending' && (<><Button size="sm" onClick={(e) => { e.stopPropagation(); handleApproveVacancy(v.id); }} className="bg-green-500 text-white"><CheckCircle className="size-3 mr-1" />Одобрить</Button><Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); handleRejectVacancy(v.id); }}><XCircle className="size-3 mr-1" />Отклонить</Button></>)}
                          {status === 'approved' && (<Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedVacancy(v); setDialogs(prev => ({ ...prev, deleteVacancy: true })); }} className="text-red-500"><Trash2 className="size-4" /></Button>)}
                          {status === 'rejected' && (<><Button size="sm" onClick={(e) => { e.stopPropagation(); handleRestoreVacancy(v.id); }} className="bg-emerald-500 text-white"><RefreshCw className="size-3 mr-1" />Восстановить</Button><Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedVacancy(v); setDialogs(prev => ({ ...prev, deleteVacancy: true })); }} className="text-red-500"><Trash2 className="size-4" /></Button></>)}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {filteredVacancies.length === 0 && <div className="text-center py-8 text-gray-500">Вакансии не найдены</div>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employers" className="space-y-6 mt-0">
          {/* Список заявок работодателей */}
          <Card className="rounded-3xl">
            <CardHeader><CardTitle className="text-2xl">Заявки на статус работодателя</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {employerApplications.filter(a => a.status === 'pending').map(app => (
                  <div key={app.id} className="p-4 bg-gray-50 rounded-xl border hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedEmployerApp(app); setDialogs(prev => ({ ...prev, viewEmployerApp: true })); }}>
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className="size-12 rounded-xl bg-emerald-100 flex items-center justify-center"><Building2 className="size-6 text-emerald-600" /></div>
                        <div className="flex-1"><div className="flex items-center gap-2 flex-wrap"><span className="font-semibold">{app.companyName}</span><Badge className="bg-gray-100 text-gray-700"><Clock className="size-3 mr-1" />На рассмотрении</Badge></div><p className="text-sm text-gray-600">{app.employerName} • {app.employerEmail}</p><p className="text-xs text-gray-400">Подано: {formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true, locale: ru })}</p></div>
                      </div>
                      <div className="flex gap-1 ml-4">
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); handleApproveEmployer(app.id); }} className="bg-green-500 text-white"><CheckCircle className="size-3 mr-1" />Одобрить</Button>
                        <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); handleRejectEmployer(app.id); }}><XCircle className="size-3 mr-1" />Отклонить</Button>
                      </div>
                    </div>
                  </div>
                ))}
                {employerApplications.filter(a => a.status === 'approved').map(app => (
                  <div key={app.id} className="p-4 bg-gray-50 rounded-xl border hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedEmployerApp(app); setDialogs(prev => ({ ...prev, viewEmployerApp: true })); }}>
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3"><div className="size-12 rounded-xl bg-emerald-100 flex items-center justify-center"><Building2 className="size-6 text-emerald-600" /></div><div className="flex-1"><div className="flex items-center gap-2 flex-wrap"><span className="font-semibold">{app.companyName}</span><Badge className="bg-emerald-200 text-emerald-600"><CheckCircle className="size-3 mr-1" />Одобрено</Badge></div><p className="text-sm text-gray-600">{app.employerName}</p></div></div>
                      <div className="flex gap-1 ml-4">
                        <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); handleRevokeEmployer(app.id); }}>Отозвать</Button>
                      </div>
                    </div>
                  </div>
                ))}
                {employerApplications.filter(a => a.status === 'rejected').map(app => (
                  <div key={app.id} className="p-4 bg-gray-50 rounded-xl border hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedEmployerApp(app); setDialogs(prev => ({ ...prev, viewEmployerApp: true })); }}>
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3"><div className="size-12 rounded-xl bg-emerald-100 flex items-center justify-center"><Building2 className="size-6 text-emerald-600" /></div><div className="flex-1"><div className="flex items-center gap-2 flex-wrap"><span className="font-semibold">{app.companyName}</span><Badge className="bg-gray-100 text-gray-700"><XCircle className="size-3 mr-1" />Отклонено</Badge></div><p className="text-sm text-gray-600">{app.employerName}</p>{app.rejectionReason && <p className="text-xs text-emerald-700 mt-1">Причина: {app.rejectionReason}</p>}</div></div>
                      <div className="flex gap-1 ml-4">
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); handleRestoreEmployer(app.id); }} className="bg-emerald-500 text-white"><RefreshCw className="size-3 mr-1" />Восстановить</Button>
                      </div>
                    </div>
                  </div>
                ))}
                {employerApplications.length === 0 && <div className="text-center py-8 text-gray-500">Заявок пока нет</div>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Диалоги */}
      <ViewVacancyDialog open={dialogs.viewVacancy} onOpenChange={(open) => setDialogs(prev => ({ ...prev, viewVacancy: open }))} vacancy={selectedVacancy} />
      <DeleteVacancyDialog open={dialogs.deleteVacancy} onOpenChange={(open) => setDialogs(prev => ({ ...prev, deleteVacancy: open }))} vacancy={selectedVacancy} onConfirm={handleDeleteVacancy} />
      <ViewEmployerApplicationDialog 
        open={dialogs.viewEmployerApp} 
        onOpenChange={(open) => setDialogs(prev => ({ ...prev, viewEmployerApp: open }))} 
        application={selectedEmployerApp} 
        onApprove={() => selectedEmployerApp && handleApproveEmployer(selectedEmployerApp.id)} 
        onReject={(app, reason) => handleRejectEmployer(app.id, reason)} 
        onRevoke={(app) => handleRevokeEmployer(app.id)}
        onRestore={(app) => handleRestoreEmployer(app.id)}
      />
    </div>
  );
}