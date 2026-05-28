import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { getStatusText, getStatusColor } from '../config/helpers';
import {
  FileText,
  Edit,
  Save,
  Eye,
  MessageCircle,
  Trash2,
  Clock,
  Users,
  XCircle,
  UserCheck,
  UserX,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { vacancyApplicationService } from './services/vacancyApplicationService';
import { vacancyInterviewService } from './services/vacancyInterviewService';
import { messagesService } from '../chat/messagesService';
import { notificationService } from '../pages/notificationService';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@radix-ui/react-select';

interface EmployerDashboardProps {
  employerId: string;
}

export function EmployerDashboard({ employerId }: EmployerDashboardProps) {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<any[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [editingNotes, setEditingNotes] = useState<any>(null);
  const [newNotes, setNewNotes] = useState('');
  const [loading, setLoading] = useState(true);

  // Состояния для собеседований
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [applicationForInterview, setApplicationForInterview] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  
  // Диалог предложения создать собеседование после принятия заявки
  const [showSchedulePromptDialog, setShowSchedulePromptDialog] = useState(false);
  const [acceptedApplication, setAcceptedApplication] = useState<any>(null);
  
  // Диалог подтверждения отклонения кандидата
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [applicationToReject, setApplicationToReject] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  
  // Диалог подтверждения удаления заявки
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<any>(null);
  
  const [interviewData, setInterviewData] = useState({
    title: '',
    description: '',
    time: '',
    duration: '60',
    type: 'video' as 'video' | 'offline' | 'chat',
    meetingLink: '',
    location: ''
  });

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    setLoading(true);
    try {
      const employerApplications = vacancyApplicationService.getApplicationsByEmployer(employerId);
      setApplications(employerApplications);
    } catch (error) {
      toast.error('Не удалось загрузить отклики');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = (application: any, status: any, notes?: string) => {
    const result = vacancyApplicationService.updateApplicationStatus(application.id, status, notes);
    if (result.success) {
      toast.success(`Кандидат ${status === 'accepted' ? 'принят' : status === 'rejected' ? 'отклонён' : 'переведён'}`);
      
      // Отправляем уведомления обеим сторонам
      if (status === 'accepted' || status === 'rejected') {
        // Уведомление кандидату (результат)
        notificationService.notifyVacancyApplication(
          application.applicantId,
          application.vacancyTitle,
          status
        );
        // Уведомление работодателю (подтверждение действия)
        notificationService.addNotification({
          userId: employerId,
          type: status === 'accepted' ? 'vacancy_application_accepted' : 'vacancy_application_rejected',
          title: status === 'accepted' ? 'Кандидат принят ✓' : 'Кандидат отклонён',
          message: status === 'accepted'
            ? `Вы приняли кандидата ${application.applicantName} на вакансию "${application.vacancyTitle}".`
            : `Вы отклонили кандидата ${application.applicantName} на вакансию "${application.vacancyTitle}".`,
          relatedId: application.id,
        });

        // После принятия - показать предложение создать собеседование
        if (status === 'accepted') {
          setAcceptedApplication(application);
          setShowSchedulePromptDialog(true);
        }
      }
      
      loadApplications();
      setSelectedApplication(null);
    } else {
      toast.error(result.error || 'Не удалось обновить статус');
    }
  };

  // Открыть диалог отклонения кандидата
  const handleOpenRejectDialog = (application: any) => {
    setApplicationToReject(application);
    setRejectReason('');
    setShowRejectDialog(true);
  };

  // Подтвердить отклонение кандидата
  const handleConfirmReject = () => {
    if (!applicationToReject) return;

    const result = vacancyApplicationService.updateApplicationStatus(
      applicationToReject.id,
      'rejected',
      rejectReason || 'Работодатель отказался от кандидата'
    );

    if (result.success) {
      toast.success(`Кандидат отклонён`);
      // Отправляем уведомления обеим сторонам
      // Уведомление кандидату
      notificationService.notifyVacancyApplication(
        applicationToReject.applicantId,
        applicationToReject.vacancyTitle,
        'rejected'
      );
      // Уведомление работодателю
      notificationService.addNotification({
        userId: employerId,
        type: 'vacancy_application_rejected',
        title: 'Кандидат отклонён',
        message: `Вы отклонили кандидата ${applicationToReject.applicantName} на вакансию "${applicationToReject.vacancyTitle}".`,
        relatedId: applicationToReject.id,
      });
      loadApplications();
    } else {
      toast.error(result.error || 'Не удалось отклонить кандидата');
    }

    setShowRejectDialog(false);
    setApplicationToReject(null);
    setRejectReason('');
  };

  // Открыть диалог удаления заявки
  const handleOpenDeleteDialog = (application: any) => {
    setApplicationToDelete(application);
    setShowDeleteDialog(true);
  };

  // Подтвердить удаление заявки
  const handleConfirmDelete = () => {
    if (!applicationToDelete) return;

    const result = vacancyApplicationService.deleteApplication(applicationToDelete.id);
    
    if (result.success) {
      toast.success(`Отклик удалён`);
      
      // Уведомление кандидату об удалении заявки
      notificationService.addNotification({
        userId: applicationToDelete.applicantId,
        type: 'vacancy_application_rejected',
        title: 'Отклик удалён работодателем',
        message: `Работодатель удалил ваш отклик на вакансию "${applicationToDelete.vacancyTitle}".`,
        relatedId: applicationToDelete.id,
      });
      
      loadApplications();
    } else {
      toast.error(result.error || 'Не удалось удалить отклик');
    }
    
    setShowDeleteDialog(false);
    setApplicationToDelete(null);
  };

  const handleUpdateNotes = () => {
    if (!editingNotes) return;

    const result = vacancyApplicationService.updateApplication(editingNotes.id, { statusNotes: newNotes });
    if (result.success) {
      toast.success('Заметки обновлены');
      loadApplications();
      setEditingNotes(null);
    } else {
      toast.error(result.error || 'Не удалось обновить заметки');
    }
  };

  // Открыть диалог планирования собеседования
  const handleOpenInterviewDialog = (application: any) => {
    setApplicationForInterview(application);
    setInterviewData({
      title: `Собеседование: ${application.applicantName}`,
      description: '',
      time: '',
      duration: '60',
      type: 'video',
      meetingLink: '',
      location: ''
    });
    setSelectedDate(undefined);
    setShowScheduleDialog(true);
  };

  // Открыть чат с кандидатом
  const handleOpenChat = (application: any) => {
    const chat = messagesService.getOrCreateChat({
      id: application.applicantId,
      name: application.applicantName,
      avatar: application.applicantAvatar
    });
    navigate('/messages', { state: { selectedChatId: chat.id } });
    toast.success(`Чат с ${application.applicantName} открыт`);
  };

  // Запланировать собеседование
  const handleScheduleInterview = () => {
    if (!applicationForInterview || !selectedDate || !interviewData.time) {
      toast.error('Пожалуйста, выберите дату и время');
      return;
    }

    const dateStr = selectedDate.toISOString().split('T')[0];
    const scheduledAt = new Date(`${dateStr}T${interviewData.time}`);
    
    const result = vacancyInterviewService.scheduleInterview({
      applicationId: applicationForInterview.id,
      vacancyId: applicationForInterview.vacancyId,
      vacancyTitle: applicationForInterview.vacancyTitle,
      employerId: applicationForInterview.employerId,
      employerName: applicationForInterview.employerName,
      applicantId: applicationForInterview.applicantId,
      applicantName: applicationForInterview.applicantName,
      applicantEmail: applicationForInterview.applicantEmail,
      applicantAvatar: applicationForInterview.applicantAvatar || '',
      title: interviewData.title,
      description: interviewData.description,
      scheduledAt,
      duration: parseInt(interviewData.duration),
      type: interviewData.type,
      meetingLink: interviewData.type === 'video' ? interviewData.meetingLink : undefined,
      location: interviewData.type === 'offline' ? interviewData.location : undefined
    });

    if (result.success) {
      toast.success('Собеседование запланировано! Кандидат уведомлён.');
      
      // Уведомление кандидату о собеседовании
      notificationService.addNotification({
        userId: applicationForInterview.applicantId,
        type: 'session_scheduled',
        title: 'Собеседование запланировано! 📅',
        message: `Работодатель запланировал собеседование "${interviewData.title}" на вакансию "${applicationForInterview.vacancyTitle}" на ${scheduledAt.toLocaleDateString('ru-RU')} в ${interviewData.time}.`,
        relatedId: applicationForInterview.id,
      });
      
      setShowScheduleDialog(false);
      setSelectedDate(undefined);
      setInterviewData({
        title: '',
        description: '',
        time: '',
        duration: '60',
        type: 'video',
        meetingLink: '',
        location: ''
      });
      loadApplications();
    } else {
      toast.error(result.error || 'Не удалось запланировать собеседование');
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
            Отклики кандидатов ({applications.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Список заявок */}
          {(() => {
            if (applications.length === 0) {
              return (
                <div className="text-center py-12">
                  <Users className="size-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Нет откликов</h3>
                  <p className="text-gray-500">Пока никто не откликнулся на вашу вакансию.</p>
                </div>
              );
            }

            return (
              <div className="space-y-4">
                {applications.map((application) => (
                  <Card key={application.id} className="border hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                  <Avatar className="size-14 ring-2 ring-emerald-100">
                    <AvatarImage src={application.applicantAvatar} alt={application.applicantName} />
                    <AvatarFallback className="bg-emerald-500 text-white">
                      {(() => {
                        const parts = application.applicantName.split(' ');
                        return parts.map((n: string) => n[0]).join('');
                      })()}
                    </AvatarFallback>
                  </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                            <div>
                              <h4 className="font-semibold text-lg">{application.applicantName}</h4>
                              <p className="text-sm text-gray-500">{application.applicantEmail}</p>
                              {application.applicantPhone && (
                                <p className="text-sm text-gray-500">📞 {application.applicantPhone}</p>
                              )}
                            </div>
                            <Badge className={getStatusColor(application.status)}>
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
                            {application.resume && (
                              <div>
                                <p className="text-gray-500 text-xs">Резюме</p>
                                <a href={application.resume} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-medium">
                                  Открыть резюме
                                </a>
                              </div>
                            )}
                            {application.portfolio && (
                              <div>
                                <p className="text-gray-500 text-xs">Портфолио</p>
                                <a href={application.portfolio} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-medium">
                                  Открыть портфолио
                                </a>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t">
                            <span className="text-xs text-gray-400">
                              Отклик: {application.appliedAt && !isNaN(new Date(application.appliedAt).getTime()) ? formatDistanceToNow(new Date(application.appliedAt), { addSuffix: true, locale: ru }) : 'недавно'}
                            </span>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedApplication(application)}
                                className="h-10 rounded-xl whitespace-nowrap"
                              >
                                <Eye className="size-4 mr-1" />
                                Подробнее
                              </Button>
                              {application.status === 'pending' && (
                                <>
                                  <Button 
                                    size="sm"
                                    onClick={() => handleUpdateStatus(application, 'accepted')}
                                    className="h-10 bg-green-500 hover:bg-green-600 rounded-xl whitespace-nowrap"
                                  >
                                    <UserCheck className="size-4 mr-1" />
                                    Принять
                                  </Button>
                                  <Button 
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleOpenRejectDialog(application)}
                                    className="h-10 rounded-xl whitespace-nowrap"
                                  >
                                    <UserX className="size-4 mr-1" />
                                    Отклонить
                                  </Button>
                                </>
                              )}
                              {application.status === 'accepted' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    className="h-10 bg-emerald-500 hover:bg-emerald-600 rounded-xl whitespace-nowrap"
                                    onClick={() => handleOpenChat(application)}
                                  >
                                    <MessageCircle className="size-4 mr-1" />
                                    Открыть чат
                                  </Button>
                                  <Button 
                                    size="sm"
                                    className="h-10 bg-emerald-500 hover:bg-emerald-600 rounded-xl whitespace-nowrap"
                                    onClick={() => handleOpenInterviewDialog(application)}
                                  >
                                    <Calendar className="size-4 mr-1" />
                                    Запланировать собеседование
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => handleOpenRejectDialog(application)}
                                    className="h-10 rounded-xl whitespace-nowrap"
                                  >
                                    <UserX className="size-4 mr-1" />
                                    Отклонить
                                  </Button>
                                </>
                              )}
                              {application.status === 'rejected' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    className="h-10 bg-green-500 hover:bg-green-600 rounded-xl whitespace-nowrap"
                                    onClick={() => handleUpdateStatus(application, 'accepted')}
                                  >
                                    <UserCheck className="size-4 mr-1" />
                                    Восстановить
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => handleOpenDeleteDialog(application)}
                                    className="h-10 rounded-xl whitespace-nowrap"
                                  >
                                    <Trash2 className="size-4 mr-1" />
                                    Удалить
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Notes Section */}
                          <div className="mt-3">
                            {application.statusNotes ? (
                              <div className="p-3 bg-emerald-50 rounded-xl">
                                <div className="flex items-center justify-between">
                                  <p className="text-sm font-medium text-emerald-800">Заметки:</p>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => {
                                      setEditingNotes(application);
                                      setNewNotes(application.statusNotes || '');
                                    }}
                                    className="h-10 px-3 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 rounded-xl whitespace-nowrap"
                                  >
                                    <Edit className="size-4 mr-1" />
                                    Редактировать
                                  </Button>
                                </div>
                                <p className="text-sm text-emerald-600 mt-1">{application.statusNotes}</p>
                              </div>
                            ) : (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => {
                                  setEditingNotes(application);
                                  setNewNotes('');
                                }}
                                className="h-10 rounded-xl whitespace-nowrap"
                              >
                                <Edit className="size-4 mr-1" />
                                Добавить заметки
                              </Button>
                            )}
                          </div>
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

      {/* Application Details Dialog */}
      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto rounded-3xl">
          {selectedApplication && (
            <>
              <DialogHeader>
                <DialogTitle>Детали кандидата</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Avatar className="size-16">
                    <AvatarImage src={selectedApplication.applicantAvatar} />
                    <AvatarFallback>{selectedApplication.applicantName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-lg">{selectedApplication.applicantName}</h3>
                    <p className="text-gray-500">{selectedApplication.applicantEmail}</p>
                    {selectedApplication.applicantPhone && (
                      <p className="text-sm text-gray-500 mt-1">📞 {selectedApplication.applicantPhone}</p>
                    )}
                  </div>
                  <Badge className={getStatusColor(selectedApplication.status)}>
                    {getStatusText(selectedApplication.status)}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Сопроводительное письмо</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedApplication.coverLetter}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {selectedApplication.expectedSalary && (
                    <div>
                      <h4 className="font-semibold mb-1">Ожидаемая зарплата</h4>
                      <p className="text-gray-700">{selectedApplication.expectedSalary}</p>
                    </div>
                  )}
                  {selectedApplication.resume && (
                    <div>
                      <h4 className="font-semibold mb-1">Резюме</h4>
                      <a href={selectedApplication.resume} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                        Ссылка на резюме
                      </a>
                    </div>
                  )}
                  {selectedApplication.portfolio && (
                    <div>
                      <h4 className="font-semibold mb-1">Портфолио</h4>
                      <a href={selectedApplication.portfolio} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                        Ссылка на портфолио
                      </a>
                    </div>
                  )}
                </div>

                {selectedApplication.statusNotes && (
                  <div>
                    <h4 className="font-semibold mb-2">Заметки работодателя</h4>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedApplication.statusNotes}</p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Notes Dialog */}
      <Dialog open={!!editingNotes} onOpenChange={() => setEditingNotes(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Редактирование заметок</DialogTitle>
            <DialogDescription>
              Заметки для кандидата {editingNotes?.applicantName}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="notes">Заметки</Label>
            <Textarea
              id="notes"
              placeholder="Добавьте заметки о кандидате..."
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              rows={6}
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingNotes(null)}>
              Отмена
            </Button>
            <Button onClick={handleUpdateNotes} className="bg-gradient-to-r from-emerald-500 to-teal-500">
              <Save className="size-4 mr-2" />
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule Interview Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle>Планирование собеседования</DialogTitle>
            <DialogDescription>
              Запланируйте собеседование с {applicationForInterview?.applicantName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="interview-title">Тема собеседования</Label>
              <Input
                id="interview-title"
                value={interviewData.title}
                onChange={(e) => setInterviewData({...interviewData, title: e.target.value})}
                placeholder="Тема или цель собеседования"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="interview-desc">Описание (необязательно)</Label>
              <Textarea
                id="interview-desc"
                value={interviewData.description}
                onChange={(e) => setInterviewData({...interviewData, description: e.target.value})}
                placeholder="Темы для обсуждения, подготовка..."
                rows={3}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Дата *</Label>
                <Input
                  type="date"
                  value={selectedDate ? selectedDate.toISOString().split('T')[0] : ''}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDate(new Date(e.target.value + 'T00:00:00'));
                    } else {
                      setSelectedDate(undefined);
                    }
                  }}
                  min={new Date().toISOString().split('T')[0]}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="interview-time">Время *</Label>
                <Input
                  id="interview-time"
                  type="time"
                  value={interviewData.time}
                  onChange={(e) => setInterviewData({...interviewData, time: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Тип собеседования</Label>
                <Select 
                  value={interviewData.type} 
                  onValueChange={(value: 'video' | 'offline' | 'chat') => setInterviewData({...interviewData, type: value})}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">
                      <div className="flex items-center gap-2">
                        <span>🎥</span>
                        Видео-звонок
                      </div>
                    </SelectItem>
                    <SelectItem value="offline">
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        Очная встреча
                      </div>
                    </SelectItem>
                    <SelectItem value="chat">
                      <div className="flex items-center gap-2">
                        <span>💬</span>
                        Чат-консультация
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Длительность</Label>
                <Select 
                  value={interviewData.duration} 
                  onValueChange={(value) => setInterviewData({...interviewData, duration: value})}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30">30 минут</SelectItem>
                    <SelectItem value="60">1 час</SelectItem>
                    <SelectItem value="90">1.5 часа</SelectItem>
                    <SelectItem value="120">2 часа</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {interviewData.type === 'video' && (
              <div>
                <Label htmlFor="meeting-link">Ссылка на видео-конференцию</Label>
                <Input
                  id="meeting-link"
                  value={interviewData.meetingLink}
                  onChange={(e) => setInterviewData({...interviewData, meetingLink: e.target.value})}
                  placeholder="https://zoom.us/j/... или ссылка на Google Meet"
                  className="mt-1"
                />
              </div>
            )}

            {interviewData.type === 'offline' && (
              <div>
                <Label htmlFor="location">Место проведения</Label>
                <Input
                  id="location"
                  value={interviewData.location}
                  onChange={(e) => setInterviewData({...interviewData, location: e.target.value})}
                  placeholder="Адрес, офис, кафе..."
                  className="mt-1"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowScheduleDialog(false);
              setSelectedDate(undefined);
              setInterviewData({
                title: '',
                description: '',
                time: '',
                duration: '60',
                type: 'video',
                meetingLink: '',
                location: ''
              });
            }}>
              Отмена
            </Button>
            <Button onClick={handleScheduleInterview} className="bg-gradient-to-r from-emerald-500 to-teal-500">
              <Clock className="size-4 mr-2" />
              Запланировать собеседование
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Подсказка создать собеседование после принятия кандидата */}
      <Dialog open={showSchedulePromptDialog} onOpenChange={setShowSchedulePromptDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Кандидат принят! 🎉</DialogTitle>
            <DialogDescription>
              Вы приняли кандидата {acceptedApplication?.applicantName}. Хотите запланировать собеседование?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-xl">
              <Avatar className="size-12">
                <AvatarImage src={acceptedApplication?.applicantAvatar} />
                <AvatarFallback>{acceptedApplication?.applicantName?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{acceptedApplication?.applicantName}</p>
                <p className="text-sm text-gray-500">{acceptedApplication?.applicantEmail}</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSchedulePromptDialog(false)}>
              Позже
            </Button>
            <Button 
              onClick={() => {
                if (acceptedApplication) {
                  handleOpenInterviewDialog(acceptedApplication);
                }
                setShowSchedulePromptDialog(false);
              }} 
              className="bg-gradient-to-r from-emerald-500 to-teal-500"
            >
              <Clock className="size-4 mr-2" />
              Запланировать собеседование
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Диалог подтверждения отклонения кандидата */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <XCircle className="size-5" />
              Отклонить кандидата
            </DialogTitle>
            <DialogDescription className="space-y-3">
              <p className="text-gray-700">
                Вы собираетесь отклонить кандидата <span className="font-semibold">{applicationToReject?.applicantName}</span>.
              </p>
              <div className="mt-4">
                <Label htmlFor="reject-reason">Причина (необязательно)</Label>
                <Textarea
                  id="reject-reason"
                  placeholder="Укажите причину отклонения..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                  className="mt-2"
                />
              </div>
            </DialogDescription>
          </DialogHeader>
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
              <XCircle className="size-4 mr-2" />
              Отклонить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Диалог подтверждения удаления заявки */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Удаление отклика</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить отклик от <strong>{applicationToDelete?.applicantName}</strong>?
            </p>
            <p className="text-sm text-gray-500 mt-2">Это действие нельзя отменить.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Отмена
            </Button>
            <Button onClick={handleConfirmDelete} variant="destructive">
              <Trash2 className="size-4 mr-2" />
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
