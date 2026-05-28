import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Calendar as CalendarIcon } from 'lucide-react';
import { EventCard } from './EventCard';
import { AlumniEvent } from '../types';

interface EventsListProps {
  allEvents: AlumniEvent[];
  userEvents: AlumniEvent[];
  userRegistrations: string[];
  getRegistrationCount: (eventId: string) => number;
  onRegister: (eventId: string) => void;
  onUnregister: (eventId: string) => void;
  onViewDetails: (event: AlumniEvent) => void;
  onSwitchToCalendar?: () => void;
  searchQuery?: string;
  filterTypes?: string[];
}

export function EventsList({ 
  allEvents, 
  userEvents, 
  userRegistrations, 
  getRegistrationCount, 
  onRegister, 
  onUnregister, 
  onViewDetails,
  onSwitchToCalendar,
  searchQuery = '',
  filterTypes = []
}: EventsListProps) {
  const [activeTab, setActiveTab] = useState('all');

  // Фильтрация событий по типам
  const getFilteredEvents = (events: AlumniEvent[]) => {
    if (filterTypes.length === 0) return events;
    return events.filter(e => filterTypes.includes(e.type));
  };

  // Поиск
  const getSearchedEvents = (events: AlumniEvent[]) => {
    if (!searchQuery) return events;
    const query = searchQuery.toLowerCase();
    return events.filter(e => 
      e.title.toLowerCase().includes(query) ||
      e.description.toLowerCase().includes(query) ||
      e.tags.some(tag => tag.toLowerCase().includes(query))
    );
  };

  const allFiltered = getSearchedEvents(getFilteredEvents(allEvents));
  const upcomingFiltered = getSearchedEvents(getFilteredEvents(
    allEvents.filter(e => new Date(e.date) > new Date())
  ));
  const myFiltered = getSearchedEvents(getFilteredEvents(userEvents));

  const handleRegisterToggle = (event: AlumniEvent) => {
    if (userRegistrations.includes(event.id)) {
      onUnregister(event.id);
    } else {
      onRegister(event.id);
    }
  };

  const renderEventList = (events: AlumniEvent[]) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map(event => (
        <EventCard
          key={event.id}
          event={event}
          isRegistered={userRegistrations.includes(event.id)}
          isFull={event.maxAttendees !== undefined && getRegistrationCount(event.id) >= event.maxAttendees}
          onViewDetails={() => onViewDetails(event)}
          onRegister={() => handleRegisterToggle(event)}
        />
      ))}
      {events.length === 0 && (
        <div className="col-span-full text-center py-12 text-muted-foreground">
          Мероприятия не найдены
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Tabs and Calendar button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">Все ({allFiltered.length})</TabsTrigger>
            <TabsTrigger value="upcoming">Предстоящие ({upcomingFiltered.length})</TabsTrigger>
            <TabsTrigger value="my">Мои ({myFiltered.length})</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {onSwitchToCalendar && (
            <Button variant="outline" size="sm" onClick={onSwitchToCalendar}>
              <CalendarIcon className="size-4 mr-2" />
              Календарь
            </Button>
          )}
        </div>
      </div>

      {/* Events grid */}
      {activeTab === 'all' && renderEventList(allFiltered)}
      {activeTab === 'upcoming' && renderEventList(upcomingFiltered)}
      {activeTab === 'my' && renderEventList(myFiltered)}
    </div>
  );
}