import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { 
  UserPlus, 
  Plus,
  X,
  GraduationCap,
  Briefcase,
  Award,
  Clock,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import type { Mentor } from './types';
import { mentorService } from './services';


interface MentorRegistrationFormProps {
  onMentorRegistered?: (mentor: Mentor) => void;
  onCancel?: () => void;
  existingApplication?: Mentor | null;
  onApplicationUpdated?: () => void;
}

export function MentorRegistrationForm({ 
  onMentorRegistered, 
  onCancel, 
  existingApplication,
  onApplicationUpdated 
}: MentorRegistrationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Инициализация формы данными из существующей заявки
  const [formData, setFormData] = useState({
    mentorTitle: '',
    mentorCompany: '',
    expertise: [''],
    availability: '',
    bio: ''
  });

  // Обновляем форму при изменении existingApplication
  useEffect(() => {
    if (existingApplication) {
      setFormData({
        mentorTitle: existingApplication.mentorTitle || '',
        mentorCompany: existingApplication.mentorCompany || '',
        expertise: existingApplication.expertise?.length ? [...existingApplication.expertise] : [''],
        availability: existingApplication.availability || '',
        bio: existingApplication.bio || ''
      });
    }
  }, [existingApplication]);

  const handleAddExpertise = () => {
    setFormData(prev => ({
      ...prev,
      expertise: [...prev.expertise, '']
    }));
  };

  const handleRemoveExpertise = (index: number) => {
    if (formData.expertise.length === 1) return;
    setFormData(prev => ({
      ...prev,
      expertise: prev.expertise.filter((_, i) => i !== index)
    }));
  };

  const handleExpertiseChange = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      expertise: prev.expertise.map((exp, i) => i === index ? value : exp)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Валидация
    const newErrors: Record<string, string> = {};
    
    if (!formData.mentorTitle.trim()) {
      newErrors.mentorTitle = 'Укажите должность';
    }
    
    if (!formData.mentorCompany.trim()) {
      newErrors.mentorCompany = 'Укажите компанию';
    }
    
    const validExpertise = formData.expertise.filter(exp => exp.trim() !== '');
    if (validExpertise.length === 0) {
      newErrors.expertise = 'Добавьте хотя бы одну область экспертизы';
    }
    
    if (!formData.bio.trim()) {
      newErrors.bio = 'Расскажите о себе';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Пожалуйста, заполните все обязательные поля');
      return;
    }
    
    setErrors({});

    setIsSubmitting(true);

    try {
      // Если редактируем существующую заявку (pending, rejected или approved)
      if (existingApplication) {
        // Редактируем существующую заявку
        const result = mentorService.updateApplication(existingApplication.mentorId, {
          mentorTitle: formData.mentorTitle,
          mentorCompany: formData.mentorCompany,
          expertise: validExpertise,
          availability: formData.availability || 'Гибкий график',
          bio: formData.bio
        });

        if (result.success) {
          const isApproved = existingApplication.status === 'approved';
          toast.success(isApproved ? 'Анкета обновлена!' : 'Заявка успешно обновлена!');
          
          // Вызываем колбэк обновления
          onApplicationUpdated?.();
          
          // Закрываем форму через небольшую задержку
          setTimeout(() => {
            onCancel?.();
          }, 500);
        } else {
          toast.error(result.error || 'Не удалось обновить заявку');
          setIsSubmitting(false);
          return;
        }
      } else {
        // Создаем новую заявку
        const result = mentorService.registerMentor({
          mentorTitle: formData.mentorTitle,
          mentorCompany: formData.mentorCompany,
          expertise: validExpertise,
          availability: formData.availability || 'Гибкий график',
          bio: formData.bio
        });

        if (result.success && result.mentor) {
          toast.success('Заявка отправлена! Ожидайте рассмотрения администратором.');
          // Сначала вызываем колбэк, потом закрываем форму
          onMentorRegistered?.(result.mentor);
          // Закрываем форму с небольшой задержкой
          setTimeout(() => {
            onCancel?.();
          }, 500);
        } else {
          toast.error(result.error || 'Не удалось подать заявку');
        }
      }
    } catch (error) {
      toast.error('Произошла ошибка при отправке заявки');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteApplication = () => {
    if (!existingApplication) return;
    
    const result = mentorService.deleteApplication(existingApplication.id);
    
    if (result.success) {
      toast.success('Заявка удалена');
      setShowDeleteDialog(false);
      onApplicationUpdated?.();
      onCancel?.();
    } else {
      toast.error(result.error || 'Не удалось удалить заявку');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Info */}
      <Card className="rounded-2xl border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-full bg-emerald-500 flex items-center justify-center">
                <GraduationCap className="size-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  {existingApplication ? 'Редактирование заявки' : 'Заявка на статус ментора'}
                </h3>
                <p className="text-sm text-gray-600">
                  {existingApplication 
                    ? 'Измените данные вашей заявки' 
                    : 'Заполните форму, чтобы подать заявку. После проверки администратором вы получите статус ментора.'}
                </p>
              </div>
            </div>
            {existingApplication && existingApplication.status !== 'approved' && (
              <Button 
                type="button"
                variant="outline" 
                onClick={() => setShowDeleteDialog(true)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="size-4 mr-2" />
                Удалить заявку
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Briefcase className="size-5" />
            Основная информация
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="mentorTitle">Должность *</Label>
              <Input
                id="mentorTitle"
                placeholder="Например: Senior Product Manager"
                value={formData.mentorTitle}
                onChange={(e) => {
                  setFormData({...formData, mentorTitle: e.target.value});
                  if (errors.mentorTitle) setErrors({...errors, mentorTitle: ''});
                }}
                className={`mt-1 ${errors.mentorTitle ? 'border-red-500' : ''}`}
                required
              />
              {errors.mentorTitle && <p className="text-red-500 text-xs mt-1">{errors.mentorTitle}</p>}
            </div>
            
            <div>
              <Label htmlFor="mentorCompany">Компания *</Label>
              <Input
                id="mentorCompany"
                placeholder="Название компании"
                value={formData.mentorCompany}
                onChange={(e) => {
                  setFormData({...formData, mentorCompany: e.target.value});
                  if (errors.mentorCompany) setErrors({...errors, mentorCompany: ''});
                }}
                className={`mt-1 ${errors.mentorCompany ? 'border-red-500' : ''}`}
                required
              />
              {errors.mentorCompany && <p className="text-red-500 text-xs mt-1">{errors.mentorCompany}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expertise */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="size-5" />
            Области экспертизы *
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.expertise.map((expertise, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                placeholder={`Область экспертизы ${index + 1}`}
                value={expertise}
                onChange={(e) => {
                  handleExpertiseChange(index, e.target.value);
                  if (errors.expertise) setErrors({...errors, expertise: ''});
                }}
                className={`flex-1 ${errors.expertise ? 'border-red-500' : ''}`}
              />
              {formData.expertise.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleRemoveExpertise(index)}
                  className="size-9 p-0"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
          ))}
          
          <Button
            type="button"
            variant="outline"
            onClick={handleAddExpertise}
            className="w-full"
          >
            <Plus className="size-4 mr-2" />
            Добавить область экспертизы
          </Button>
        </CardContent>
      </Card>
      {errors.expertise && <p className="text-red-500 text-xs mt-1">{errors.expertise}</p>}

      {/* Bio */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="size-5" />
            О себе *
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Расскажите о вашем профессиональном опыте, достижениях, и чем вы можете быть полезны начинающим специалистам..."
            className={`min-h-[150px] ${errors.bio ? 'border-red-500' : ''}`}
            value={formData.bio}
            onChange={(e) => {
              setFormData({...formData, bio: e.target.value});
              if (errors.bio) setErrors({...errors, bio: ''});
            }}
            required
          />
          {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio}</p>}
          <p className="text-xs text-gray-400 mt-2">
            Расскажите о своем опыте, ключевых проектах и что вы можете дать своим ученикам
          </p>
        </CardContent>
      </Card>

      {/* Availability */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="size-5" />
            Доступность
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-3">
            Добавьте временные слоты, когда вы готовы проводить встречи с учениками
          </p>
          
          {/* Список добавленных слотов */}
          {formData.availability && formData.availability.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {formData.availability.split(', ').filter(t => t.trim()).map((slot, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg"
                >
                  <Clock className="size-4 text-emerald-600" />
                  <span className="text-sm font-medium">{slot}</span>
                  <button
                    type="button"
                    onClick={() => {
                      const slots = formData.availability.split(', ').filter(t => t.trim());
                      slots.splice(index, 1);
                      setFormData({...formData, availability: slots.join(', ')});
                    }}
                    className="ml-1 text-gray-400 hover:text-red-500"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Форма добавления нового слота */}
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Label htmlFor="newTimeSlot">Название слота</Label>
              <Input
                id="newTimeSlot"
                placeholder="Например: Понедельник 18:00-20:00"
                className="mt-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const input = e.currentTarget;
                    const value = input.value.trim();
                    if (value) {
                      const currentSlots = formData.availability ? formData.availability.split(', ').filter(t => t.trim()) : [];
                      if (!currentSlots.includes(value)) {
                        currentSlots.push(value);
                        setFormData({...formData, availability: currentSlots.join(', ')});
                      }
                      input.value = '';
                    }
                  }
                }}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const input = document.getElementById('newTimeSlot') as HTMLInputElement;
                const value = input?.value.trim();
                if (value) {
                  const currentSlots = formData.availability ? formData.availability.split(', ').filter(t => t.trim()) : [];
                  if (!currentSlots.includes(value)) {
                    currentSlots.push(value);
                    setFormData({...formData, availability: currentSlots.join(', ')});
                  }
                  if (input) input.value = '';
                }
              }}
              className="mb-[2px]"
            >
              <Plus className="size-4 mr-2" />
              Добавить
            </Button>
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Нажмите Enter или кнопку "Добавить" для создания слота
          </p>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 rounded-xl">
          Отмена
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500">
          {existingApplication ? (
            <>
              <Save className="size-4 mr-2" />
              {isSubmitting ? 'Сохранение...' : 'Сохранить изменения'}
            </>
          ) : (
            <>
              <UserPlus className="size-4 mr-2" />
              {isSubmitting ? 'Отправка...' : 'Подать заявку'}
            </>
          )}
        </Button>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Удаление заявки</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить свою заявку на статус ментора?
            </p>
            <p className="text-sm text-gray-500 mt-2">Это действие нельзя отменить.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Отмена
            </Button>
            <Button onClick={handleDeleteApplication} variant="destructive">
              <Trash2 className="size-4 mr-2" />
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}