import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { MultiSelect } from '../components/ui/multi-select';
import { getStatusText, getStatusColor } from '../config/helpers';
import {
  Clock,
  CheckCircle2,
  Target,
  Briefcase,
  XCircle,
  Edit,
  Trash2,
  Save,
  X,
  Search,
  UserCheck,
  UserX,
  MessageCircle,
  FileText
} from 'lucide-react';
import { vacancyApplicationService } from './services/vacancyApplicationService';
import { messagesService } from '../chat/messagesService';
import { notificationService } from '../pages/notificationService';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';

interface ApplicantDashboardProps {
  applicantId: string;
  onApplicationUpdated?: () => void;
}

export function ApplicantDashboard({ applicantId, onApplicationUpdated }: ApplicantDashboardProps) {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingApplication, setEditingApplication] = useState<any>(null);
  const [editFormData, setEditFormData] = useState({
    coverLetter: '',
    resume: '',
    portfolio: '',
    expectedSalary: '',
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<any>(null);

  // Диалог отказа от сотрудничества
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [applicationToReject, setApplicationToReject] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Состояния для поиска и фильтра
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  
  useEffect(() => {
    loadApplications();
  });

  const loadApplications = () => {
    setLoading(true);
    try {
      const applicantApplications = vacancyApplicationService.getApplicationsByApplicant(applicantId);
      setApplications(applicantApplications);
      setStats({
        total: applicantApplications.length,
        pending: applicantApplications.filter(a => a.status === 'pending').length,
        accepted: applicantApplications.filter(a => a.status === 'accepted').length,
        rejected: applicantApplications.filter(a => a.status === 'rejected').length
      });
    } catch (error) {
      toast.error('Не удалось загрузить отклики');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (application: any) => {
    setEditingApplication(application);
    setEditFormData({
      coverLetter: application.coverLetter || '',
      resume: application.resume || '',
      portfolio: application.portfolio || '',
      expectedSalary: application.expectedSalary || '',
    });
  };

  const handleEditSubmit = () => {
    if (!editingApplication) return;

    const result = vacancyApplicationService.updateApplication(editingApplication.id, {
      coverLetter: editFormData.coverLetter,
      resume: editFormData.resume,
      portfolio: editFormData.portfolio,
      expectedSalary: editFormData.expectedSalary,
    });

    if (result.success) {
      toast.success('Отклик успешно обновлен');
      loadApplications();
      setEditingApplication(null);
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось обновить отклик');
    }
  };

  const handleDeleteClick = (application: any) => {
    setApplicationToDelete(application);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!applicationToDelete) return;

    const result = vacancyApplicationService.deleteApplication(applicationToDelete.id);
    
    if (result.success) {
      toast.success('Отклик успешно удален');
      loadApplications();
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось удалить отклик');
    }
    
    setDeleteDialogOpen(false);
    setApplicationToDelete(null);
  };

  // Открыть чат с работодателем
  const handleOpenChat = (application: any) => {
    const chat = messagesService.getOrCreateChat({
      id: application.employerId,
      name: application.employerName,
      avatar: ''
    });
    navigate('/messages', { state: { selectedChatId: chat.id } });
    toast.success(`Чат с ${application.employerName} открыт`);
  };

  // Восстановить заявку
  const handleRestoreApplication = (application: any) => {
    const result = vacancyApplicationService.updateApplicationStatus(application.id, 'pending');

    if (result.success) {
      toast.success('Заявка восстановлена');

      // Уведомление работодателю о восстановлении заявки
      if (application.employerId) {
        notificationService.addNotification({
          userId: application.employerId,
          type: 'vacancy_application_accepted',
          title: 'Отклик восстановлен',
          message: `Кандидат ${application.applicantName} восстановил отклик на вакансию "${application.vacancyTitle}".`,
          relatedId: application.id,
        });
      }

      loadApplications();
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось восстановить заявку');
    }
  };

  // Открыть диалог отказа от сотрудничества
  const handleOpenRejectDialog = (application: any) => {
    setApplicationToReject(application);
    setRejectReason('');
    setShowRejectDialog(true);
  };

  // Подтвердить отказ от сотрудничества
  const handleConfirmReject = () => {
    if (!applicationToReject) return;

    const result = vacancyApplicationService.updateApplicationStatus(
      applicationToReject.id,
      'rejected'
    );

    if (result.success) {
      toast.success(`Вы отказались от сотрудничества с ${applicationToReject.company}`);

      // Уведомление работодателю об отказе
      if (applicationToReject.employerId) {
        notificationService.addNotification({
          userId: applicationToReject.employerId,
          type: 'vacancy_application_rejected',
          title: 'Кандидат отказался от сотрудничества',
          message: `${applicationToReject.applicantName} отказался от сотрудничества по вакансии "${applicationToReject.vacancyTitle}".${rejectReason ? ` Причина: ${rejectReason}` : ''}`,
          relatedId: applicationToReject.id,
        });
      }

      loadApplications();
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось отказаться от сотрудничества');
    }

    setShowRejectDialog(false);
    setApplicationToReject(null);
    setRejectReason('');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="size-3 mr-1" />;
      case 'accepted': return <CheckCircle2 className="size-3 mr-1" />;
      case 'rejected': return <XCircle className="size-3 mr-1" />;
      default: return <Clock className="size-3 mr-1" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="size-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Загрузка откликов...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Applications List */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="size-5" />
            Мои отклики ({applications.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Поиск и фильтр */}
          {applications.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-emerald-600" />
                <Input
                  placeholder="Поиск по названию вакансии..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl placeholder:text-emerald-600 placeholder:font-semibold border-emerald-300"
                />
              </div>
              <MultiSelect
                options={[
                  { value: 'pending', label: 'На рассмотрении' },
                  { value: 'accepted', label: 'Принято' },
                  { value: 'rejected', label: 'Отклонено' }
                ]}
                selected={statusFilters}
                onChange={setStatusFilters}
                placeholder="Статус"
                className="w-[200px] rounded-xl placeholder:text-emerald-600 placeholder:font-semibold border-emerald-300"
              />
            </div>
          )}

          {/* Фильтрация заявок */}
          {(() => {
            const filteredApplications = applications.filter(app => {
              const matchesSearch = searchQuery === '' || 
                app.vacancyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                app.company.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesStatus = statusFilters.length === 0 || statusFilters.includes(app.status);
              return matchesSearch && matchesStatus;
            });

            if (filteredApplications.length === 0) {
              return (
                <div className="text-center py-12">
                  <Target className="size-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery || statusFilters.length > 0 ? 'Отклики не найдены' : 'Нет активных откликов'}
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {searchQuery || statusFilters.length > 0 
                      ? 'Попробуйте изменить параметры поиска'
                      : 'У вас пока нет откликов на вакансии. Найдите подходящую вакансию и отправьте отклик.'}
                  </p>
                  {!searchQuery && statusFilters.length === 0 && (
                    <Button onClick={() => window.location.href = '/jobs?tab=find-jobs'}>
                      Найти вакансии
                    </Button>
                  )}
                </div>
              );
            }

            return (
              <div className="space-y-4">
                {filteredApplications.map((application) => (
                  <Card key={application.id} className="border hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="size-14 ring-2 ring-emerald-100">
                          <AvatarFallback className="bg-emerald-500 text-white">
                            <Briefcase className="size-6" />
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                            <div>
                              <h4 className="font-semibold text-lg">{application.vacancyTitle}</h4>
                              <p className="text-sm text-gray-500">{application.company}</p>
                              <p className="text-sm text-gray-500">{application.location}</p>
                            </div>
                            <Badge className={getStatusColor(application.status)}>
                              {getStatusIcon(application.status)}
                              {getStatusText(application.status)}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm">
                            <div>
                              <p className="text-gray-500 text-xs">Сопроводительное письмо</p>
                              <p className="font-medium line-clamp-2">{application.coverLetter}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Ожидаемая зарплата</p>
                              <p className="font-medium">{application.expectedSalary || 'Не указано'}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Резюме</p>
                              <p className="font-medium line-clamp-1">{application.resume || 'Не указано'}</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t">
                            <span className="text-xs text-gray-400">
                              Отклик: {formatDistanceToNow(new Date(application.appliedAt), { addSuffix: true, locale: ru })}
                            </span>

                            {/* Кнопки действий - для всех статусов можно редактировать/удалять */}
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditClick(application)}
                                className="rounded-xl"
                              >
                                <Edit className="size-4 mr-1" />
                                Редактировать
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteClick(application)}
                                className="rounded-xl text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
                              >
                                <Trash2 className="size-4 mr-1" />
                                Удалить
                              </Button>
                            </div>

                            {/* Кнопки для принятых заявок - открыть чат и отказаться */}
                            {application.status === 'accepted' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  className="bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                                  onClick={() => handleOpenChat(application)}
                                >
                                  <MessageCircle className="size-4 mr-1" />
                                  Открыть чат
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenRejectDialog(application)}
                                  className="rounded-xl text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
                                >
                                  <UserX className="size-4 mr-1" />
                                  Отказаться
                                </Button>
                              </div>
                            )}

                            {/* Кнопки для отклонённых заявок - восстановить и удалить */}
                            {application.status === 'rejected' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  className="bg-green-500 hover:bg-green-600 rounded-xl"
                                  onClick={() => handleRestoreApplication(application)}
                                >
                                  <UserCheck className="size-4 mr-1" />
                                  Восстановить
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteClick(application)}
                                  className="rounded-xl text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
                                >
                                  <Trash2 className="size-4 mr-1" />
                                  Удалить
                                </Button>
                              </div>
                            )}
                          </div>

                          {application.statusNotes && (
                            <div className="mt-3">
                              <div className="p-3 bg-emerald-50 rounded-lg">
                                <p className="text-sm font-medium text-emerald-800">Заметки работодателя:</p>
                                <p className="text-sm text-emerald-600 mt-1">{application.statusNotes}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Edit Application Dialog */}
      <Dialog open={!!editingApplication} onOpenChange={() => setEditingApplication(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>Редактирование отклика</DialogTitle>
          </DialogHeader>
          
          {editingApplication && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <Avatar className="size-12">
                  <AvatarFallback className="bg-emerald-500 text-white">
                    <Briefcase className="size-5" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{editingApplication.vacancyTitle}</h3>
                  <p className="text-sm text-gray-500">{editingApplication.company}</p>
                  <p className="text-sm text-gray-500">{editingApplication.location}</p>
                </div>
              </div>

              <div>
                <Label htmlFor="edit-cover-letter">Сопроводительное письмо *</Label>
                <Textarea
                  id="edit-cover-letter"
                  placeholder="Расскажите, почему вы подходите для этой вакансии..."
                  value={editFormData.coverLetter}
                  onChange={(e) => setEditFormData({...editFormData, coverLetter: e.target.value})}
                  className="min-h-[100px] mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-resume">Ссылка на резюме</Label>
                <Input
                  id="edit-resume"
                  placeholder="https://..."
                  value={editFormData.resume}
                  onChange={(e) => setEditFormData({...editFormData, resume: e.target.value})}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-portfolio">Портфолио</Label>
                <Input
                  id="edit-portfolio"
                  placeholder="https://..."
                  value={editFormData.portfolio}
                  onChange={(e) => setEditFormData({...editFormData, portfolio: e.target.value})}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-salary">Ожидаемая зарплата</Label>
                  <Input
                    id="edit-salary"
                    placeholder="Например: 150 000 ₽"
                    value={editFormData.expectedSalary}
                    onChange={(e) => setEditFormData({...editFormData, expectedSalary: e.target.value})}
                    className="mt-1"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingApplication(null)}>
                  <X className="size-4 mr-2" />
                  Отмена
                </Button>
                <Button onClick={handleEditSubmit} className="bg-gradient-to-r from-emerald-500 to-teal-500">
                  <Save className="size-4 mr-2" />
                  Сохранить изменения
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Удаление отклика</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить отклик на вакансию <strong>{applicationToDelete?.vacancyTitle}</strong>?
            </p>
            <p className="text-sm text-gray-500 mt-2">Это действие нельзя отменить.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Отмена
            </Button>
            <Button onClick={handleDeleteConfirm} variant="destructive">
              <Trash2 className="size-4 mr-2" />
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog отказа от сотрудничества */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <UserX className="size-5" />
              Отказаться от сотрудничества
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-gray-700">
              Вы собираетесь отказаться от сотрудничества с компанией <strong>{applicationToReject?.company}</strong> по вакансии "{applicationToReject?.vacancyTitle}".
            </p>
            <p className="text-gray-500 text-sm">
              Это действие уведомит работодателя о прекращении сотрудничества.
            </p>
            <div>
              <Label htmlFor="reject-reason">Причина (необязательно)</Label>
              <Textarea
                id="reject-reason"
                placeholder="Укажите причину отказа от сотрудничества..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="mt-2"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowRejectDialog(false);
              setApplicationToReject(null);
              setRejectReason('');
            }}>
              Отмена
            </Button>
            <Button
              onClick={handleConfirmReject}
              variant="destructive"
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <UserX className="size-4 mr-2" />
              Отказаться
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function setStats(arg0: { total: number; pending: number; accepted: number; rejected: number; }) {
  throw new Error('Function not implemented.');
}

