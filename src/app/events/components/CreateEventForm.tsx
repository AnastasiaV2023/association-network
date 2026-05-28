import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Checkbox } from '../../components/ui/checkbox';
import { Plus, Trash2, Calendar as CalendarIcon, Clock, MapPin, Users } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { AlumniEvent } from '../types';

interface CreateEventFormProps {
  currentUser: { id: string; name: string; email: string };
  createdEvents: AlumniEvent[];
  onCreateEvent: (eventData: any) => void;
  onDeleteEvent: (eventId: string) => void;
}

export function CreateEventForm({ currentUser, createdEvents, onCreateEvent, onDeleteEvent }: CreateEventFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    endTime: '',
    location: '',
    type: '',
    maxAttendees: '',
    isVirtual: false,
    meetingLink: '',
    tags: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Валидация
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Укажите название мероприятия';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Добавьте описание мероприятия';
    }
    
    if (!formData.date) {
      newErrors.date = 'Укажите дату мероприятия';
    }
    
    if (!formData.time) {
      newErrors.time = 'Укажите время начала';
    }
    
    if (!formData.type) {
      newErrors.type = 'Выберите тип мероприятия';
    }
    
    if (!formData.isVirtual && !formData.location.trim()) {
      newErrors.location = 'Укажите место проведения';
    }
    
    if (formData.isVirtual && !formData.meetingLink.trim()) {
      newErrors.meetingLink = 'Укажите ссылку на мероприятие';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Пожалуйста, заполните все обязательные поля');
      return;
    }
    
    setErrors({});
    setIsSubmitting(true);

    try {
      const [hours, minutes] = formData.time.split(':').map(Number);
      const eventDate = new Date(formData.date);
      eventDate.setHours(hours, minutes, 0, 0);

      let endDate: Date | undefined;
      if (formData.endTime) {
        const [endHours, endMinutes] = formData.endTime.split(':').map(Number);
        endDate = new Date(formData.date);
        endDate.setHours(endHours, endMinutes, 0, 0);
      }

      const tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

      onCreateEvent({
        title: formData.title,
        description: formData.description,
        date: eventDate,
        endDate,
        time: formData.endTime ? `${formData.time} - ${formData.endTime}` : formData.time,
        location: formData.isVirtual ? 'Онлайн' : formData.location,
        type: formData.type,
        organizer: currentUser.name,
        organizerId: currentUser.id,
        maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : undefined,
        isVirtual: formData.isVirtual,
        meetingLink: formData.isVirtual ? formData.meetingLink : undefined,
        tags: tags.length > 0 ? tags : [formData.type],
        image: undefined,
      });

      setFormData({
        title: '', description: '', date: '', time: '', endTime: '', location: '',
        type: '', maxAttendees: '', isVirtual: false, meetingLink: '', tags: '',
      });
      
      toast.success('Мероприятие успешно создано!');
    } catch (error) {
      toast.error('Не удалось создать мероприятие');
    } finally {
      setIsSubmitting(false);
    }
  };

  const eventTypeLabels: Record<string, string> = {
    networking: 'Нетворкинг', workshop: 'Воркшоп', social: 'Социальное',
    career: 'Карьерное', reunion: 'Встреча выпускников',
  };

  return (
    <div className="space-y-8">
      {/* Create form */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="size-5" />
            Создать новое мероприятие
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Название *</Label>
                <Input 
                  value={formData.title} 
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    if (errors.title) setErrors({...errors, title: ''});
                  }}
                  className={errors.title ? 'border-red-500' : ''}
                  required 
                />
                {errors.title && <p className="text-red-500 text-xs">{errors.title}</p>}
              </div>
              <div className="space-y-2">
                <Label>Тип *</Label>
                <Select value={formData.type} onValueChange={(v) => {
                  setFormData({ ...formData, type: v as any });
                  if (errors.type) setErrors({...errors, type: ''});
                }}>
                  <SelectTrigger className={errors.type ? 'border-red-500' : ''}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="networking">Нетворкинг</SelectItem>
                    <SelectItem value="workshop">Воркшоп</SelectItem>
                    <SelectItem value="social">Социальное</SelectItem>
                    <SelectItem value="career">Карьера</SelectItem>
                    <SelectItem value="reunion">Встреча</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && <p className="text-red-500 text-xs">{errors.type}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Описание *</Label>
              <Textarea 
                rows={4} 
                value={formData.description} 
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  if (errors.description) setErrors({...errors, description: ''});
                }}
                className={errors.description ? 'border-red-500' : ''}
                required 
              />
              {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Дата *</Label>
                <Input 
                  type="date" 
                  value={formData.date} 
                  onChange={(e) => {
                    setFormData({ ...formData, date: e.target.value });
                    if (errors.date) setErrors({...errors, date: ''});
                  }}
                  className={errors.date ? 'border-red-500' : ''}
                  required 
                />
                {errors.date && <p className="text-red-500 text-xs">{errors.date}</p>}
              </div>
              <div className="space-y-2">
                <Label>Время начала *</Label>
                <Input 
                  type="time" 
                  value={formData.time} 
                  onChange={(e) => {
                    setFormData({ ...formData, time: e.target.value });
                    if (errors.time) setErrors({...errors, time: ''});
                  }}
                  className={errors.time ? 'border-red-500' : ''}
                  required 
                />
                {errors.time && <p className="text-red-500 text-xs">{errors.time}</p>}
              </div>
              <div className="space-y-2">
                <Label>Время окончания</Label>
                <Input 
                  type="time" 
                  value={formData.endTime} 
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })} 
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox 
                checked={formData.isVirtual} 
                onCheckedChange={(c) => setFormData({ ...formData, isVirtual: c as boolean })} 
              />
              <Label className="text-sm font-normal">Онлайн-мероприятие</Label>
            </div>

            {formData.isVirtual ? (
              <div className="space-y-2">
                <Label>Ссылка на мероприятие</Label>
                <Input 
                  value={formData.meetingLink} 
                  onChange={(e) => {
                    setFormData({ ...formData, meetingLink: e.target.value });
                    if (errors.meetingLink) setErrors({...errors, meetingLink: ''});
                  }}
                  className={errors.meetingLink ? 'border-red-500' : ''}
                  placeholder="https://..." 
                />
                {errors.meetingLink && <p className="text-red-500 text-xs">{errors.meetingLink}</p>}
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Место проведения *</Label>
                <Input 
                  value={formData.location} 
                  onChange={(e) => {
                    setFormData({ ...formData, location: e.target.value });
                    if (errors.location) setErrors({...errors, location: ''});
                  }}
                  className={errors.location ? 'border-red-500' : ''}
                  required 
                />
                {errors.location && <p className="text-red-500 text-xs">{errors.location}</p>}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Макс. участников</Label>
                <Input 
                  type="number" 
                  min="1" 
                  value={formData.maxAttendees} 
                  onChange={(e) => setFormData({ ...formData, maxAttendees: e.target.value })} 
                  placeholder="Без ограничений" 
                />
              </div>
              <div className="space-y-2">
                <Label>Теги (через запятую)</Label>
                <Input 
                  value={formData.tags} 
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })} 
                  placeholder="Встреча, IT" 
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <Plus className="size-4 mr-2" />
              {isSubmitting ? 'Создание...' : 'Создать мероприятие'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* User's events list */}
      {createdEvents.length > 0 && (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle>Мои мероприятия ({createdEvents.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {createdEvents.map((event) => (
              <div key={event.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{event.title}</h4>
                    <span className="px-2 py-0.5 text-xs bg-emerald-100 rounded-full">
                      {eventTypeLabels[event.type]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CalendarIcon className="size-3" />
                      {format(event.date, 'dd MMM yyyy', { locale: ru })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="size-3" />
                      {event.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3" />
                      {event.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {event.registeredCount} / {event.maxAttendees || '∞'}
                    </span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => onDeleteEvent(event.id)} 
                  className="text-red-500"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}