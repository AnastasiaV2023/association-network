import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Calendar, MapPin, Users, Search, Trash2, FilterX } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AlumniEvent } from '../../events';
import { getEventTypeLabel } from '../../config/helpers';
import { DeleteEventDialog, ViewEventsDialog } from '../dialogs/AdminDialogs';
import { userEventsService } from '../../events/services/userEventsService';
import { toast } from 'sonner';

interface EventsSectionProps {
  events: AlumniEvent[];
  onRefresh: () => void;
}

export function EventsSection({ events, onRefresh }: EventsSectionProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<AlumniEvent | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const filteredEvents = events.filter(e => {
    const matchesSearch = !search || e.title.toLowerCase().includes(search.toLowerCase()) || e.location.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || e.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      const result = userEventsService.deleteEvent(selectedEvent.id);
      if (result.success) {
        toast.success(`Мероприятие "${selectedEvent.title}" удалено`);
        setDeleteDialogOpen(false);
        onRefresh();
      } else {
        toast.error(result.error || 'Не удалось удалить мероприятие');
      }
    }
  };

  return (
    <>
      {/* Список мероприятий */}
      <Card className="rounded-3xl">
        <CardHeader><CardTitle className="text-2xl">Управление мероприятиями</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" /><Input placeholder="Поиск мероприятий..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" /></div>
            <Select value={typeFilter} onValueChange={setTypeFilter}><SelectTrigger className="w-48"><SelectValue placeholder="Тип" /></SelectTrigger><SelectContent>
              <SelectItem value="all">Все типы</SelectItem><SelectItem value="networking">Нетворкинг</SelectItem><SelectItem value="workshop">Воркшоп</SelectItem>
              <SelectItem value="social">Социальное</SelectItem><SelectItem value="career">Карьера</SelectItem><SelectItem value="reunion">Встреча</SelectItem>
            </SelectContent></Select>
            <Button variant="outline" onClick={() => { setSearch(''); setTypeFilter('all'); }}><FilterX className="size-4 mr-2" />Сбросить</Button>
          </div>

          <div className="space-y-3">
            {filteredEvents.map(event => (
              <div key={event.id} className="p-4 bg-gray-50 rounded-xl border hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedEvent(event); setViewDialogOpen(true); }}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <h4 className="font-bold">{event.title}</h4>
                      <Badge className="bg-emerald-100 text-emerald-700">{getEventTypeLabel(event.type)}</Badge>
                      {event.isVirtual ? <Badge className="bg-gray-100 text-gray-700">Виртуальное</Badge> : <Badge className="bg-emerald-50 text-emerald-700">Очное</Badge>}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
                      <Calendar className="size-4" />{format(new Date(event.date), 'dd MMMM yyyy', { locale: ru })} в {event.time}
                      <MapPin className="size-4" />{event.location}
                    </div>
                    <p className="text-gray-700 line-clamp-2">{event.description}</p>
                    {event.maxAttendees && <p className="text-xs text-gray-400 mt-1"><Users className="size-3 inline mr-1" />{event.registeredCount || 0}/{event.maxAttendees}</p>}
                  </div>
                  <div className="flex gap-1 ml-4">
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedEvent(event); setDeleteDialogOpen(true); }} className="text-red-500"><Trash2 className="size-4" /></Button>
                  </div>
                </div>
              </div>
            ))}
            {filteredEvents.length === 0 && <div className="text-center py-8 text-gray-500">Мероприятия не найдены</div>}
          </div>
        </CardContent>
      </Card>

      {/* Диалог */}
      <DeleteEventDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        event={selectedEvent}
        onConfirm={handleDeleteEvent}
      />
      <ViewEventsDialog
        open={viewDialogOpen}
        onOpenChange={setViewDialogOpen}
        event={selectedEvent}
      />
    </>
  );
}