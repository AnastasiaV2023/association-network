import { useState } from 'react';
import { useAppSelector } from '../store/hooks';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Calendar, CalendarPlus, Loader2, Search, X, Filter } from 'lucide-react';
import { useEvents } from './hooks/useEvents';
import { EventsList } from './components/EventsList';
import { EventsCalendar } from './components/EventsCalendar';
import { CreateEventForm } from './components/CreateEventForm';
import { EventDetailsDialog } from './components/EventDetailsDialog';
import { AlumniEvent } from './types';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { MultiSelect } from '../components/ui/multi-select';
import { Button } from '../components/ui/button';

const eventTypeOptions = [
  { value: 'Нетворкинг', label: 'Нетворкинг' },
  { value: 'Воркшоп', label: 'Воркшоп' },
  { value: 'Социальное', label: 'Социальное' },
  { value: 'Карьера', label: 'Карьера' },
  { value: 'Встреча выпускников', label: 'Встреча выпускников' },
];

export function EventsPage() {
  const { currentUser } = useAppSelector((state) => state.auth);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedEvent, setSelectedEvent] = useState<AlumniEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  
  const {
    allEvents,
    userEvents,
    createdEvents,
    userRegistrations,
    loading,
    createEvent,
    deleteEvent,
    register,
    unregister,
    isRegistered,
    getRegistrationCount,
  } = useEvents({ userId: currentUser?.id });

  const handleViewDetails = (event: AlumniEvent) => setSelectedEvent(event);
  
  const handleRegister = (eventId: string) => {
    if (currentUser) {
      register(eventId, currentUser.name, currentUser.email);
    }
  };
  
  const handleUnregister = (eventId: string) => unregister(eventId);

  const clearFilters = () => {
    setSearchQuery('');
    setFilterTypes([]);
  };

  const hasActiveFilters = searchQuery || filterTypes.length > 0;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="size-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Календарь мероприятий</h2>
        <p className="text-muted-foreground">
          Присоединяйтесь к {allEvents.length} планируемым мероприятиям.
        </p>
      </div>

      {currentUser ? (
        <Tabs defaultValue="events" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 gap-2 bg-gray-100 p-1 rounded-2xl">
            <TabsTrigger value="events" className="rounded-xl data-[state=active]:bg-white">
              <Calendar className="size-4 mr-2" />
              Все мероприятия
            </TabsTrigger>
            <TabsTrigger value="create" className="rounded-xl data-[state=active]:bg-white">
              <CalendarPlus className="size-4 mr-2" />
              Создать мероприятие
            </TabsTrigger>
          </TabsList>

          <TabsContent value="events" className="space-y-4">
            {/* Search and Filters Card */}
            <Card className="rounded-2xl">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                    <Input
                      placeholder="Поиск по названию, описанию или тегам..."
                      className="pl-10 rounded-xl placeholder:text-emerald-700 placeholder:font-medium"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                        onClick={() => setSearchQuery('')}
                      >
                        <X className="size-3" />
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <MultiSelect
                      options={eventTypeOptions}
                      selected={filterTypes}
                      onChange={setFilterTypes}
                      placeholder="Тип мероприятия"
                      className="w-[200px]"
                    />
                    {hasActiveFilters && (
                      <Button variant="outline" onClick={clearFilters} className="rounded-xl">
                        <Filter className="size-4 mr-2" />
                        Сбросить фильтры
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {viewMode === 'list' ? (
              <EventsList
                allEvents={allEvents}
                userEvents={userEvents}
                userRegistrations={userRegistrations}
                getRegistrationCount={getRegistrationCount}
                onRegister={handleRegister}
                onUnregister={handleUnregister}
                onViewDetails={handleViewDetails}
                onSwitchToCalendar={() => setViewMode('calendar')}
                searchQuery={searchQuery}
                filterTypes={filterTypes}
              />
            ) : (
              <EventsCalendar
                events={allEvents}
                userRegistrations={userRegistrations}
                getRegistrationCount={getRegistrationCount}
                onRegister={handleRegister}
                onUnregister={handleUnregister}
                onViewDetails={handleViewDetails}
                onSwitchToList={() => setViewMode('list')}
              />
            )}
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <CreateEventForm
              currentUser={currentUser}
              createdEvents={createdEvents}
              onCreateEvent={createEvent}
              onDeleteEvent={deleteEvent}
            />
          </TabsContent>
        </Tabs>
      ) : (
        <EventsList
          allEvents={allEvents}
          userEvents={[]}
          userRegistrations={[]}
          getRegistrationCount={getRegistrationCount}
          onRegister={() => {}}
          onUnregister={() => {}}
          onViewDetails={handleViewDetails}
        />
      )}

      <EventDetailsDialog
        event={selectedEvent}
        isRegistered={selectedEvent ? isRegistered(selectedEvent.id) : false}
        isFull={selectedEvent ? selectedEvent.maxAttendees !== undefined && getRegistrationCount(selectedEvent.id) >= selectedEvent.maxAttendees : false}
        registrationCount={selectedEvent ? getRegistrationCount(selectedEvent.id) : 0}
        onClose={() => setSelectedEvent(null)}
        onRegister={() => selectedEvent && handleRegister(selectedEvent.id)}
      />
    </div>
  );
}