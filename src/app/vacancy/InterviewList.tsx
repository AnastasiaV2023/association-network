import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { getInterviewStatusColor, getInterviewStatusText } from '../config/helpers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  Clock, 
  CheckCircle, 
  Video,
  MapPin,
  MessageSquare,
  Star,
  Edit,
  Trash2,
  Save,
  X,
  FileText,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';
import { vacancyInterviewService, VacancyInterview } from './services/vacancyInterviewService';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface InterviewListProps {
  userId: string;
  role: 'employer' | 'applicant';
}

export function InterviewList({ userId, role }: InterviewListProps) {
  const [interviews, setInterviews] = useState<VacancyInterview[]>([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState<VacancyInterview[]>([]);
  const [pastInterviews, setPastInterviews] = useState<VacancyInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInterview, setSelectedInterview] = useState<VacancyInterview | null>(null);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [feedbackData, setFeedbackData] = useState({ rating: 5, feedback: '' });
  const [editingNotes, setEditingNotes] = useState<VacancyInterview | null>(null);
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    loadInterviews();
  });

  const loadInterviews = () => {
    setLoading(true);
    try {
      const upcoming = vacancyInterviewService.getUpcomingInterviews(userId, role);
      const past = vacancyInterviewService.getPastInterviews(userId, role);
      setUpcomingInterviews(upcoming);
      setPastInterviews(past);
      setInterviews([...upcoming, ...past]);
    } catch (error) {
      toast.error('Не удалось загрузить собеседования');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelInterview = (interview: VacancyInterview) => {
    const result = vacancyInterviewService.cancelInterview(interview.id, 'Отменено пользователем');
    if (result.success) {
      toast.success('Собеседование отменено');
      loadInterviews();
    } else {
      toast.error(result.error || 'Не удалось отменить собеседование');
    }
  };

  const handleCompleteInterview = (interview: VacancyInterview) => {
    if (!feedbackData.feedback.trim()) {
      toast.error('Пожалуйста, оставьте обратную связь');
      return;
    }

    const result = vacancyInterviewService.completeInterview(
      interview.id,
      feedbackData.feedback,
      feedbackData.rating
    );
    
    if (result.success) {
      toast.success('Собеседование завершено с оценкой ' + feedbackData.rating);
      setShowFeedbackDialog(false);
      setFeedbackData({ rating: 5, feedback: '' });
      loadInterviews();
    } else {
      toast.error(result.error || 'Не удалось завершить собеседование');
    }
  };

  const handleUpdateNotes = () => {
    if (!editingNotes || !newNotes.trim()) return;

    const result = vacancyInterviewService.updateInterview(editingNotes.id, { notes: newNotes });
    if (result.success) {
      toast.success('Заметки обновлены');
      setEditingNotes(null);
      loadInterviews();
    } else {
      toast.error(result.error || 'Не удалось обновить заметки');
    }
  };

  const getSessionTypeIcon = (type: VacancyInterview['type']) => {
    switch (type) {
      case 'video': return <Video className="size-4" />;
      case 'offline': return <MapPin className="size-4" />;
      case 'chat': return <MessageSquare className="size-4" />;
      default: return <Clock className="size-4" />;
    }
  };

  const renderInterviewCard = (interview: VacancyInterview, isPastSession: boolean = false) => (
    <Card key={interview.id} className={`hover:shadow-md transition-shadow ${isPastSession ? 'opacity-75' : ''}`}>
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <Avatar className="size-12 ring-2 ring-emerald-100">
            {role === 'employer' ? (
              <>
                <AvatarImage src={interview.applicantAvatar} />
                <AvatarFallback className="bg-emerald-500 text-white">
                  {interview.applicantName.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </>
            ) : (
              <>
                <AvatarFallback className="bg-emerald-500 text-white">
                  {interview.employerName.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </>
            )}
          </Avatar>
          
          <div className="flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
              <div>
                <h4 className="font-semibold text-lg">{interview.title}</h4>
                <p className="text-sm text-gray-500">
                  {role === 'employer' ? interview.applicantName : interview.employerName}
                </p>
              </div>
              <Badge className={getInterviewStatusColor(interview.status)}>
                {getInterviewStatusText(interview.status)}
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="size-4 text-gray-500" />
                <span>{format(interview.scheduledAt, 'dd MMMM yyyy', { locale: ru })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-gray-500" />
                <span>{format(interview.scheduledAt, 'HH:mm')}</span>
              </div>
              <div className="flex items-center gap-2">
                {getSessionTypeIcon(interview.type)}
                <span>
                  {interview.type === 'video' ? 'Видео' : interview.type === 'offline' ? 'Очно' : 'Чат'}
                </span>
              </div>
            </div>
            
            {interview.description && (
              <p className="text-sm text-gray-600 mt-3">
                {interview.description}
              </p>
            )}

            {/* Кнопки действий */}
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t">
              {interview.status === 'scheduled' && (
                <>
                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedInterview(interview);
                      setNewNotes(interview.notes || '');
                      setEditingNotes(interview);
                    }}
                    className="rounded-xl"
                  >
                    <Edit className="size-4 mr-1" />
                    Заметки
                  </Button>
                  <Button 
                    size="sm"
                    variant="outline"
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      handleCancelInterview(interview);
                    }}
                    className="rounded-xl text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-4 mr-1" />
                    Отменить
                  </Button>
                  <Button 
                    size="sm"
                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      setSelectedInterview(interview);
                      setFeedbackData({ rating: 5, feedback: '' });
                      setShowFeedbackDialog(true);
                    }}
                    className="bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                  >
                    <CheckCircle className="size-4 mr-1" />
                    Завершить
                  </Button>
                </>
              )}
              
              {interview.status === 'completed' && (
                <>
                  {interview.rating && (
                    <div className="flex items-center gap-1 text-emerald-500">
                      <Star className="size-4 fill-current" />
                      <span className="font-medium">{interview.rating.toFixed(1)}</span>
                    </div>
                  )}
                  {interview.feedback && (
                    <p className="text-sm text-gray-600 italic">"{interview.feedback}"</p>
                  )}
                </>
              )}
            </div>

            {/* Заметки */}
            {interview.notes && (
              <div className="mt-3 p-3 bg-emerald-50 rounded-lg">
                <p className="text-sm font-medium text-emerald-800">Заметки:</p>
                <p className="text-sm text-emerald-600 mt-1">{interview.notes}</p>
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
          <p className="text-gray-500">Загрузка собеседований...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Upcoming Interviews */}
      {upcomingInterviews.length > 0 && (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="size-5 text-emerald-600" />
             Собеседования ({upcomingInterviews.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingInterviews.map(interview => renderInterviewCard(interview))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Past Interviews */}
      {pastInterviews.length > 0 && (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="size-5 text-gray-600" />
              Завершённые ({pastInterviews.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pastInterviews.map(interview => renderInterviewCard(interview, true))}
            </div>
          </CardContent>
        </Card>
      )}

      {interviews.length === 0 && (
        <Card className="rounded-2xl text-center py-12">
          <CardContent>
            <Clock className="size-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold mb-2">Нет запланированных собеседований</h3>
            <p className="text-gray-500">
              {role === 'employer' 
                ? 'Запланируйте собеседование с кандидатом после принятия его отклика.'
                : 'Следите за обновлениями - здесь появятся ваши собеседования.'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Feedback Dialog */}
      <Dialog open={showFeedbackDialog} onOpenChange={setShowFeedbackDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Завершение собеседования</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="feedback-rating">Оценка собеседования</Label>
              <Select 
                value={feedbackData.rating.toString()} 
                onValueChange={(value) => setFeedbackData({...feedbackData, rating: parseInt(value)})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <SelectItem key={star} value={star.toString()}>
                      {'⭐'.repeat(star)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="feedback-text">Обратная связь (необязательно)</Label>
              <Textarea
                id="feedback-text"
                placeholder="Оставьте ваши впечатления от собеседования..."
                value={feedbackData.feedback}
                onChange={(e) => setFeedbackData({...feedbackData, feedback: e.target.value})}
                rows={4}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFeedbackDialog(false)}>
              <X className="size-4 mr-2" />
              Отмена
            </Button>
            <Button onClick={() => selectedInterview && handleCompleteInterview(selectedInterview)} className="bg-gradient-to-r from-emerald-500 to-teal-500">
              <Save className="size-4 mr-2" />
              Завершить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Notes Dialog */}
      <Dialog open={!!editingNotes} onOpenChange={() => setEditingNotes(null)}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Редактирование заметок</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="notes">Заметки о собеседовании</Label>
            <Textarea
              id="notes"
              placeholder="Добавьте заметки..."
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              rows={6}
              className="mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingNotes(null)}>
              <X className="size-4 mr-2" />
              Отмена
            </Button>
            <Button onClick={handleUpdateNotes} className="bg-gradient-to-r from-emerald-500 to-teal-500">
              <Save className="size-4 mr-2" />
              Сохранить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
