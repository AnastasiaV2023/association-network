import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Calendar, Clock, MapPin, Users, Video, ExternalLink, Tag, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AlumniEvent } from '../types';

interface EventDetailsDialogProps {
  event: AlumniEvent | null;
  isRegistered: boolean;
  isFull: boolean;
  registrationCount: number;
  onClose: () => void;
  onRegister: () => void;
}

const eventTypeLabels: Record<string, string> = {
  networking: 'Нетворкинг', workshop: 'Воркшоп', social: 'Социальное',
  career: 'Карьера', reunion: 'Встреча',
};

export function EventDetailsDialog({ 
  event, 
  isRegistered, 
  isFull, 
  registrationCount, 
  onClose, 
  onRegister 
}: EventDetailsDialogProps) {
  if (!event) return null;

  return (
    <Dialog open={!!event} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{event.title}</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          {event.image && (
            <img src={event.image} alt={event.title} className="w-full h-64 object-cover rounded-lg" />
          )}

          <div className="flex flex-wrap gap-2">
            <Badge>{eventTypeLabels[event.type] || event.type}</Badge>
            {event.isVirtual && (
              <Badge variant="outline"><Video className="size-3 mr-1" />Онлайн</Badge>
            )}
            {isRegistered && (
              <Badge className="bg-green-500">
                <CheckCircle2 className="size-3 mr-1" />Вы зарегистрированы
              </Badge>
            )}
          </div>

          <div>
            <h3 className="font-semibold mb-2">Описание</h3>
            <p className="text-sm text-muted-foreground">{event.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-sm mb-2">Дата и время</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4" />
                  {format(event.date, 'EEEE, d MMMM yyyy', { locale: ru })}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4" />
                  {event.time}
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Место проведения</h4>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4 mt-0.5" />
                {event.location}
              </div>
              {event.isVirtual && event.meetingLink && (
                <Button variant="link" className="p-0 h-auto mt-2" asChild>
                  <a href={event.meetingLink} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3 mr-1" />
                    Присоединиться
                  </a>
                </Button>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-2">Детали</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Users className="size-4" />
                {registrationCount} зарегистрировано
                {event.maxAttendees !== undefined && ` из ${event.maxAttendees} мест`}
              </div>
              <div>Организатор: {event.organizer}</div>
            </div>
          </div>

          {event.tags.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Tag className="size-4" />Теги
              </h4>
              <div className="flex flex-wrap gap-1">
                {event.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>
            </div>
          )}

          <Button 
            className="w-full" 
            onClick={onRegister} 
            disabled={isFull && !isRegistered}
            variant={isRegistered ? 'secondary' : 'default'}
          >
            {isRegistered ? 'Отменить регистрацию' : isFull ? 'Мест нет' : 'Зарегистрироваться'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}