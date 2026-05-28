import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Calendar } from '../../components/ui/calendar';
import { List } from 'lucide-react';
import { AlumniEvent } from '../types';
import { format, isSameDay} from 'date-fns';
import { ru } from 'date-fns/locale';
import { EventCard } from './EventCard';

interface EventsCalendarProps {
  events: AlumniEvent[];
  userRegistrations: string[];
  getRegistrationCount: (eventId: string) => number;
  onRegister: (eventId: string) => void;
  onUnregister: (eventId: string) => void;
  onViewDetails: (event: AlumniEvent) => void;
  onSwitchToList?: () => void;
}

export function EventsCalendar({ 
  events, 
  userRegistrations, 
  getRegistrationCount, 
  onRegister, 
  onUnregister, 
  onViewDetails,
  onSwitchToList 
}: EventsCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const datesWithEvents = useMemo(() => {
    return events.map(event => event.date);
  }, [events]);

  const eventsOnSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    return events.filter(event => isSameDay(event.date, selectedDate));
  }, [selectedDate, events]);

  const handleRegisterToggle = (event: AlumniEvent) => {
    if (userRegistrations.includes(event.id)) {
      onUnregister(event.id);
    } else {
      onRegister(event.id);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Календарь мероприятий</h3>
            {onSwitchToList && (
              <Button variant="ghost" size="sm" onClick={onSwitchToList}>
                <List className="size-4 mr-2" /> Список
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            className="rounded-md border"
            locale={ru}
            modifiers={{ hasEvent: datesWithEvents }}
            modifiersStyles={{
              hasEvent: {
                fontWeight: 'bold',
                backgroundColor: 'hsl(var(--primary))',
                color: 'hsl(var(--primary-foreground))',
              },
            }}
          />
          <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <div className="size-3 rounded-full bg-primary"></div>
            <span>Дни с мероприятиями</span>
          </div>
        </CardContent>
      </Card>

      {/* Events on selected date */}
      <div className="lg:col-span-2 space-y-4">
        <h3 className="font-semibold">
          {selectedDate 
            ? `Мероприятия на ${format(selectedDate, 'd MMMM yyyy', { locale: ru })}`
            : 'Выберите дату'}
        </h3>
        
        {eventsOnSelectedDate.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {eventsOnSelectedDate.map(event => (
              <EventCard
                key={event.id}
                event={event}
                isRegistered={userRegistrations.includes(event.id)}
                isFull={event.maxAttendees !== undefined && getRegistrationCount(event.id) >= event.maxAttendees}
                onViewDetails={() => onViewDetails(event)}
                onRegister={() => handleRegisterToggle(event)}
                showRegisterButton={true}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Нет мероприятий в эту дату
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}