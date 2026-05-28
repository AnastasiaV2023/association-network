import { useEffect, useState } from 'react';
import { useAppSelector } from '../store/hooks';
import { notificationService, Notification } from './notificationService';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ScrollArea } from '../components/ui/scroll-area';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  Trash2, 
  MessageSquare,
  Briefcase,
  GraduationCap,
  Calendar,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export function NotificationsPage() {
  const { currentUser, isAuthenticated } = useAppSelector((state) => state.auth);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, [currentUser]);

  const loadNotifications = () => {
    setLoading(true);
    if (currentUser?.id) {
      const userNotifications = notificationService.getNotifications(currentUser.id);
      setNotifications(userNotifications);
    }
    setLoading(false);
  };

  const handleMarkAsRead = (notificationId: string) => {
    notificationService.markAsRead(notificationId);
    loadNotifications();
    toast.success('Уведомление помечено как прочитанное');
  };

  const handleMarkAllAsRead = () => {
    if (currentUser?.id) {
      notificationService.markAllAsRead(currentUser.id);
      loadNotifications();
      toast.success('Все уведомления помечены как прочитанные');
    }
  };

  const handleDeleteNotification = (notificationId: string) => {
    notificationService.deleteNotification(notificationId);
    loadNotifications();
    toast.success('Уведомление удалено');
  };

  const handleClearAll = () => {
    if (currentUser?.id) {
      notificationService.clearAllNotifications(currentUser.id);
      loadNotifications();
      toast.success('Все уведомления удалены');
    }
  };

  const getNotificationIcon = (type: Notification['type']) => {
    if (type.includes('accepted') || type === 'mentor_application_approved') {
      return <CheckCircle className="size-5 text-green-600" />;
    }
    if (type.includes('rejected') || type === 'mentor_application_rejected') {
      return <XCircle className="size-5 text-emerald-700" />;
    }
    if (type === 'session_scheduled') {
      return <Calendar className="size-5 text-emerald-600" />;
    }
    return <Bell className="size-5 text-emerald-600" />;
  };

  const getNotificationBadge = (type: Notification['type']) => {
    if (type.includes('accepted') || type === 'mentor_application_approved') {
      return <Badge className="bg-green-100 text-green-700">Одобрено</Badge>;
    }
    if (type.includes('rejected') || type === 'mentor_application_rejected') {
      return <Badge className="bg-gray-100 text-gray-700">Отклонено</Badge>;
    }
    if (type === 'session_scheduled') {
      return <Badge className="bg-emerald-100 text-emerald-700">Сессия</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-700">Уведомление</Badge>;
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="rounded-3xl">
          <CardContent className="pt-12 pb-12 text-center">
            <AlertCircle className="size-16 mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Требуется авторизация</h2>
            <p className="text-gray-500">Войдите в систему, чтобы видеть уведомления</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="size-14 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
            <Bell className="size-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
              Уведомления
            </h1>
            <p className="text-gray-500">
              {unreadCount > 0 
                ? `У вас ${unreadCount} непрочитанных уведомлений`
                : 'Нет новых уведомлений'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button 
              variant="outline" 
              onClick={handleMarkAllAsRead}
              className="rounded-xl"
            >
              <CheckCheck className="size-4 mr-2" />
              Прочитать все
            </Button>
          )}
          {notifications.length > 0 && (
            <Button 
              variant="outline" 
              onClick={handleClearAll}
              className="rounded-xl text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50"
            >
              <Trash2 className="size-4 mr-2" />
              Очистить все
            </Button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      <Card className="rounded-3xl border-2 border-emerald-100/50 shadow-xl">
        <CardHeader className="border-b border-emerald-100/50">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="size-5" />
            История уведомлений
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="text-center py-12">
              <div className="size-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-500">Загрузка уведомлений...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell className="size-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Нет уведомлений</h3>
              <p className="text-gray-500">
                Уведомления появятся здесь, когда будут происходить события:
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                <Badge variant="outline" className="text-xs">
                  <Briefcase className="size-3 mr-1" /> Отклики на вакансии
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <GraduationCap className="size-3 mr-1" /> Заявки на менторство
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Calendar className="size-3 mr-1" /> Запланированные сессии
                </Badge>
              </div>
            </div>
          ) : (
            <ScrollArea className="h-[600px]">
              <div className="divide-y divide-emerald-50">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id}
                    className={`p-4 hover:bg-emerald-50/50 transition-colors ${
                      !notification.isRead ? 'bg-emerald-50/30' : ''
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`size-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        notification.type.includes('accepted') || notification.type === 'mentor_application_approved'
                          ? 'bg-green-100'
                          : notification.type.includes('rejected') || notification.type === 'mentor_application_rejected'
                            ? 'bg-gray-100'
                            : 'bg-emerald-100'
                      }`}>
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`font-semibold ${!notification.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                            {notification.title}
                          </h4>
                          {getNotificationBadge(notification.type)}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {notification.message}
                        </p>
                        <div className="flex items-center gap-3">
                          <p className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: ru })}
                          </p>
                          {!notification.isRead && (
                            <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-600 border-emerald-200">
                              Новое
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {!notification.isRead && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 hover:bg-emerald-50"
                            onClick={() => handleMarkAsRead(notification.id)}
                            title="Прочитано"
                          >
                            <Check className="size-4 text-emerald-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 hover:bg-emerald-50 hover:text-emerald-700"
                          onClick={() => handleDeleteNotification(notification.id)}
                          title="Удалить"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-100">
        <CardContent className="pt-6">
          <h3 className="font-semibold text-emerald-800 mb-3">💡 Как получать уведомления</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• <strong>Отклики на вакансии</strong> — подавайте заявки на вакансии</li>
            <li>• <strong>Заявки на менторство</strong> — подавайте заявки менторам</li>
            <li>• <strong>Статус ментора</strong> — подавайте заявку на статус ментора</li>
            <li>• <strong>Сессии менторства</strong> — менторы будут планировать сессии с вами</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
