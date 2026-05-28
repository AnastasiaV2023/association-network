import { Card, CardContent, CardHeader } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Calendar, Clock, MapPin, Users, Video, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AlumniEvent } from '../types';

interface EventCardProps {
  event: AlumniEvent;
  isRegistered: boolean;
  isFull: boolean;
  onViewDetails: () => void;
  onRegister: () => void;
  showRegisterButton?: boolean;
}

const eventTypeLabels: Record<string, string> = {
  networking: 'Нетворкинг',
  workshop: 'Воркшоп',
  social: 'Социальное',
  career: 'Карьера',
  reunion: 'Встреча выпускников',
};

export function EventCard({ 
  event, 
  isRegistered, 
  isFull, 
  onViewDetails, 
  onRegister,
  showRegisterButton = true 
}: EventCardProps) {
  return (
    <Card className="hover:shadow-lg transition-all cursor-pointer" onClick={onViewDetails}>
      <CardHeader>
        {event.image && (
          <img src={event.image} alt={event.title} className="w-full h-40 object-cover rounded-lg mb-4" />
        )}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="default">{eventTypeLabels[event.type] || event.type}</Badge>
              {event.isVirtual && (
                <Badge variant="outline" className="gap-1">
                  <Video className="size-3" /> Онлайн
                </Badge>
              )}
              {isRegistered && (
                <Badge variant="default" className="gap-1 bg-green-500">
                  <CheckCircle2 className="size-3" /> Вы зарегистрированы
                </Badge>
              )}
            </div>
            <h3 className="font-semibold text-lg mb-1">{event.title}</h3>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="size-4" />
            <span>{format(event.date, 'EEEE, d MMMM yyyy', { locale: ru })}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="size-4" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="size-4" />
            <span>
              {event.registeredCount} зарегистрировано
              {event.maxAttendees !== undefined && ` / ${event.maxAttendees} мест`}
            </span>
          </div>
        </div>

        {showRegisterButton && (
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={(e) => { e.stopPropagation(); onViewDetails(); }}>
              Подробнее
            </Button>
            <Button 
              className="flex-1"
              onClick={(e) => { e.stopPropagation(); onRegister(); }}
              disabled={isFull && !isRegistered}
              variant={isRegistered ? 'secondary' : 'default'}
            >
              {isRegistered ? 'Отменить' : isFull ? 'Мест нет' : 'Зарегистрироваться'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}