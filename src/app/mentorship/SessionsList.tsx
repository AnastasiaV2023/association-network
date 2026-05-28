import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { 
  Calendar, 
  Clock, 
  Video, 
  MapPin, 
  MessageSquare,
  Star,
  CheckCircle2,
  XCircle,
  Play
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { getInterviewStatusColor, getInterviewStatusText } from '../config/helpers';
import { ru } from 'date-fns/locale';
import { mentorshipSessionService } from './services';
import { MentorshipSession } from './types';

interface SessionsListProps {
  userId: string;
  role: 'mentor' | 'mentee';
}

export function SessionsList({ userId, role }: SessionsListProps) {
  const [, setSessions] = useState<MentorshipSession[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<MentorshipSession[]>([]);
  const [pastSessions, setPastSessions] = useState<MentorshipSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState<MentorshipSession | null>(null);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [feedbackData, setFeedbackData] = useState({ rating: 5, feedback: '' });

  useEffect(() => {
    loadSessions();
  }, [userId, role]);

  const loadSessions = () => {
    setLoading(true);
    try {
      const upcoming = mentorshipSessionService.getUpcomingSessions(userId, role);
      const past = mentorshipSessionService.getPastSessions(userId, role);
      setUpcomingSessions(upcoming);
      setPastSessions(past);
      setSessions([...upcoming, ...past]);
    } catch (error) {
      toast.error('Не удалось загрузить сессии');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSession = (session: MentorshipSession) => {
    const result = mentorshipSessionService.cancelSession(session.id, 'Отменено пользователем');
    if (result.success) {
      toast.success('Сессия отменена');
      loadSessions();
    } else {
      toast.error(result.error || 'Не удалось отменить сессию');
    }
  };

  const handleCompleteSession = (session: MentorshipSession) => {
    const result = mentorshipSessionService.completeSession(
      session.id,
      feedbackData.feedback,
      feedbackData.rating
    );
    if (result.success) {
      toast.success('Сессия завершена! Спасибо за отзыв.');
      setShowFeedbackDialog(false);
      setFeedbackData({ rating: 5, feedback: '' });
      loadSessions();
    } else {
      toast.error(result.error || 'Не удалось завершить сессию');
    }
  };

  const getSessionTypeIcon = (type: MentorshipSession['type']) => {
    switch (type) {
      case 'video': return <Video className="size-4" />;
      case 'offline': return <MapPin className="size-4" />;
      case 'chat': return <MessageSquare className="size-4" />;
      default: return <Clock className="size-4" />;
    }
  };

  const renderSessionCard = (session: MentorshipSession, isPastSession: boolean = false) => (
    <Card key={session.id} className={`hover:shadow-md transition-shadow ${isPastSession ? 'opacity-75' : ''}`}>
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <Avatar className="size-12">
            <AvatarImage src={role === 'mentor' ? '' : ''} />
            <AvatarFallback className="bg-emerald-500 text-white">
              {role === 'mentor' 
                ? session.menteeName.split(' ').map(n => n[0]).join('')
                : session.mentorName.split(' ').map(n => n[0]).join('')
              }
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
              <div>
                <h4 className="font-semibold">{session.title}</h4>
                <p className="text-sm text-gray-500">
                  {role === 'mentor' ? session.menteeName : session.mentorName}
                </p>
              </div>
              <Badge className={getInterviewStatusColor(session.status)}>
                {getInterviewStatusText(session.status)}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-3">
              <div className="flex items-center gap-1">
                <Calendar className="size-4" />
                <span>{format(new Date(session.scheduledAt), 'dd MMM yyyy', { locale: ru })}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="size-4" />
                <span>{format(new Date(session.scheduledAt), 'HH:mm')} ({session.duration} мин)</span>
              </div>
              <div className="flex items-center gap-1">
                {getSessionTypeIcon(session.type)}
                <span>
                  {session.type === 'video' ? 'Видео' : 
                   session.type === 'offline' ? 'Офлайн' : 'Чат'}
                </span>
              </div>
            </div>

            {session.description && (
              <p className="text-sm text-gray-600 mt-3 line-clamp-2">{session.description}</p>
            )}

            {/* Rating display for completed sessions */}
            {isPastSession && session.rating && (
              <div className="flex items-center gap-1 mt-3">
                <span className="text-sm text-gray-500">Оценка:</span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star 
                      key={star} 
                      className={`size-4 ${star <= session.rating! ? 'text-emerald-500 fill-emerald-500' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Actions for upcoming sessions */}
            {!isPastSession && session.status === 'scheduled' && (
              <div className="flex gap-2 mt-4">
                {session.type === 'video' && session.meetingLink && (
                  <Button size="sm" className="bg-green-500 hover:bg-green-600">
                    <Play className="size-4 mr-1" />
                    Присоединиться
                  </Button>
                )}
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    setSelectedSession(session);
                    setShowFeedbackDialog(true);
                  }}
                >
                  <CheckCircle2 className="size-4 mr-1" />
                  Завершить
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                  onClick={() => handleCancelSession(session)}
                >
                  <XCircle className="size-4 mr-1" />
                  Отменить
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="size-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Загрузка сессий...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Upcoming Sessions */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="size-5" />
            Предстоящие сессии ({upcomingSessions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingSessions.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="size-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Нет запланированных сессий</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingSessions.map(session => renderSessionCard(session))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Past Sessions */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="size-5" />
            Прошедшие сессии ({pastSessions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pastSessions.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="size-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Нет прошедших сессий</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pastSessions.map(session => renderSessionCard(session, true))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Feedback Dialog */}
      <Dialog open={showFeedbackDialog} onOpenChange={setShowFeedbackDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Завершение сессии</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Оценка</Label>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setFeedbackData({ ...feedbackData, rating: star })}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star 
                      className={`size-8 ${star <= feedbackData.rating ? 'text-emerald-500 fill-emerald-500' : 'text-gray-300'}`} 
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Отзыв (необязательно)</Label>
              <Textarea
                placeholder="Поделитесь впечатлениями о сессии..."
                value={feedbackData.feedback}
                onChange={(e) => setFeedbackData({ ...feedbackData, feedback: e.target.value })}
                rows={4}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFeedbackDialog(false)}>
              Отмена
            </Button>
            <Button onClick={() => selectedSession && handleCompleteSession(selectedSession)}>
              Завершить сессию
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}