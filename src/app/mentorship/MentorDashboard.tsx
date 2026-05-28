import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAppSelector } from '../store/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { getStatusColor, getStatusText } from '../config/helpers';
import { MultiSelect } from '../components/ui/multi-select';
import { 
  Users, 
  Calendar,
  FileText, 
  Download,
  UserCheck,
  UserX,
  Edit,
  Save,
  Eye,
  Search,
  Trash2,
  MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { notificationService } from '../pages/notificationService';
import { mentorshipService } from '../mentorship/services/mentorshipService';
import { messagesService } from '../chat/messagesService';
import { formatDistanceToNow, format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { mentorshipSessionService } from './services';
import { MentorshipApplication } from './types';

interface MentorDashboardProps {
  mentorId: string;
}

export function MentorDashboard({ mentorId }: MentorDashboardProps) {
  const navigate = useNavigate();
  const { currentUser } = useAppSelector((state) => state.auth);
  const [applications, setApplications] = useState<MentorshipApplication[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<MentorshipApplication | null>(null);
  const [editingNotes, setEditingNotes] = useState<MentorshipApplication | null>(null);
  const [newNotes, setNewNotes] = useState('');
  const [loading, setLoading] = useState(true);

  // Состояния для планирования сессий
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [applicationForSession, setApplicationForSession] = useState<MentorshipApplication | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  
  // Диалог предложения создать сессию после принятия заявки
  const [showSchedulePromptDialog, setShowSchedulePromptDialog] = useState(false);
  const [acceptedApplication, setAcceptedApplication] = useState<MentorshipApplication | null>(null);
  
  // Диалог подтверждения отклонения ученика
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [applicationToReject, setApplicationToReject] = useState<MentorshipApplication | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  
  // Диалог подтверждения удаления заявки
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<MentorshipApplication | null>(null);
  
  // Состояния для поиска и фильтра
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  
  const [sessionData, setSessionData] = useState({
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
      const mentorApplications = mentorshipService.getMentorApplications(mentorId);
      setApplications(mentorApplications);
    } catch (error) {
      toast.error('Не удалось загрузить заявки');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = (application: MentorshipApplication, status: MentorshipApplication['status'], notes?: string) => {
    const result = mentorshipService.updateApplication(application.id, { status, mentorNotes: notes });
    if (result.success) {
      toast.success(`Заявка от ${application.menteeName} ${status === 'accepted' ? 'принята' : status === 'rejected' ? 'отклонена' : 'запланирована'}`);
      
      // Отправляем уведомления обеим сторонам
      if (status === 'accepted' || status === 'rejected') {
        const mentorName = currentUser?.name || 'Ментор';
        // Уведомление ученика (результат)
        notificationService.notifyMentorshipApplication(
          application.menteeId,
          mentorName,
          status
        );
        // Уведомление ментору (подтверждение действия)
        notificationService.addNotification({
          userId: application.mentorId,
          type: status === 'accepted' ? 'mentorship_accepted' : 'mentorship_rejected',
          title: status === 'accepted' ? 'Заявка принята ✓' : 'Заявка отклонена',
          message: status === 'accepted'
            ? `Вы приняли заявку на менторство от ${application.menteeName}.`
            : `Вы отклонили заявку на менторство от ${application.menteeName}.`,
          relatedId: application.id,
        });

        // После принятия - показать предложение создать сессию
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

  // Открыть диалог отклонения ученика
  const handleOpenRejectDialog = (application: MentorshipApplication) => {
    setApplicationToReject(application);
    setRejectReason('');
    setShowRejectDialog(true);
  };

  // Подтвердить отклонение ученика
  const handleConfirmReject = () => {
    if (!applicationToReject) return;

    const result = mentorshipService.updateApplication(
      applicationToReject.id, 
      { status: 'rejected', mentorNotes: rejectReason || 'Ментор прекратил менторство' }
    );
    
    if (result.success) {
      toast.success(`Менторство с ${applicationToReject.menteeName} прекращено`);

      // Отправляем уведомления обеим сторонам
      const mentorName = currentUser?.name || 'Ментор';
      // Уведомление ученика
      notificationService.notifyMentorshipApplication(
        applicationToReject.menteeId,
        mentorName,
        'rejected'
      );
      // Уведомление ментору
      notificationService.addNotification({
        userId: applicationToReject.mentorId,
        type: 'mentorship_rejected',
        title: 'Менторство прекращено',
        message: `Вы прекратили менторство с ${applicationToReject.menteeName}.`,
        relatedId: applicationToReject.id,
      });

      loadApplications();
    } else {
      toast.error(result.error || 'Не удалось отклонить заявку');
    }
    
    setShowRejectDialog(false);
    setApplicationToReject(null);
    setRejectReason('');
  };

  // Открыть диалог удаления заявки
  const handleOpenDeleteDialog = (application: MentorshipApplication) => {
    setApplicationToDelete(application);
    setShowDeleteDialog(true);
  };

  // Подтвердить удаление заявки
  const handleConfirmDelete = () => {
    if (!applicationToDelete) return;

    const result = mentorshipService.deleteApplication(applicationToDelete.id);
    
    if (result.success) {
      toast.success(`Заявка от ${applicationToDelete.menteeName} удалена`);
      loadApplications();
    } else {
      toast.error(result.error || 'Не удалось удалить заявку');
    }
    
    setShowDeleteDialog(false);
    setApplicationToDelete(null);
  };

  const handleUpdateNotes = () => {
    if (!editingNotes) return;

    const result = mentorshipService.updateMentorNotes(editingNotes.id, newNotes);
    if (result.success) {
      toast.success('Заметки обновлены');
      loadApplications();
      setEditingNotes(null);
    } else {
      toast.error(result.error || 'Не удалось обновить заметки');
    }
  };

  // Открыть диалог планирования сессии
  const handleOpenScheduleDialog = (application: MentorshipApplication) => {
    setApplicationForSession(application);
    setSessionData({
      title: `Сессия менторства с ${application.menteeName}`,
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

  // Открыть чат с учеником
  const handleOpenChat = (application: MentorshipApplication) => {
    const chat = messagesService.getOrCreateChat({
      id: application.menteeId,
      name: application.menteeName,
      avatar: application.menteeAvatar
    });
    navigate('/messages', { state: { selectedChatId: chat.id } });
    toast.success(`Чат с ${application.menteeName} открыт`);
  };

  // Запланировать сессию
  const handleScheduleSession = () => {
    if (!applicationForSession || !selectedDate || !sessionData.time) {
      toast.error('Пожалуйста, выберите дату и время');
      return;
    }

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const scheduledAt = new Date(`${dateStr}T${sessionData.time}`);
    
    const result = mentorshipSessionService.scheduleSession({
      applicationId: applicationForSession.id,
      mentorId: applicationForSession.mentorId,
      menteeId: applicationForSession.menteeId,
      mentorName: applicationForSession.mentorName,
      menteeName: applicationForSession.menteeName,
      title: sessionData.title,
      description: sessionData.description,
      scheduledAt,
      duration: parseInt(sessionData.duration),
      type: sessionData.type,
      meetingLink: sessionData.type === 'video' ? sessionData.meetingLink : undefined,
      location: sessionData.type === 'offline' ? sessionData.location : undefined
    });

    if (result.success) {
      toast.success('Сессия запланирована! Ученик уведомлён.');
      
      // Отправляем уведомление ученику
      if (applicationForSession && selectedDate) {
        const dateStr = format(selectedDate, 'yyyy-MM-dd');
        notificationService.notifySessionScheduled(
          applicationForSession.menteeId,
          applicationForSession.mentorName,
          sessionData.title,
          new Date(`${dateStr}T${sessionData.time}`)
        );
      }
      
      setShowScheduleDialog(false);
      setSelectedDate(undefined);
      setSessionData({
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
      toast.error(result.error || 'Не удалось запланировать сессию');
    }
  };

  const downloadResume = (application: MentorshipApplication) => {
    if (application.resume) {
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${application.resume}`;
      link.download = `resume_${application.menteeName.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Резюме скачано');
    } else {
      toast.info('Резюме не загружено');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="size-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Загрузка заявок...</p>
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
            Заявки на менторство ({applications.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Поиск и фильтр */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-emerald-600" />
              <Input
                placeholder="Поиск по имени или email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl border-emerald-200 focus:border-emerald-500"
              />
            </div>
            <MultiSelect
              options={[
                { value: 'pending', label: 'На рассмотрении' },
                { value: 'accepted', label: 'Принятые' },
                { value: 'completed', label: 'Завершённые' },
                { value: 'rejected', label: 'Отклонённые' }
              ]}
              selected={statusFilters}
              onChange={setStatusFilters}
              placeholder="Статус"
              className="w-[200px] rounded-xl placeholder:text-emerald-600 placeholder:font-semibold border-emerald-300"
            />
          </div>

          {/* Фильтрация заявок */}
          {(() => {
            const filteredApplications = applications.filter(app => {
              const matchesSearch = searchQuery === '' || 
                app.menteeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                app.menteeEmail.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesStatus = statusFilters.length === 0 || statusFilters.includes(app.status);
              return matchesSearch && matchesStatus;
            });

            if (filteredApplications.length === 0) {
              return (
                <div className="text-center py-12">
                  <Users className="size-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery || statusFilters.length > 0 ? 'Заявки не найдены' : 'Нет активных заявок'}
                  </h3>
                  <p className="text-gray-500">
                    {searchQuery || statusFilters.length > 0 
                      ? 'Попробуйте изменить параметры поиска'
                      : 'Пока никто не подал заявку на менторство к вам.'}
                  </p>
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
                          <AvatarImage src={application.menteeAvatar} alt={application.menteeName} />
                          <AvatarFallback className="bg-emerald-500 text-white">
                            {application.menteeName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                            <div>
                              <h4 className="font-semibold text-lg">{application.menteeName}</h4>
                              <p className="text-sm text-gray-500">{application.menteeEmail}</p>
                            </div>
                            <Badge className={getStatusColor(application.status)}>
                              {getStatusText(application.status)}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm">
                            <div>
                              <p className="text-gray-500 text-xs">Цели</p>
                              <p className="font-medium line-clamp-2">{application.menteeGoals}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Опыт</p>
                              <p className="font-medium line-clamp-2">{application.menteeExperience}</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t">
                            <span className="text-xs text-gray-400">
                              Подано: {formatDistanceToNow(new Date(application.appliedAt), { addSuffix: true, locale: ru })}
                            </span>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedApplication(application)}
                                className="rounded-xl"
                              >
                                <Eye className="size-4 mr-1" />
                                Подробнее
                              </Button>
                              {application.status === 'pending' && (
                                <>
                                  <Button 
                                    size="sm"
                                    onClick={() => handleUpdateStatus(application, 'accepted')}
                                    className="bg-green-500 hover:bg-green-600 rounded-xl"
                                  >
                                    <UserCheck className="size-4 mr-1" />
                                    Принять
                                  </Button>
                                  <Button 
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleUpdateStatus(application, 'rejected')}
                                    className="rounded-xl"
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
                                    className="bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                                    onClick={() => handleOpenChat(application)}
                                  >
                                    <MessageCircle className="size-4 mr-1" />
                                    Открыть чат
                                  </Button>
                                  <Button 
                                    size="sm"
                                    className="bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                                    onClick={() => handleOpenScheduleDialog(application)}
                                  >
                                    <Calendar className="size-4 mr-1" />
                                    Запланировать сессию
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => handleOpenRejectDialog(application)}
                                    className="rounded-xl"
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
                                    className="bg-green-500 hover:bg-green-600 rounded-xl"
                                    onClick={() => handleUpdateStatus(application, 'accepted')}
                                  >
                                    <UserCheck className="size-4 mr-1" />
                                    Восстановить
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => handleOpenDeleteDialog(application)}
                                    className="rounded-xl"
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
                            {application.mentorNotes ? (
                              <div className="p-3 bg-emerald-50 rounded-lg">
                                <div className="flex items-center justify-between">
                                  <p className="text-sm font-medium text-emerald-800">Заметки:</p>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => {
                                      setEditingNotes(application);
                                      setNewNotes(application.mentorNotes || '');
                                    }}
                                    className="h-6 px-2 text-emerald-600 hover:text-emerald-800"
                                  >
                                    <Edit className="size-3 mr-1" />
                                    Редактировать
                                  </Button>
                                </div>
                                <p className="text-sm text-emerald-600 mt-1">{application.mentorNotes}</p>
                              </div>
                            ) : (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => {
                                  setEditingNotes(application);
                                  setNewNotes('');
                                }}
                                className="text-sm rounded-xl"
                              >
                                <Edit className="size-3 mr-1" />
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
                <DialogTitle>Детали заявки</DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Avatar className="size-16">
                    <AvatarImage src={selectedApplication.menteeAvatar} />
                    <AvatarFallback>{selectedApplication.menteeName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-lg">{selectedApplication.menteeName}</h3>
                    <p className="text-gray-500">{selectedApplication.menteeEmail}</p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{selectedApplication.menteeBio}</p>
                  </div>
                  <Badge className={getStatusColor(selectedApplication.status)}>
                    {getStatusText(selectedApplication.status)}
                  </Badge>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Цели менторства</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedApplication.menteeGoals}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Опыт и навыки</h4>
                  <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedApplication.menteeExperience}</p>
                  {selectedApplication.menteeSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {selectedApplication.menteeSkills.map((skill) => (
                        <Badge key={skill} variant="outline">{skill}</Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-1">Предпочитаемое время</h4>
                    <p className="text-gray-700">{selectedApplication.preferredTime}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Дата подачи</h4>
                    <p className="text-gray-700">
                      {new Date(selectedApplication.appliedAt).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                </div>

                {selectedApplication.resume && (
                  <div>
                    <h4 className="font-semibold mb-2">Резюме</h4>
                    <Button variant="outline" onClick={() => downloadResume(selectedApplication)}>
                      <Download className="size-4 mr-2" />
                      Скачать резюме
                    </Button>
                  </div>
                )}

                {selectedApplication.mentorNotes && (
                  <div>
                    <h4 className="font-semibold mb-2">Заметки ментора</h4>
                    <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedApplication.mentorNotes}</p>
                  </div>
                )}

                {selectedApplication.status === 'pending' && (
                  <div className="flex gap-3 pt-2">
                    <Button 
                      onClick={() => handleUpdateStatus(selectedApplication, 'accepted')}
                      className="flex-1 bg-green-500 hover:bg-green-600"
                    >
                      <UserCheck className="size-4 mr-2" />
                      Принять
                    </Button>
                    <Button 
                      onClick={() => handleUpdateStatus(selectedApplication, 'rejected')}
                      variant="destructive"
                      className="flex-1"
                    >
                      <UserX className="size-4 mr-2" />
                      Отклонить
                    </Button>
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
              Заметки для заявки от {editingNotes?.menteeName}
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

      {/* Schedule Session Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle>Планирование сессии менторства</DialogTitle>
            <DialogDescription>
              Запланируйте первую сессию с {applicationForSession?.menteeName}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="session-title">Тема сессии</Label>
              <Input
                id="session-title"
                value={sessionData.title}
                onChange={(e) => setSessionData({...sessionData, title: e.target.value})}
                placeholder="Тема или цель сессии"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="session-desc">Описание (необязательно)</Label>
              <Textarea
                id="session-desc"
                value={sessionData.description}
                onChange={(e) => setSessionData({...sessionData, description: e.target.value})}
                placeholder="Темы для обсуждения, цели сессии..."
                rows={3}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Дата *</Label>
                <Input
                  type="date"
                  value={selectedDate ? format(selectedDate, 'yyyy-MM-dd') : ''}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedDate(new Date(e.target.value + 'T00:00:00'));
                    } else {
                      setSelectedDate(undefined);
                    }
                  }}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="session-time">Время *</Label>
                <Input
                  id="session-time"
                  type="time"
                  value={sessionData.time}
                  onChange={(e) => setSessionData({...sessionData, time: e.target.value})}
                  className="mt-1"
                />
              </div>
            </div>

            {sessionData.type === 'video' && (
              <div>
                <Label htmlFor="meeting-link">Ссылка на видео-конференцию</Label>
                <Input
                  id="meeting-link"
                  value={sessionData.meetingLink}
                  onChange={(e) => setSessionData({...sessionData, meetingLink: e.target.value})}
                  placeholder="https://zoom.us/j/... или ссылка на Google Meet"
                  className="mt-1"
                />
              </div>
            )}

            {sessionData.type === 'offline' && (
              <div>
                <Label htmlFor="location">Место проведения</Label>
                <Input
                  id="location"
                  value={sessionData.location}
                  onChange={(e) => setSessionData({...sessionData, location: e.target.value})}
                  placeholder="Адрес, кафе, офис..."
                  className="mt-1"
                />
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowScheduleDialog(false);
              setSelectedDate(undefined);
              setSessionData({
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
            <Button onClick={handleScheduleSession} className="bg-gradient-to-r from-emerald-500 to-teal-500">
              <Calendar className="size-4 mr-2" />
              Запланировать сессию
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Подсказка создать сессию после принятия заявки */}
      <Dialog open={showSchedulePromptDialog} onOpenChange={setShowSchedulePromptDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Заявка принята! 🎉</DialogTitle>
            <DialogDescription>
              Вы приняли заявку от {acceptedApplication?.menteeName}. Хотите запланировать первую сессию?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-xl">
              <Avatar className="size-12">
                <AvatarImage src={acceptedApplication?.menteeAvatar} />
                <AvatarFallback>{acceptedApplication?.menteeName?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{acceptedApplication?.menteeName}</p>
                <p className="text-sm text-gray-500">{acceptedApplication?.menteeEmail}</p>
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
                  handleOpenScheduleDialog(acceptedApplication);
                }
                setShowSchedulePromptDialog(false);
              }} 
              className="bg-gradient-to-r from-emerald-500 to-teal-500"
            >
              <Calendar className="size-4 mr-2" />
              Запланировать сессию
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Диалог подтверждения отклонения ученика */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <UserX className="size-5" />
              Прекратить менторство
            </DialogTitle>
            <DialogDescription className="space-y-3">
              <p className="text-gray-700">
                Вы собираетесь прекратить менторство с <span className="font-semibold">{applicationToReject?.menteeName}</span>.
              </p>
              <p className="text-gray-500 text-sm">
                Это действие отменит все запланированные сессии и уведомит ученика о прекращении менторства.
              </p>
              <div className="mt-4">
                <Label htmlFor="reject-reason">Причина (необязательно)</Label>
                <Textarea
                  id="reject-reason"
                  placeholder="Укажите причину прекращения менторства..."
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
              <UserX className="size-4 mr-2" />
              Прекратить менторство
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Диалог подтверждения удаления заявки */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <Trash2 className="size-5" />
              Удалить заявку
            </DialogTitle>
            <DialogDescription className="space-y-3">
              <p className="text-gray-700">
                Вы собираетесь удалить заявку от <span className="font-semibold">{applicationToDelete?.menteeName}</span>.
              </p>
              <p className="text-gray-500 text-sm">
                Это действие необратимо. Заявка будет полностью удалена из системы.
              </p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowDeleteDialog(false);
              setApplicationToDelete(null);
            }}>
              Отмена
            </Button>
            <Button 
              onClick={handleConfirmDelete}
              variant="destructive"
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Trash2 className="size-4 mr-2" />
              Удалить заявку
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}