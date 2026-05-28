import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { getStatusColor, getStatusText } from '../config/helpers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { MultiSelect } from '../components/ui/multi-select';
import {  
  Clock, 
  CheckCircle2, 
  Target,
  BookOpen,
  XCircle,
  Edit,
  Trash2,
  Save,
  X,
  Search,
  UserCheck,
  UserX,
  MessageCircle
} from 'lucide-react';
import { mentorshipService } from './services/mentorshipService';
import type { MentorshipApplication } from './types';
import { messagesService } from '../chat/messagesService';
import { notificationService } from '../pages/notificationService';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';

interface MenteeDashboardProps {
  menteeId: string;
  onApplicationUpdated?: () => void;
}

export function MenteeDashboard({ menteeId, onApplicationUpdated }: MenteeDashboardProps) {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<MentorshipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingApplication, setEditingApplication] = useState<MentorshipApplication | null>(null);
  const [editFormData, setEditFormData] = useState({
    goals: '',
    experience: '',
    preferredTime: '',
    sessionType: '',
    duration: ''
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState<MentorshipApplication | null>(null);
  
  // Диалог отказа от сотрудничества
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [applicationToReject, setApplicationToReject] = useState<MentorshipApplication | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  
  // Состояния для поиска и фильтра
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilters, setStatusFilters] = useState<string[]>([]);

  const loadApplications = () => {
    setLoading(true);
    try {
      const menteeApplications = mentorshipService.getMenteeApplications(menteeId);
      setApplications(menteeApplications);
    } catch (error) {
      toast.error('Не удалось загрузить заявки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, [menteeId]);

  const handleEditClick = (application: MentorshipApplication) => {
    setEditingApplication(application);
    setEditFormData({
      goals: application.menteeGoals,
      experience: application.menteeExperience,
      preferredTime: application.preferredTime,
      sessionType: application.sessionType,
      duration: application.duration
    });
  };

  const handleEditSubmit = () => {
    if (!editingApplication) return;

    const result = mentorshipService.updateApplication(editingApplication.id, {
      menteeGoals: editFormData.goals,
      menteeExperience: editFormData.experience,
      preferredTime: editFormData.preferredTime,
      sessionType: editFormData.sessionType,
      duration: editFormData.duration
    });

    if (result.success) {
      toast.success('Заявка успешно обновлена');
      loadApplications();
      setEditingApplication(null);
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось обновить заявку');
    }
  };

  const handleDeleteClick = (application: MentorshipApplication) => {
    setApplicationToDelete(application);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!applicationToDelete) return;

    const result = mentorshipService.deleteApplication(applicationToDelete.id);
    
    if (result.success) {
      toast.success('Заявка успешно удалена');
      loadApplications();
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось удалить заявку');
    }
    
    setDeleteDialogOpen(false);
    setApplicationToDelete(null);
  };

  // Открыть диалог отказа от сотрудничества
  const handleOpenRejectDialog = (application: MentorshipApplication) => {
    setApplicationToReject(application);
    setRejectReason('');
    setShowRejectDialog(true);
  };

  // Подтвердить отказ от сотрудничества
  const handleConfirmReject = () => {
    if (!applicationToReject) return;

    const result = mentorshipService.updateApplicationStatus(
      applicationToReject.id, 
      'rejected'
    );
    
    if (result.success) {
      toast.success(`Вы отказались от сотрудничества с ${applicationToReject.mentorName}`);
      
      // Уведомление ментору об отказе
      notificationService.addNotification({
        userId: applicationToReject.mentorId,
        type: 'mentorship_rejected',
        title: 'Ученик отказался от сотрудничества',
        message: `${applicationToReject.menteeName} отказался от менторства с вами.${rejectReason ? ` Причина: ${rejectReason}` : ''}`,
        relatedId: applicationToReject.id,
      });
      
      loadApplications();
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось отказаться от сотрудничества');
    }
    
    setShowRejectDialog(false);
    setApplicationToReject(null);
    setRejectReason('');
  };

  // Восстановить заявку
  const handleRestoreApplication = (application: MentorshipApplication) => {
    const result = mentorshipService.updateApplicationStatus(application.id, 'pending');
    
    if (result.success) {
      toast.success(`Заявка к ${application.mentorName} восстановлена`);
      
      // Уведомление ментору о восстановлении заявки
      notificationService.addNotification({
        userId: application.mentorId,
        type: 'mentorship_accepted',
        title: 'Заявка на менторство восстановлена',
        message: `${application.menteeName} восстановил заявку на менторство с вами.`,
        relatedId: application.id,
      });
      
      loadApplications();
      onApplicationUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось восстановить заявку');
    }
  };

  // Открыть чат с ментором
  const handleOpenChat = (application: MentorshipApplication) => {
    const chat = messagesService.getOrCreateChat({
      id: application.mentorId,
      name: application.mentorName,
      avatar: application.mentorAvatar
    });
    navigate('/messages', { state: { selectedChatId: chat.id } });
    toast.success(`Чат с ${application.mentorName} открыт`);
  };

  const getStatusIcon = (status: MentorshipApplication['status']) => {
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
            <BookOpen className="size-5" />
            Мои заявки ({applications.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Поиск и фильтр */}
          {applications.length > 0 && (
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-emerald-600" />
                <Input
                  placeholder="Поиск по имени ментора..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 rounded-xl border-emerald-200 focus:border-emerald-500"
                />
              </div>
              <MultiSelect
                options={[
                  { value: 'pending', label: 'На рассмотрении' },
                  { value: 'accepted', label: 'Принятые' },
                  { value: 'rejected', label: 'Отклонённые' }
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
                app.mentorName.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesStatus = statusFilters.length === 0 || statusFilters.includes(app.status);
              return matchesSearch && matchesStatus;
            });

            if (filteredApplications.length === 0) {
              return (
                <div className="text-center py-12">
                  <Target className="size-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery || statusFilters.length > 0 ? 'Заявки не найдены' : 'Нет активных заявок'}
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {searchQuery || statusFilters.length > 0 
                      ? 'Попробуйте изменить параметры поиска'
                      : 'У вас пока нет заявок на менторство. Найдите подходящего ментора и подайте заявку.'}
                  </p>
                  {!searchQuery && statusFilters.length === 0 && (
                    <Button onClick={() => window.location.href = '/mentorship?tab=find-mentors'}>
                      Найти менторов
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
                          <AvatarImage src={application.mentorAvatar} alt={application.mentorName} />
                          <AvatarFallback className="bg-emerald-500 text-white">
                            {application.mentorName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                            <div>
                              <h4 className="font-semibold text-lg">{application.mentorName}</h4>
                              <p className="text-sm text-gray-500">{application.mentorTitle}</p>
                              <p className="text-sm text-gray-500">{application.mentorCompany}</p>
                            </div>
                            <Badge className={getStatusColor(application.status)}>
                              {getStatusIcon(application.status)}
                              {getStatusText(application.status)}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-sm">
                            <div>
                              <p className="text-gray-500 text-xs">Цели</p>
                              <p className="font-medium">{application.menteeGoals}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Опыт</p>
                              <p className="font-medium line-clamp-2">{application.menteeExperience}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Предпочитаемое время</p>
                              <p className="font-medium">{application.preferredTime}</p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t">
                            <span className="text-xs text-gray-400">
                              Подано: {formatDistanceToNow(new Date(application.appliedAt), { addSuffix: true, locale: ru })}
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
                            
                            {/* Кнопки для принятых заявок - отказ от сотрудничества */}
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
                            
                            {application.mentorNotes && (
                              <span className="text-xs text-emerald-600">
                                Есть заметки от ментора
                              </span>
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

      {/* Edit Application Dialog */}
      <Dialog open={!!editingApplication} onOpenChange={() => setEditingApplication(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>Редактирование заявки</DialogTitle>
          </DialogHeader>
          
          {editingApplication && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <Avatar className="size-12">
                  <AvatarImage src={editingApplication.mentorAvatar} />
                  <AvatarFallback>{editingApplication.mentorName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{editingApplication.mentorName}</h3>
                  <p className="text-sm text-gray-500">{editingApplication.mentorTitle}</p>
                  <p className="text-sm text-gray-500">{editingApplication.mentorCompany}</p>
                </div>
              </div>

              <div>
                <Label htmlFor="edit-goals">Ваши цели *</Label>
                <Textarea
                  id="edit-goals"
                  placeholder="Расскажите, чего вы хотите достичь с помощью менторства..."
                  value={editFormData.goals}
                  onChange={(e) => setEditFormData({...editFormData, goals: e.target.value})}
                  className="min-h-[100px] mt-1"
                />
              </div>

              <div>
                <Label htmlFor="edit-experience">Ваш текущий опыт *</Label>
                <Textarea
                  id="edit-experience"
                  placeholder="Опишите ваш опыт и навыки в этой области..."
                  value={editFormData.experience}
                  onChange={(e) => setEditFormData({...editFormData, experience: e.target.value})}
                  className="min-h-[100px] mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-preferred-time">Предпочитаемое время *</Label>
                  <Select value={editFormData.preferredTime} onValueChange={(value) => setEditFormData({...editFormData, preferredTime: value})}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Выберите время" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="morning">Утро (9:00 - 12:00)</SelectItem>
                      <SelectItem value="afternoon">День (12:00 - 18:00)</SelectItem>
                      <SelectItem value="evening">Вечер (18:00 - 21:00)</SelectItem>
                      <SelectItem value="weekend">Выходные</SelectItem>
                    </SelectContent>
                  </Select>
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
            <DialogTitle>Удаление заявки</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить заявку к ментору <strong>{applicationToDelete?.mentorName}</strong>?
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
              Вы собираетесь отказаться от сотрудничества с ментором <strong>{applicationToReject?.mentorName}</strong>.
            </p>
            <p className="text-gray-500 text-sm">
              Это действие отменит все запланированные сессии и уведомит ментора о прекращении менторства.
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