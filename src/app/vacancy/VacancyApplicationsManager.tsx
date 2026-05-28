import { useState, useEffect } from 'react';
import { useAppSelector } from '../store/hooks';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Textarea } from '../components/ui/textarea';
import { getEmployerStatusColor } from '../config/helpers';
import { Label } from '../components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { vacancyApplicationService } from './services/vacancyApplicationService';
import { VacancyApplication } from './types';
import { 
  CheckCircle, 
  XCircle, 
  Eye, 
  Clock,
  Briefcase,
  FileText,
  ExternalLink,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { notificationService } from '../pages/notificationService';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export function VacancyApplicationsManager() {
  const { currentUser } = useAppSelector((state) => state.auth);
  const [applications, setApplications] = useState<VacancyApplication[]>([]);
  const [selectedApplication, setSelectedApplication] = useState<VacancyApplication | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [statusNotes, setStatusNotes] = useState('');
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState<VacancyApplication['status']>('pending');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    const allApplications = vacancyApplicationService.getAllApplications();
    // Ensure appliedAt is a Date object
    const applicationsWithDates = allApplications.map(app => ({
      ...app,
      appliedAt: new Date(app.appliedAt)
    }));
    setApplications(applicationsWithDates.sort((a, b) => b.appliedAt.getTime() - a.appliedAt.getTime()));
  };

  const getStatusIcon = (status: VacancyApplication['status']) => {
    switch (status) {
      case 'pending': return <Clock className="size-4" />;
      case 'accepted': return <CheckCircle className="size-4" />;
      case 'rejected': return <XCircle className="size-4" />;
      default: return null;
    }
  };

  const getStatusLabel = (status: VacancyApplication['status']) => {
    switch (status) {
      case 'pending': return 'На рассмотрении';
      case 'accepted': return 'Принято';
      case 'rejected': return 'Отклонено';
      default: return status;
    }
  };

  const updateApplicationStatus = async () => {
    if (!selectedApplication) return;
    
    setLoading(true);
    try {
      const result = vacancyApplicationService.updateApplicationStatus(
        selectedApplication.id, 
        newStatus, 
        statusNotes || undefined
      );
      
      if (result.success) {
        toast.success('Статус заявки обновлен');

        // Отправляем уведомления обеим сторонам
        if (selectedApplication) {
          if (newStatus === 'accepted' || newStatus === 'rejected') {
            // Уведомление кандидату (результат)
            notificationService.notifyVacancyApplication(
              selectedApplication.applicantId,
              selectedApplication.vacancyTitle,
              newStatus
            );
            // Уведомление работодателю/админу (подтверждение действия)
            const notifierId = currentUser?.id || selectedApplication.employerId;
            if (notifierId) {
              notificationService.addNotification({
                userId: notifierId,
                type: newStatus === 'accepted' ? 'vacancy_application_accepted' : 'vacancy_application_rejected',
                title: newStatus === 'accepted' ? 'Кандидат принят ✓' : 'Кандидат отклонён',
                message: newStatus === 'accepted'
                  ? `Вы приняли кандидата ${selectedApplication.applicantName} на вакансию "${selectedApplication.vacancyTitle}".`
                  : `Вы отклонили кандидата ${selectedApplication.applicantName} на вакансию "${selectedApplication.vacancyTitle}".`,
                relatedId: selectedApplication.id,
              });
            }
          } else if (newStatus === 'pending') {
            // Уведомление о восстановлении заявки
            notificationService.addNotification({
              userId: selectedApplication.applicantId,
              type: 'vacancy_application_accepted',
              title: 'Отклик восстановлен',
              message: `Ваш отклик на вакансию "${selectedApplication.vacancyTitle}" был восстановлен на повторное рассмотрение.`,
              relatedId: selectedApplication.id,
            });
          }
        }

        setShowStatusDialog(false);
        setStatusNotes('');
        setSelectedApplication(null);
        loadApplications();
      } else {
        toast.error(result.error || 'Не удалось обновить статус');
      }
    } catch (error) {
      toast.error('Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  const openStatusDialog = (application: VacancyApplication, status: VacancyApplication['status']) => {
    setSelectedApplication(application);
    setNewStatus(status);
    setStatusNotes(application.statusNotes || '');
    setShowStatusDialog(true);
  };

  const ApplicationCard = ({ application }: { application: VacancyApplication }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="size-12">
              <AvatarImage src={application.resume} alt={application.applicantName} />
              <AvatarFallback>{application.applicantName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{application.applicantName}</h3>
              <p className="text-sm text-emerald-600">{application.applicantEmail}</p>
              <p className="text-sm text-emerald-600">{application.vacancyTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(application.status)}
            <Badge className={getEmployerStatusColor(application.status)}>
              {getStatusLabel(application.status)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium mb-1">Сопроводительное письмо:</p>
            <p className="text-sm text-emerald-600 line-clamp-3">{application.coverLetter}</p>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-emerald-600">
            <div className="flex items-center gap-1">
              <Calendar className="size-4" />
              {formatDistanceToNow(application.appliedAt, { addSuffix: true, locale: ru })}
            </div>
            {application.expectedSalary && (
              <div className="flex items-center gap-1">
                <Briefcase className="size-4" />
                {application.expectedSalary}
              </div>
            )}
          </div>

          {(application.resume || application.portfolio) && (
            <div className="flex flex-wrap gap-2">
              {application.resume && (
                <Badge variant="outline" className="text-xs">
                  <FileText className="size-3 mr-1" />
                  Резюме
                </Badge>
              )}
              {application.portfolio && (
                <Badge variant="outline" className="text-xs">
                  <ExternalLink className="size-3 mr-1" />
                  Портфолио
                </Badge>
              )}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                setSelectedApplication(application);
                setShowDetailsDialog(true);
              }}
            >
              <Eye className="size-4 mr-2" />
              Подробности
            </Button>
            
            {(application.status === 'accepted') && (
              <>
                <Button 
                  size="sm"
                  onClick={() => openStatusDialog(application, 'accepted')}
                >
                  <CheckCircle className="size-4 mr-2" />
                  Принять
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => openStatusDialog(application, 'rejected')}
                >
                  <XCircle className="size-4 mr-2" />
                  Отклонить
                </Button>
              </>
            )}
          </div>

          {application.statusNotes && (
            <div className="mt-2 p-2 bg-emerald-50 rounded text-sm">
              <p className="font-medium text-emerald-800">Заметки:</p>
              <p className="text-emerald-600">{application.statusNotes}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Управление откликами на вакансии</h2>
        <p className="text-emerald-600">
          Просматривайте и управляйте откликами на вакансии от выпускников
        </p>
      </div>

      {/* Applications List */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">Все</TabsTrigger>
          <TabsTrigger value="pending">На рассмотрении</TabsTrigger>
          <TabsTrigger value="accepted">Принято</TabsTrigger>
          <TabsTrigger value="rejected">Отклонено</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-6">
          {applications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Briefcase className="size-16 mx-auto mb-4 text-emerald-600" />
                <h3 className="text-lg font-semibold mb-2">Нет откликов</h3>
                <p className="text-emerald-600">Пока нет откликов на вакансии.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {applications.map((application) => (
                <ApplicationCard key={application.id} application={application} />
              ))}
            </div>
          )}
        </TabsContent>

        {(['pending', 'accepted', 'rejected'] as const).map((status) => (
          <TabsContent key={status} value={status} className="space-y-4 mt-6">
            <div className="grid gap-4">
              {applications
                .filter(app => app.status === status)
                .map((application) => (
                  <ApplicationCard key={application.id} application={application} />
                ))}
            </div>
            {applications.filter(app => app.status === status).length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-emerald-600">Нет откликов со статусом "{getStatusLabel(status)}"</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Детали отклика</DialogTitle>
          </DialogHeader>
          {selectedApplication && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <Avatar className="size-16">
                  <AvatarImage src={selectedApplication.resume} alt={selectedApplication.applicantName} />
                  <AvatarFallback>{selectedApplication.applicantName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedApplication.applicantName}</h3>
                  <p className="text-emerald-600">{selectedApplication.applicantEmail}</p>
                  <Badge className={getEmployerStatusColor(selectedApplication.status)}>
                    {getStatusLabel(selectedApplication.status)}
                  </Badge>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Вакансия</h4>
                <p className="text-emerald-600">{selectedApplication.vacancyTitle}</p>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Сопроводительное письмо</h4>
                <p className="text-sm text-emerald-600 whitespace-pre-wrap">{selectedApplication.coverLetter}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedApplication.resume && (
                  <div>
                    <h4 className="font-semibold mb-2">Резюме</h4>
                    <a href={selectedApplication.resume} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                      <ExternalLink className="size-4 inline mr-1" />
                      Открыть резюме
                    </a>
                  </div>
                )}
                {selectedApplication.portfolio && (
                  <div>
                    <h4 className="font-semibold mb-2">Портфолио</h4>
                    <a href={selectedApplication.portfolio} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">
                      <ExternalLink className="size-4 inline mr-1" />
                      Открыть портфолио
                    </a>
                  </div>
                )}
                {selectedApplication.expectedSalary && (
                  <div>
                    <h4 className="font-semibold mb-2">Ожидаемая зарплата</h4>
                    <p className="text-emerald-600">{selectedApplication.expectedSalary}</p>
                  </div>
                )}
              </div>

              {selectedApplication.statusNotes && (
                <div>
                  <h4 className="font-semibold mb-2">Заметки</h4>
                  <p className="text-sm text-emerald-600">{selectedApplication.statusNotes}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setShowDetailsDialog(false)}>
              Закрыть
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Status Update Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Обновить статус заявки</DialogTitle>
            <DialogDescription>
              Измените статус заявки от {selectedApplication?.applicantName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Новый статус</Label>
              <Badge className={getEmployerStatusColor(newStatus)}>
                {getStatusLabel(newStatus)}
              </Badge>
            </div>
            <div>
              <Label htmlFor="notes">Заметки (опционально)</Label>
              <Textarea
                id="notes"
                placeholder="Добавьте заметки о кандидате..."
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusDialog(false)}>
              Отмена
            </Button>
            <Button onClick={updateApplicationStatus} disabled={loading}>
              {loading ? 'Обновление...' : 'Обновить статус'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
