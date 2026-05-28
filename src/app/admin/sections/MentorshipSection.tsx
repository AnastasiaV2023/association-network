import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { Clock, CheckCircle, XCircle, Briefcase, Building2, RefreshCw, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { authService } from '../../profile/services/auth';
import { getInitials } from '../../config/helpers';
import { ViewMentorApplicationDialog } from '../dialogs/AdminDialogs';
import { toast } from 'sonner';
import { MentorApplication } from '../hooks/useAdminData';
import { mentorService } from '../../mentorship';
import { notificationService } from '../../pages/notificationService';

interface MentorshipSectionProps {
  applications: MentorApplication[];
  loading: boolean;
  onRefresh: () => void;
}

export function MentorshipSection({ applications, loading, onRefresh }: MentorshipSectionProps) {
  const [selectedApp, setSelectedApp] = useState<MentorApplication | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);


  const handleApprove = (app: MentorApplication) => {
    const result = authService.updateUserRole(app.userId, 'Mentor');
    if (result.success) {
      mentorService.approveMentor(app.id);
      // Отправляем уведомление пользователю
      notificationService.notifyMentorApplication(app.userId, 'approved');
      toast.success(`Заявка от ${app.userName} одобрена`);
      onRefresh();
    } else {
      toast.error('Не удалось обновить роль пользователя');
    }
  };

  const handleReject = (app: MentorApplication, reason: string) => {
    mentorService.rejectMentor(app.id, reason);
    authService.updateUserRole(app.userId, 'Alumni'); // Убираем роль ментора
    // Отправляем уведомление пользователю
    notificationService.notifyMentorApplication(app.userId, 'rejected', reason);
    toast.success(`Заявка от ${app.userName} отклонена`);
    onRefresh();
  };

  const handleRevoke = (app: MentorApplication) => {
    const reason = prompt('Укажите причину отзыва статуса:');
    if (reason?.trim()) {
      mentorService.revokeMentor(app.id, reason);
      authService.updateUserRole(app.userId, 'Alumni');
      // Отправляем уведомление пользователю с причиной отзыва
      notificationService.notifyMentorApplication(app.userId, 'rejected', `Статус ментора отозван. Причина: ${reason}`);
      toast.success(`Статус ментора для ${app.userName} отозван`);
      onRefresh();
    }
  };

  const handleRestore = (app: MentorApplication) => {
    mentorService.restoreMentor(app.id);
    authService.updateUserRole(app.userId, 'Mentor');
    // Отправляем уведомление пользователю
    notificationService.notifyMentorApplication(app.userId, 'approved', 'Ваш статус ментора был восстановлен.');
    toast.success(`Статус ментора для ${app.userName} восстановлен`);
    onRefresh();
  };

  const ApplicationCard = ({ app }: { app: MentorApplication }) => (
    <div className="p-4 bg-white rounded-xl border-2 hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedApp(app); setDialogOpen(true); }}>
      <div className="flex justify-between items-start">
        <div className="flex gap-3 flex-1">
          <Avatar className="size-12"><AvatarFallback className="bg-emerald-500 text-white">{getInitials(app.userName)}</AvatarFallback></Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold">{app.userName}</span>
              <span className="text-sm text-gray-500">{app.userEmail}</span>
              {app.status === 'pending' && <Badge className="bg-emerald-100 text-emerald-700"><Clock className="size-3 mr-1" />На рассмотрении</Badge>}
              {app.status === 'approved' && <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle className="size-3 mr-1" />Одобрено</Badge>}
              {app.status === 'rejected' && <Badge className="bg-gray-100 text-gray-700"><XCircle className="size-3 mr-1" />Отклонено</Badge>}
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
              <Briefcase className="size-3" />{app.currentJob || '—'} <Building2 className="size-3" />{app.company || '—'}
            </div>
            <p className="text-gray-600 text-sm line-clamp-1 mt-1">{app.bio}</p>
            <p className="text-xs text-gray-400 mt-1">Подано: {formatDistanceToNow(new Date(app.submittedAt), { addSuffix: true, locale: ru })}</p>
          </div>
        </div>
        <div className="flex gap-1 ml-4">
          {app.status === 'pending' && (
            <><Button size="sm" onClick={(e) => { e.stopPropagation(); handleApprove(app); }} className="bg-green-500 text-white"><CheckCircle className="size-3 mr-1" />Одобрить</Button>
            <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); const reason = prompt('Укажите причину отказа:'); if (reason?.trim()) handleReject(app, reason); }}><XCircle className="size-3 mr-1" />Отклонить</Button></>
          )}
          {app.status === 'approved' && (
            <Button size="sm" variant="destructive" onClick={(e) => { e.stopPropagation(); handleRevoke(app); }}><XCircle className="size-3 mr-1" />Отозвать</Button>
          )}
          {app.status === 'rejected' && app.revokedAt && (
            <Button size="sm" onClick={(e) => { e.stopPropagation(); handleRestore(app); }} className="bg-emerald-500 text-white"><RefreshCw className="size-3 mr-1" />Восстановить</Button>
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="size-8 animate-spin text-emerald-600" /></div>;
  }

  return (
    <>
      {/* Список заявок */}
      <Card className="rounded-3xl">
        <CardHeader><CardTitle className="text-2xl">Заявки на статус ментора</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          {applications.filter(a => a.status === 'pending').length > 0 && (<div><h3 className="font-semibold mb-3 text-emerald-600">На рассмотрении</h3><div className="space-y-3">{applications.filter(a => a.status === 'pending').map(app => <ApplicationCard key={app.id} app={app} />)}</div></div>)}
          {applications.filter(a => a.status === 'approved').length > 0 && (<div><h3 className="font-semibold mb-3 text-green-600">Одобренные</h3><div className="space-y-3">{applications.filter(a => a.status === 'approved').map(app => <ApplicationCard key={app.id} app={app} />)}</div></div>)}
          {applications.filter(a => a.status === 'rejected').length > 0 && (<div><h3 className="font-semibold mb-3 text-emerald-600">Отклоненные</h3><div className="space-y-3">{applications.filter(a => a.status === 'rejected').map(app => <ApplicationCard key={app.id} app={app} />)}</div></div>)}
          {applications.length === 0 && <div className="text-center py-8 text-gray-500">Заявок пока нет</div>}
        </CardContent>
      </Card>

      {/* Диалог */}
      <ViewMentorApplicationDialog 
        open={dialogOpen} 
        onOpenChange={setDialogOpen} 
        application={selectedApp} 
        onApprove={handleApprove}
        onReject={handleReject}
        onRevoke={handleRevoke}
        onRestore={handleRestore}
      />
    </>
  );
}