import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { DialogFooter } from '../components/ui/dialog';
import { PlusCircle, X, Save } from 'lucide-react';
import { toast } from 'sonner';
import { vacancyService, CreateVacancyDto } from './services/vacancyService';

interface VacancyCreateFormProps {
  employerId: string;
  employerName: string;
  postedBy: string;
  existingVacancy?: any;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function VacancyCreateForm({
  employerId,
  employerName,
  postedBy,
  existingVacancy,
  onSuccess,
  onCancel
}: VacancyCreateFormProps) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    title: existingVacancy?.title || '',
    company: existingVacancy?.company || employerName,
    location: existingVacancy?.location || '',
    type: existingVacancy?.type || 'Полная занятость',
    salary: existingVacancy?.salary || '',
    description: existingVacancy?.description || '',
    requirements: existingVacancy?.requirements || [],
    contactEmail: existingVacancy?.contactEmail || '',
    contactPhone: existingVacancy?.contactPhone || '',
    applicationDeadline: existingVacancy?.applicationDeadline ? new Date(existingVacancy.applicationDeadline) : undefined
  });
  const [newRequirement, setNewRequirement] = useState('');

  const handleSubmit = async () => {
    // Валидация
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Укажите название вакансии';
    }
    
    if (!formData.company.trim()) {
      newErrors.company = 'Укажите компанию';
    }
    
    if (!formData.location.trim()) {
      newErrors.location = 'Укажите локацию';
    }
    
    if (!formData.salary.trim()) {
      newErrors.salary = 'Укажите зарплату';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Добавьте описание вакансии';
    }
    
    if (formData.requirements.length === 0) {
      newErrors.requirements = 'Добавьте хотя бы одно требование';
    }
    
    if (formData.contactEmail && !isValidEmail(formData.contactEmail)) {
      newErrors.contactEmail = 'Введите корректный email';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Пожалуйста, заполните все обязательные поля');
      return;
    }
    
    setErrors({});

    setLoading(true);

    const dto: CreateVacancyDto = {
      title: formData.title,
      company: formData.company,
      location: formData.location,
      type: formData.type,
      salary: formData.salary,
      description: formData.description,
      requirements: formData.requirements,
      contactEmail: formData.contactEmail,
      contactPhone: formData.contactPhone,
      applicationDeadline: formData.applicationDeadline,
      employerId,
      employerName,
      postedBy
    };

    const result = existingVacancy
      ? vacancyService.updateVacancy({ id: existingVacancy.id, ...dto })
      : vacancyService.createVacancy(dto);

    setLoading(false);

    if (result.success) {
      toast.success(existingVacancy ? 'Вакансия обновлена и отправлена на модерацию' : 'Вакансия создана и отправлена на модерацию');
      onSuccess?.();
    } else {
      toast.error(result.error || 'Не удалось сохранить вакансию');
    }
  };

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const addRequirement = () => {
    if (newRequirement.trim()) {
      setFormData({ ...formData, requirements: [...formData.requirements, newRequirement.trim()] });
      setNewRequirement('');
    }
  };

  const removeRequirement = (index: number) => {
    setFormData({ ...formData, requirements: formData.requirements.filter((_: string, i: number) => i !== index) });
  };

  return (
    <Card className="rounded-2xl">
      <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-2xl">
        <CardTitle className="text-2xl flex items-center gap-2">
          <div className="size-10 rounded-full bg-emerald-500 flex items-center justify-center">
            <PlusCircle className="size-5 text-white" />
          </div>
          {existingVacancy ? 'Редактировать вакансию' : 'Создать вакансию'}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="text-sm font-semibold mb-1 block">Название вакансии *</label>
            <Input
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
                if (errors.title) setErrors({...errors, title: ''});
              }}
              placeholder="Например: Senior Frontend Developer"
              className={`rounded-xl ${errors.title ? 'border-red-500' : ''}`}
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Компания *</label>
            <Input
              value={formData.company}
              onChange={(e) => {
                setFormData({ ...formData, company: e.target.value });
                if (errors.company) setErrors({...errors, company: ''});
              }}
              placeholder="Название компании"
              className={`rounded-xl ${errors.company ? 'border-red-500' : ''}`}
            />
            {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Локация *</label>
            <Input
              value={formData.location}
              onChange={(e) => {
                setFormData({ ...formData, location: e.target.value });
                if (errors.location) setErrors({...errors, location: ''});
              }}
              placeholder="Москва / Удаленно / Санкт-Петербург"
              className={`rounded-xl ${errors.location ? 'border-red-500' : ''}`}
            />
            {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Тип занятости *</label>
            <Select 
              value={formData.type} 
              onValueChange={(value) => setFormData({ ...formData, type: value })}
            >
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Выберите тип" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Полная занятость">Полная занятость</SelectItem>
                <SelectItem value="Проектная работа">Проектная работа</SelectItem>
                <SelectItem value="Стажировка">Стажировка</SelectItem>
                <SelectItem value="Частичная занятость">Частичная занятость</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Зарплата *</label>
            <Input
              value={formData.salary}
              onChange={(e) => {
                setFormData({ ...formData, salary: e.target.value });
                if (errors.salary) setErrors({...errors, salary: ''});
              }}
              placeholder="Например: 150 000 - 200 000 ₽"
              className={`rounded-xl ${errors.salary ? 'border-red-500' : ''}`}
            />
            {errors.salary && <p className="text-red-500 text-xs mt-1">{errors.salary}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Контактный email</label>
            <Input
              type="email"
              value={formData.contactEmail}
              onChange={(e) => {
                setFormData({ ...formData, contactEmail: e.target.value });
                if (errors.contactEmail) setErrors({...errors, contactEmail: ''});
              }}
              placeholder="hr@company.com"
              className={`rounded-xl ${errors.contactEmail ? 'border-red-500' : ''}`}
            />
            {errors.contactEmail && <p className="text-red-500 text-xs mt-1">{errors.contactEmail}</p>}
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Контактный телефон</label>
            <Input
              type="tel"
              value={formData.contactPhone}
              onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
              placeholder="+7 (999) 000-00-00"
              className="rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-semibold mb-1 block">Дедлайн подачи заявок</label>
            <Input
              type="date"
              value={formData.applicationDeadline ? formData.applicationDeadline.toISOString().split('T')[0] : ''}
              onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value ? new Date(e.target.value) : undefined })}
              className="rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold mb-1 block">Описание вакансии *</label>
          <Textarea
            value={formData.description}
            onChange={(e) => {
              setFormData({ ...formData, description: e.target.value });
              if (errors.description) setErrors({...errors, description: ''});
            }}
            placeholder="Опишите вакансию, обязанности, условия работы..."
            className={`rounded-xl min-h-[150px] ${errors.description ? 'border-red-500' : ''}`}
          />
          {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
        </div>

        <div>
          <label className="text-sm font-semibold mb-2 block">Требования *</label>
          <div className="flex gap-2 mb-3">
            <Input
              value={newRequirement}
              onChange={(e) => {
                setNewRequirement(e.target.value);
                if (errors.requirements) setErrors({...errors, requirements: ''});
              }}
              placeholder="Добавить требование"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRequirement())}
              className={`rounded-xl ${errors.requirements ? 'border-red-500' : ''}`}
            />
            <Button onClick={addRequirement} variant="outline" size="icon">
              <PlusCircle className="size-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.requirements.map((req: string, idx: number) => (
              <Badge key={idx} variant="secondary" className="px-3 py-1">
                {req}
                <button 
                  onClick={() => removeRequirement(idx)}
                  className="ml-2 hover:text-emerald-600"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
          {errors.requirements && <p className="text-red-500 text-xs mt-1">{errors.requirements}</p>}
        </div>

        <DialogFooter className="pt-4 border-t">
          <Button variant="outline" onClick={onCancel} className="rounded-xl">
            <X className="size-4 mr-2" />
            Отмена
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={loading}
            className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl"
          >
            <Save className="size-4 mr-2" />
            {loading ? 'Сохранение...' : existingVacancy ? 'Обновить вакансию' : 'Создать вакансию'}
          </Button>
        </DialogFooter>

        <p className="text-sm text-emerald-600 text-center">
          Вакансия будет отправлена на модерацию администратору. После одобрения она появится в общем каталоге.
        </p>
      </CardContent>
    </Card>
  );
}
