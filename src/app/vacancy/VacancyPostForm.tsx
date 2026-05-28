import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  Briefcase, 
  Plus,
  X,
  Save,
  Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { VacancyWithStatus } from './types';
import { authService } from '../profile/services/auth';

interface VacancyPostFormProps {
  onVacancyPosted?: (vacancy: VacancyWithStatus) => void;
  onCancel?: () => void;
  existingVacancy?: VacancyWithStatus;
  existingApplication?: VacancyWithStatus;
  onVacancyUpdated?: () => void;
}

export function VacancyPostForm({ 
  onVacancyPosted, 
  onCancel, 
  existingVacancy,
  existingApplication,
  onVacancyUpdated 
}: VacancyPostFormProps) {
  // Используем authService напрямую для надёжности
  const currentUser = authService.getCurrentUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Поддержка обоих пропов для совместимости
  const vacancy = existingVacancy || existingApplication;
  
  const [formData, setFormData] = useState({
    title: vacancy?.title || '',
    company: vacancy?.company || '',
    location: vacancy?.location || '',
    type: vacancy?.type || 'Полная занятость',
    salary: vacancy?.salary || '',
    description: vacancy?.description || '',
    requirements: vacancy?.requirements?.length ? [...vacancy.requirements] : [''],
    contactEmail: vacancy?.contactEmail || '',
    contactPhone: vacancy?.contactPhone || '',
    applicationDeadline: vacancy?.applicationDeadline ? new Date(vacancy.applicationDeadline).toISOString().split('T')[0] : ''
  });

  const handleAddRequirement = () => {
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, '']
    }));
  };

  const handleRemoveRequirement = (index: number) => {
    if (formData.requirements.length === 1) return;
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }));
  };

  const handleRequirementChange = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.map((req, i) => i === index ? value : req)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Валидация
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Укажите название вакансии';
    }
    
    if (!formData.company.trim()) {
      newErrors.company = 'Укажите название компании';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Добавьте описание вакансии';
    }
    
    const validRequirements = formData.requirements.filter(req => req.trim() !== '');
    if (validRequirements.length === 0) {
      newErrors.requirements = 'Добавьте хотя бы одно требование';
    }
    
    if (!formData.contactEmail.trim()) {
      newErrors.contactEmail = 'Укажите email для связи';
    } else if (!isValidEmail(formData.contactEmail)) {
      newErrors.contactEmail = 'Введите корректный email';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Пожалуйста, заполните все обязательные поля');
      return;
    }
    
    setErrors({});

    setIsSubmitting(true);

    try {
      if (vacancy && vacancy.id) {
        // Обновляем существующую вакансию в localStorage
        const storageKey = 'alumni_user_vacancies';
        const stored = localStorage.getItem(storageKey);
        if (stored) {
          const vacancies = JSON.parse(stored);
          const index = vacancies.findIndex((v: VacancyWithStatus) => v.id === vacancy.id);
          if (index !== -1) {
            // Обновляем данные
            vacancies[index] = {
              ...vacancies[index],
              title: formData.title,
              company: formData.company,
              location: formData.location,
              type: formData.type,
              salary: formData.salary || 'По договоренности',
              description: formData.description,
              requirements: validRequirements,
              contactEmail: formData.contactEmail,
              contactPhone: formData.contactPhone || undefined,
              applicationDeadline: formData.applicationDeadline ? new Date(formData.applicationDeadline) : undefined,
              userId: currentUser?.id
            };
            localStorage.setItem(storageKey, JSON.stringify(vacancies));
            toast.success('Заявка успешно обновлена!');
            onVacancyUpdated?.();
            onCancel?.();
          } else {
            // Вакансия не найдена в хранилище - возвращаем ошибку, чтобы создалась новая
            throw new Error('Вакансия не найдена');
          }
        } else {
          // Нет данных в хранилище - возвращаем ошибку, чтобы создалась новая
          throw new Error('Нет данных');
        }
      } else {
        // Создаем новую вакансию - не сохраняем, только вызываем callback
        const newVacancy: VacancyWithStatus = {
          id: `vacancy_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          title: formData.title,
          company: formData.company,
          location: formData.location,
          type: formData.type,
          salary: formData.salary || 'По договоренности',
          description: formData.description,
          requirements: validRequirements,
          postedBy: currentUser?.name || currentUser?.id || 'anonymous',
          userId: currentUser?.id,
          postedDate: new Date(),
          applicants: 0,
          contactEmail: formData.contactEmail,
          contactPhone: formData.contactPhone || undefined,
          applicationDeadline: formData.applicationDeadline ? new Date(formData.applicationDeadline) : undefined,
          status: 'pending',
          submittedAt: new Date()
        };

// Не сохраняем здесь - это сделает JobsPage через onVacancyPosted callback
        toast.success('Заявка отправлена на модерацию!');
        onVacancyPosted?.(newVacancy);
      }
    } catch (error) {
      toast.error('Произошла ошибка при отправке');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleDeleteVacancy = () => {
    if (!vacancy) return;
    
    toast.success('Вакансия удалена');
    setShowDeleteDialog(false);
    onCancel?.();
    onVacancyUpdated?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Info */}
      <Card className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-full bg-emerald-500 flex items-center justify-center">
                <Briefcase className="size-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">
                  {vacancy ? 'Редактирование вакансии' : 'Размещение новой вакансии'}
                </h3>
                <p className="text-sm text-gray-600">
                  {vacancy 
                    ? 'Измените данные вашей вакансии' 
                    : 'Заполните форму, чтобы разместить вакансию. После проверки администратором она появится на сайте.'}
                </p>
              </div>
            </div>
            {vacancy && vacancy.status === 'pending' && (
              <Button 
                type="button"
                variant="outline" 
                onClick={() => setShowDeleteDialog(true)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="size-4 mr-2" />
                Удалить вакансию
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card className="rounded-2xl">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
          <CardTitle className="text-lg flex items-center gap-2">
            <Briefcase className="size-5" />
            Основная информация
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="title">Название вакансии *</Label>
              <Input
                id="title"
                placeholder="Например: Senior Frontend Developer"
                value={formData.title}
                onChange={(e) => {
                  setFormData({...formData, title: e.target.value});
                  if (errors.title) setErrors({...errors, title: ''});
                }}
                className={`mt-1 rounded-xl ${errors.title ? 'border-red-500' : ''}`}
                required
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>
            
            <div>
              <Label htmlFor="company">Название компании *</Label>
              <Input
                id="company"
                placeholder="Название вашей компании"
                value={formData.company}
                onChange={(e) => {
                  setFormData({...formData, company: e.target.value});
                  if (errors.company) setErrors({...errors, company: ''});
                }}
                className={`mt-1 rounded-xl ${errors.company ? 'border-red-500' : ''}`}
                required
              />
              {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="location">Местоположение</Label>
              <Input
                id="location"
                placeholder="Например: Москва / Удаленно"
                value={formData.location}
                onChange={(e) => setFormData({...formData, location: e.target.value})}
                className="rounded-xl"
              />
            </div>
            
            <div>
              <Label htmlFor="type">Тип занятости</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value})}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Полная занятость">Полная занятость</SelectItem>
                  <SelectItem value="Частичная занятость">Частичная занятость</SelectItem>
                  <SelectItem value="Проектная работа">Проектная работа</SelectItem>
                  <SelectItem value="Стажировка">Стажировка</SelectItem>
                  <SelectItem value="Удаленная работа">Удаленная работа</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="salary">Зарплата</Label>
              <Input
                id="salary"
                placeholder="Например: 150 000 - 200 000 ₽"
                value={formData.salary}
                onChange={(e) => setFormData({...formData, salary: e.target.value})}
                className="rounded-xl"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card className="rounded-2xl">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
          <CardTitle className="text-lg">Описание вакансии *</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Textarea
            placeholder="Опишите должность, обязанности, и что вы предлагаете кандидату..."
            className={`min-h-[120px] rounded-xl ${errors.description ? 'border-red-500' : ''}`}
            value={formData.description}
            onChange={(e) => {
              setFormData({...formData, description: e.target.value});
              if (errors.description) setErrors({...errors, description: ''});
            }}
            required
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
        </CardContent>
      </Card>

      {/* Requirements */}
      <Card className="rounded-2xl">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
          <CardTitle className="text-lg">Требования *</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          {formData.requirements.map((requirement, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                placeholder={`Требование ${index + 1}`}
                value={requirement}
                onChange={(e) => {
                  handleRequirementChange(index, e.target.value);
                  if (errors.requirements) setErrors({...errors, requirements: ''});
                }}
                className={`flex-1 rounded-xl ${errors.requirements ? 'border-red-500' : ''}`}
              />
              {formData.requirements.length > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleRemoveRequirement(index)}
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
          ))}
          
          <Button
            type="button"
            variant="outline"
            onClick={handleAddRequirement}
            className="w-full"
          >
            <Plus className="size-4 mr-2" />
            Добавить требование
          </Button>
        </CardContent>
      </Card>
      {errors.requirements && <p className="text-red-500 text-xs mt-1">{errors.requirements}</p>}

      {/* Contact Information */}
      <Card className="rounded-2xl">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
          <CardTitle className="text-lg">Контактная информация</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactEmail">Email для связи *</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="hr@company.com"
                value={formData.contactEmail}
                onChange={(e) => {
                  setFormData({...formData, contactEmail: e.target.value});
                  if (errors.contactEmail) setErrors({...errors, contactEmail: ''});
                }}
                className={`rounded-xl ${errors.contactEmail ? 'border-red-500' : ''}`}
                required
              />
              {errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail}</p>}
            </div>
            
            <div>
              <Label htmlFor="contactPhone">Телефон для связи</Label>
              <Input
                id="contactPhone"
                placeholder="+7 (999) 123-45-67"
                value={formData.contactPhone}
                onChange={(e) => setFormData({...formData, contactPhone: e.target.value})}
                className="rounded-xl"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="applicationDeadline">Крайний срок подачи заявок</Label>
            <Input
              id="applicationDeadline"
              type="date"
              value={formData.applicationDeadline}
              onChange={(e) => setFormData({...formData, applicationDeadline: e.target.value})}
              className="rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1 rounded-xl">
          Отмена
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl">
          {vacancy ? (
            <>
              <Save className="size-4 mr-2" />
              {isSubmitting ? 'Сохранение...' : 'Сохранить изменения'}
            </>
          ) : (
            <>
              <Briefcase className="size-4 mr-2" />
              {isSubmitting ? 'Отправка...' : 'Разместить вакансию'}
            </>
          )}
        </Button>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Удаление вакансии</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить вакансию <strong>{vacancy?.title}</strong>?
            </p>
            <p className="text-sm text-gray-500 mt-2">Это действие нельзя отменить.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Отмена
            </Button>
            <Button onClick={handleDeleteVacancy} variant="destructive">
              <Trash2 className="size-4 mr-2" />
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </form>
  );
}