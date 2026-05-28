import { useState, useRef } from 'react';
import { User, UserRole } from './services/auth';
import type { MentorApplication } from '../mentorship/services/mentorService';
import { EmployerApplication } from '../vacancy/services/employerService';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  Camera, 
  Save, 
  X, 
  GraduationCap, 
  Briefcase, 
  MapPin, 
  Mail, 
  LogOut,
  AlertCircle,
  Building2,
  Clock,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { authService } from './services/auth';
import { employerService } from '../vacancy/services/employerService';
import { mentorService } from '../mentorship/services/mentorService';
import { mentorshipService } from '../mentorship';
import { useAppDispatch } from '../store/hooks';
import { loadUserFromStorage } from '../store/authSlice';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { Trash2 } from 'lucide-react';

interface UserProfileProps {
  user: User;
  onUpdate: (updatedUser: User) => void;
  onLogout: () => void;
}

export function UserProfile({ user, onUpdate, onLogout }: UserProfileProps) {
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLeaveMentorDialog, setShowLeaveMentorDialog] = useState(false);
  const [showLeaveEmployerDialog, setShowLeaveEmployerDialog] = useState(false);
  const [showRestoreEmployerDialog, setShowRestoreEmployerDialog] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Проверяем, является ли пользователь администратором
  const isAdmin = user.role === 'Admin';

  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    graduationYear: user.graduationYear?.toString() || '',
    major: user.major || '',
    bio: user.bio || '',
    title: user.title || '',
    company: user.company || '',
    location: user.location || '',
    skills: user.skills || [],
    interests: user.interests || [],
    classLetter: user.classLetter || 'А',
    schoolHelpStatus: user.schoolHelpStatus || 'ready',
    isMentor: user.role === 'Mentor' || user.role === 'Admin' || user.roles?.includes('Mentor'),
  });
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [profileImage, setProfileImage] = useState(user.avatar || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Размер файла должен быть меньше 5MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Пожалуйста, загрузите изображение');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImage(reader.result as string);
      toast.success('Фото профиля обновлено');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setProfileImage('');
    toast.success('Фото профиля удалено');
  };

  const handleSave = () => {
    if (!formData.email.includes('@')) {
      toast.error('Введите корректный email');
      return;
    }

    const updatedUser: User = {
      ...user,
      name: formData.name,
      email: formData.email,
      graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : undefined,
      major: formData.major || undefined,
      bio: formData.bio || undefined,
      title: formData.title || undefined,
      company: formData.company || undefined,
      location: formData.location || undefined,
      avatar: profileImage || undefined,
      skills: formData.skills,
      interests: formData.interests,
      classLetter: formData.classLetter,
      schoolHelpStatus: formData.schoolHelpStatus,
      role: formData.isMentor ? 'Mentor' : user.role,
      roles: formData.isMentor 
        ? [...(user.roles || []), 'Mentor'].filter((v, i, a) => a.indexOf(v) === i) as UserRole[]
        : user.roles?.filter(r => r !== 'Mentor') as UserRole[],
    };

    const result = authService.updateUser(updatedUser);
    if (result.success) {
      onUpdate(updatedUser);
      setIsEditing(false);
      toast.success('Профиль обновлен');
    } else {
      toast.error('Не удалось обновить профиль');
    }
  };

  const handleLogout = () => {
    authService.logout();
    onLogout();
    toast.success('Вы вышли из системы');
    window.location.href = '/';
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText !== user.name) {
      toast.error('Введите имя пользователя для подтверждения');
      return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const updatedUsers = users.filter((u: any) => u.id !== user.id);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    authService.logout();
    toast.success('Аккаунт удалён');
    window.location.href = '/';
  };

  // ============ МЕНТОРСТВО ============
  const handleLeaveMentorStatus = () => {
    const result = mentorService.leaveMentorStatus(user.id);
    if (result.success) {
      toast.success('Вы отказались от статуса ментора');
      
      authService.removeUserRole(user.id, 'Mentor');
      
      const updatedUser: User = { 
        ...user, 
        roles: user.roles?.filter(r => r !== 'Mentor') as UserRole[], 
        createdAt: user.createdAt || new Date() 
      };
      authService.updateUser(updatedUser);
      dispatch(loadUserFromStorage(updatedUser));
      
      setShowLeaveMentorDialog(false);
      window.location.reload();
    } else {
      toast.error(result.error || 'Не удалось отказаться от статуса ментора');
    }
  };

  const handleReturnToMentorStatus = () => {
    const applications = mentorService.getApplicationsByUser(user.id);
    const rejectedApp = applications.find((app: MentorApplication) => app.status === 'rejected');
    
    if (rejectedApp) {
      const result = mentorService.restoreMentor(rejectedApp.id);
      if (result.success) {
        toast.success('Вы вернулись в статус ментора');
        
        authService.addUserRole(user.id, 'Mentor');
        
        const updatedUser: User = { 
          ...user, 
          roles: [...(user.roles || []), 'Mentor' as UserRole], 
          createdAt: user.createdAt || new Date() 
        };
        authService.updateUser(updatedUser);
        dispatch(loadUserFromStorage(updatedUser));
        
        window.location.reload();
      } else {
        toast.error(result.error || 'Не удалось вернуться в статус ментора');
      }
    } else {
      window.location.href = '/mentorship?tab=become-mentor';
    }
  };

  // ============ РАБОТОДАТЕЛЬСТВО ============
  const handleLeaveEmployerStatus = () => {
    const result = employerService.leaveEmployerStatus(user.id);
    if (result.success) {
      toast.success('Вы отказались от статуса работодателя');
      
      authService.removeUserRole(user.id, 'Employer');
      
      const updatedUser: User = { 
        ...user, 
        roles: user.roles?.filter(r => r !== 'Employer') as UserRole[], 
        createdAt: user.createdAt || new Date() 
      };
      authService.updateUser(updatedUser);
      dispatch(loadUserFromStorage(updatedUser));
      
      setShowLeaveEmployerDialog(false);
      window.location.reload();
    } else {
      toast.error(result.error || 'Не удалось отказаться от статуса работодателя');
    }
  };

  const handleReturnToEmployerStatus = () => {
    const employerApps = employerService.getEmployerApplications(user.id);
    const rejectedApp = employerApps.find((app: EmployerApplication) => app.status === 'rejected');
    
    if (rejectedApp) {
      const result = employerService.restoreEmployer(user.id);
      if (result.success) {
        toast.success('Вы вернулись в статус работодателя');
        
        authService.addUserRole(user.id, 'Employer');
        
        const updatedUser: User = { 
          ...user, 
          roles: [...(user.roles || []), 'Employer' as UserRole], 
          createdAt: user.createdAt || new Date() 
        };
        authService.updateUser(updatedUser);
        dispatch(loadUserFromStorage(updatedUser));
        
        window.location.reload();
      } else {
        toast.error(result.error || 'Не удалось вернуться в статус работодателя');
      }
    } else {
      window.location.href = '/jobs?tab=my-employer-profile';
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skill) }));
  };

  const addInterest = () => {
    if (newInterest.trim() && !formData.interests.includes(newInterest.trim())) {
      setFormData(prev => ({ ...prev, interests: [...prev.interests, newInterest.trim()] }));
      setNewInterest('');
    }
  };

  const removeInterest = (interest: string) => {
    setFormData(prev => ({ ...prev, interests: prev.interests.filter(i => i !== interest) }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Для администратора показываем упрощённый профиль */}
      {isAdmin ? (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <Avatar className="size-32">
                {profileImage && <AvatarImage src={profileImage} alt={user.name} />}
                <AvatarFallback className="text-3xl bg-emerald-500 text-white">
                  A
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-1">Системный администратор</h2>
                <p className="text-muted-foreground">Системный администратор Ассоциации выпускников</p>
                <div className="flex items-center gap-2 text-muted-foreground mt-2">
                  <Mail className="size-4" />
                  <span>{user.email}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowLogoutDialog(true)}
                >
                  <LogOut className="size-4 mr-2" />
                  Выйти
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
              <div className="relative">
                <Avatar className="size-32">
                  {profileImage && <AvatarImage src={profileImage} alt={user.name} />}
                  <AvatarFallback className="text-3xl">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                {isEditing && (
                  <div className="absolute bottom-0 right-0 flex gap-1">
                    {profileImage && (
                      <Button 
                        size="icon"
                        className="rounded-full size-8 bg-emerald-600 hover:bg-emerald-700"
                        onClick={handleRemoveImage}
                        title="Удалить фото"
                      >
                        <X className="size-3" />
                      </Button>
                    )}
                    <Button
                      size="icon"
                      className="rounded-full size-10"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="size-4" />
                    </Button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </div>

              <div className="flex-1">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Полное имя *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Иван Петров"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="ivan.petrov@example.com"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold mb-1">{user.name}</h2>
                    {formData.title && (
                      <p className="text-lg text-muted-foreground mb-2">{formData.title}</p>
                    )}
                    {formData.company && (
                      <div className="flex items-center gap-2 text-muted-foreground mb-2">
                        <Briefcase className="size-4" />
                        <span>{formData.company}</span>
                      </div>
                    )}
                    {formData.location && (
                      <div className="flex items-center gap-2 text-muted-foreground mb-2">
                        <MapPin className="size-4" />
                        <span>{formData.location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="size-4" />
                      <span>{user.email}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <Button onClick={handleSave}>
                      <Save className="size-4 mr-2" />
                      Сохранить
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditing(false)}>
                      Отменить
                    </Button>
                  </>
                ) : (
                  <>
                    <Button onClick={() => setIsEditing(true)}>
                      Редактировать
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setShowLogoutDialog(true)}
                    >
                      <LogOut className="size-4 mr-2" />
                      Выйти
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={() => setShowDeleteDialog(true)}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Trash2 className="size-4 mr-2" />
                      Удалить
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Остальные вкладки показываем только для не-администраторов */}
      {!isAdmin && (
        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">Информация</h3>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="about">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="about">Обо мне</TabsTrigger>
                <TabsTrigger value="education">Образование и карьера</TabsTrigger>
                <TabsTrigger value="interests">Навыки и интересы</TabsTrigger>
                <TabsTrigger value="mentorship">Менторство</TabsTrigger>
                <TabsTrigger value="employers">Работодательство</TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-4 pt-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="bio">О себе</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                        placeholder="Расскажите о себе..."
                        rows={4}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.bio ? (
                      <p className="text-muted-foreground">{formData.bio}</p>
                    ) : (
                      <p className="text-muted-foreground italic">Нет информации</p>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="education" className="space-y-4 pt-4">
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="major">Специальность</Label>
                        <Input
                          id="major"
                          value={formData.major}
                          onChange={(e) => setFormData(prev => ({ ...prev, major: e.target.value }))}
                          placeholder="Прикладная математика"
                        />
                      </div>
                      <div>
                        <Label htmlFor="gradYear">Год выпуска</Label>
                        <Input
                          id="gradYear"
                          type="number"
                          value={formData.graduationYear}
                          onChange={(e) => setFormData(prev => ({ ...prev, graduationYear: e.target.value }))}
                          placeholder="2020"
                          min="1950"
                          max="2030"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="classLetter">Буква класса</Label>
                        <Select value={formData.classLetter} onValueChange={(value) => setFormData(prev => ({ ...prev, classLetter: value as typeof prev.classLetter }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите букву класса" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="А">Класс А</SelectItem>
                            <SelectItem value="Б">Класс Б</SelectItem>
                            <SelectItem value="В">Класс В</SelectItem>
                            <SelectItem value="Г">Класс Г</SelectItem>
                            <SelectItem value="Д">Класс Д</SelectItem>
                            <SelectItem value="Е">Класс Е</SelectItem>
                            <SelectItem value="Ё">Класс Ё</SelectItem>
                            <SelectItem value="Ж">Класс Ж</SelectItem>
                            <SelectItem value="З">Класс З</SelectItem>
                            <SelectItem value="И">Класс И</SelectItem>
                            <SelectItem value="Й">Класс Й</SelectItem>
                            <SelectItem value="К">Класс К</SelectItem>
                            <SelectItem value="Л">Класс Л</SelectItem>
                            <SelectItem value="М">Класс М</SelectItem>
                            <SelectItem value="Н">Класс Н</SelectItem>
                            <SelectItem value="О">Класс О</SelectItem>
                            <SelectItem value="П">Класс П</SelectItem>
                            <SelectItem value="Р">Класс Р</SelectItem>
                            <SelectItem value="С">Класс С</SelectItem>
                            <SelectItem value="Т">Класс Т</SelectItem>
                            <SelectItem value="У">Класс У</SelectItem>
                            <SelectItem value="Ф">Класс Ф</SelectItem>
                            <SelectItem value="Х">Класс Х</SelectItem>
                            <SelectItem value="Ц">Класс Ц</SelectItem>
                            <SelectItem value="Ч">Класс Ч</SelectItem>
                            <SelectItem value="Ш">Класс Ш</SelectItem>
                            <SelectItem value="Щ">Класс Щ</SelectItem>
                            <SelectItem value="Ъ">Класс Ъ</SelectItem>
                            <SelectItem value="Ы">Класс Ы</SelectItem>
                            <SelectItem value="Ь">Класс Ь</SelectItem>
                            <SelectItem value="Э">Класс Э</SelectItem>
                            <SelectItem value="Ю">Класс Ю</SelectItem>
                            <SelectItem value="Я">Класс Я</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="schoolHelpStatus">Готовность помочь школе</Label>
                        <Select value={formData.schoolHelpStatus} onValueChange={(value: 'ready' | 'not_available') => setFormData(prev => ({ ...prev, schoolHelpStatus: value }))}>
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите статус" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ready">Готов помочь</SelectItem>
                            <SelectItem value="not_available">Недоступен</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Должность</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Разработчик"
                        />
                      </div>
                      <div>
                        <Label htmlFor="company">Компания</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                          placeholder="ООО Технологии"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="location">Город</Label>
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="Москва"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <GraduationCap className="size-4" />
                          <span className="font-medium">Образование</span>
                        </div>
                        <p>{formData.major || 'Не указано'}</p>
                        {formData.graduationYear && (
                          <p className="text-sm text-muted-foreground">Год выпуска {formData.graduationYear}</p>
                        )}
                        <p className="text-sm text-muted-foreground">Класс {formData.classLetter}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <Briefcase className="size-4" />
                          <span className="font-medium">Текущее положение</span>
                        </div>
                        <p>{formData.title || 'Не указано'}</p>
                        {formData.company && (
                          <p className="text-sm text-muted-foreground">{formData.company}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Помощь школе:</span>
                      <Badge variant={formData.schoolHelpStatus === 'ready' ? 'default' : 'secondary'}>
                        {formData.schoolHelpStatus === 'ready' ? 'Готов помочь' : 'Недоступен'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Роль:</span>
                      <div className="flex gap-1 flex-wrap">
                        {user.role === 'Admin' && (
                          <Badge variant="default" className="bg-emerald-100 text-emerald-700">
                            Админ
                          </Badge>
                        )}
                        {user.roles?.includes('Mentor') && (
                          <Badge variant="default" className="bg-teal-100 text-teal-700">
                            Ментор
                          </Badge>
                        )}
                        {user.roles?.includes('Employer') && (
                          <Badge variant="default" className="bg-emerald-100 text-emerald-700">
                            Работодатель
                          </Badge>
                        )}
                        {!user.roles || user.roles.length === 0 ? (
                          <Badge variant="secondary">
                            Выпускник
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="interests" className="space-y-6 pt-4">
                <div>
                  <Label className="mb-2 block">Навыки</Label>
                  {isEditing && (
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="Добавить навык..."
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                      />
                      <Button onClick={addSkill}>Добавить</Button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.length > 0 ? (
                      formData.skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="gap-1">
                          {skill}
                          {isEditing && (
                            <button onClick={() => removeSkill(skill)} className="ml-1">
                              <X className="size-3" />
                            </button>
                          )}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Нет информации о навыках</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Интересы</Label>
                  {isEditing && (
                    <div className="flex gap-2 mb-3">
                      <Input
                        value={newInterest}
                        onChange={(e) => setNewInterest(e.target.value)}
                        placeholder="Добавить интерес..."
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                      />
                      <Button onClick={addInterest}>Добавить</Button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {formData.interests.length > 0 ? (
                      formData.interests.map((interest) => (
                        <Badge key={interest} variant="outline" className="gap-1">
                          {interest}
                          {isEditing && (
                            <button onClick={() => removeInterest(interest)} className="ml-1">
                              <X className="size-3" />
                            </button>
                          )}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Нет информации об интересах</p>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="mentorship" className="space-y-6 pt-4">
                {(() => {
                  const isMentor = user.role === 'Mentor' || user.role === 'Admin' || user.roles?.includes('Mentor');
                  const applications = mentorService.getApplicationsByUser(user.id);
                  const userApplication = applications[0];
                  const hasRejectedApplication = userApplication?.status === 'rejected';
                  const hasPendingApplication = userApplication?.status === 'pending';
                  const hasApprovedApplication = userApplication?.status === 'approved';
                  const isActiveMentor = isMentor && hasApprovedApplication;
                  
                  if (isActiveMentor) {
                    const mentorApplications = mentorshipService.getMentorApplications(user.id);
                    
                    return (
                      <div className="space-y-6">
                        {mentorApplications.filter(a => a.status === 'accepted').length > 0 && (
                          <div>
                            <h4 className="font-semibold mb-3">Ваши ученики</h4>
                            <div className="space-y-2">
                              {mentorApplications
                                .filter(a => a.status === 'accepted')
                                .map(app => (
                                  <div key={app.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <Avatar className="size-10">
                                      <AvatarImage src={app.menteeAvatar} />
                                      <AvatarFallback>{app.menteeName?.[0] || 'М'}</AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1">
                                      <p className="font-medium">{app.menteeName}</p>
                                      <p className="text-xs text-gray-500">{app.menteeEmail}</p>
                                    </div>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => window.location.href = '/mentorship?tab=mentor-dashboard'}
                                    >
                                      Перейти к заявкам
                                    </Button>
                                  </div>
                                ))}
                            </div>
                          </div>
                        )}

                        <Button 
                          onClick={() => window.location.href = '/mentorship?tab=mentor-dashboard'}
                          className="w-full"
                        >
                          Перейти в панель ментора
                        </Button>

                        <Button 
                          variant="outline"
                          onClick={() => setShowLeaveMentorDialog(true)}
                          className="w-full text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300"
                        >
                          Отказаться от статуса ментора
                        </Button>
                      </div>
                    );
                  }
                  
                  if (hasPendingApplication) {
                    return (
                      <Card className="rounded-2xl overflow-hidden border-2 border-emerald-200">
                        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-200">
                          <div className="flex items-center gap-3">
                            <Clock className="size-6 text-emerald-600" />
                            <div>
                              <h4 className="font-bold">Заявка на рассмотрении</h4>
                              <p className="text-sm text-gray-600">Ваша заявка на статус ментора ожидает проверки администратором</p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                            <Avatar className="size-16">
                              <AvatarFallback className="bg-emerald-500 text-white text-xl">
                                {user.name?.split(' ').map(n => n[0]).join('') || 'Вы'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-xl">{userApplication?.userName || user.name}</h3>
                              <p className="text-sm text-gray-600">{userApplication?.currentJob || 'Должность не указана'}</p>
                              <p className="text-sm text-gray-500">{userApplication?.company || 'Компания не указана'}</p>
                            </div>
                          </div>
                          <Button 
                            variant="outline"
                            onClick={() => window.location.href = '/mentorship?tab=become-mentor'}
                            className="w-full mt-4"
                          >
                            Редактировать заявку
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  }
                  
                  if (hasRejectedApplication) {
                    return (
                      <Card className="rounded-2xl overflow-hidden border-2 border-gray-200">
                        <CardHeader className="bg-gradient-to-r from-gray-50 to-emerald-50 border-b border-gray-200">
                          <div className="flex items-center gap-3">
                            <XCircle className="size-6 text-emerald-700" />
                            <div>
                              <h4 className="font-bold">Заявка отклонена</h4>
                              <p className="text-sm text-gray-600">Ваша заявка на статус ментора не прошла модерацию</p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-4">
                          {userApplication?.rejectionReason && (
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                              <p className="text-sm font-medium text-emerald-800 mb-1">Причина отказа:</p>
                              <p className="text-sm text-emerald-700">{userApplication.rejectionReason}</p>
                            </div>
                          )}
                          <Button 
                            onClick={handleReturnToMentorStatus}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                          >
                            <GraduationCap className="size-4 mr-2" />
                            Вернуться в статус ментора
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  }
                  
                  return (
                    <div className="text-center py-12">
                      <GraduationCap className="size-16 mx-auto text-gray-300 mb-4" />
                      <h4 className="font-bold text-lg mb-2">Вы не являетесь ментором</h4>
                      <p className="text-gray-600 mb-6">Подайте заявку, чтобы стать ментором и помогать другим выпускникам</p>
                      <Button 
                        onClick={() => window.location.href = '/mentorship?tab=become-mentor'}
                        className="w-full"
                      >
                        Стать ментором
                      </Button>
                    </div>
                  );
                })()}
              </TabsContent>

              <TabsContent value="employers" className="space-y-6 pt-4">
                {(() => {
                  const isEmployer = user.role === 'Employer' || user.roles?.includes('Employer');
                  const employerApps = employerService.getEmployerApplications(user.id);
                  const employerApplication = employerApps.length > 0 ? employerApps[0] : null;
                  const hasRejectedApplication = employerApplication?.status === 'rejected';
                  const hasPendingApplication = employerApplication?.status === 'pending';
                  const hasApprovedApplication = employerApplication?.status === 'approved';
                  const isActiveEmployer = isEmployer && hasApprovedApplication;
                  
                  if (isActiveEmployer) {
                    return (
                      <div className="space-y-6">
                        <Button 
                          onClick={() => window.location.href = '/jobs?tab=employer-dashboard'}
                          className="w-full"
                        >
                          Перейти в панель работодателя
                        </Button>

                        <Button 
                          variant="outline"
                          onClick={() => setShowLeaveEmployerDialog(true)}
                          className="w-full text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300"
                        >
                          Отказаться от статуса работодателя
                        </Button>
                      </div>
                    );
                  }
                  
                  if (hasPendingApplication) {
                    return (
                      <Card className="rounded-2xl overflow-hidden border-2 border-emerald-200">
                        <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-emerald-200">
                          <div className="flex items-center gap-3">
                            <Clock className="size-6 text-emerald-600" />
                            <div>
                              <h4 className="font-bold">Заявка на рассмотрении</h4>
                              <p className="text-sm text-gray-600">Ваша заявка на статус работодателя ожидает одобрения администратором</p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                            <div className="size-16 rounded-xl bg-emerald-100 flex items-center justify-center overflow-hidden">
                              {employerApplication?.logo ? (
                                <img src={employerApplication.logo} alt={employerApplication.companyName} className="size-full object-cover" />
                              ) : (
                                <Building2 className="size-8 text-emerald-600" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-bold text-xl">{employerApplication?.companyName}</h3>
                              <p className="text-sm text-gray-600">{employerApplication?.location || 'Локация не указана'}</p>
                            </div>
                          </div>
                          <Button 
                            variant="outline"
                            onClick={() => window.location.href = '/jobs?tab=my-employer-profile'}
                            className="w-full mt-4"
                          >
                            Редактировать заявку
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  }
                  
                  if (hasRejectedApplication) {
                    return (
                      <Card className="rounded-2xl overflow-hidden border-2 border-gray-200">
                        <CardHeader className="bg-gradient-to-r from-gray-50 to-emerald-50 border-b border-gray-200">
                          <div className="flex items-center gap-3">
                            <XCircle className="size-6 text-emerald-700" />
                            <div>
                              <h4 className="font-bold">Заявка отклонена</h4>
                              <p className="text-sm text-gray-600">Ваша заявка на статус работодателя не прошла модерацию</p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-4">
                          {employerApplication?.rejectionReason && (
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                              <p className="text-sm font-medium text-emerald-800 mb-1">Причина отказа:</p>
                              <p className="text-sm text-emerald-700">{employerApplication.rejectionReason}</p>
                            </div>
                          )}
                          <Button 
                            onClick={handleReturnToEmployerStatus}
                            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                          >
                            <Building2 className="size-4 mr-2" />
                            Вернуться в статус работодателя
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  }
                  
                  return (
                    <div className="text-center py-12">
                      <Building2 className="size-16 mx-auto text-gray-300 mb-4" />
                      <h4 className="font-bold text-lg mb-2">Вы не являетесь работодателем</h4>
                      <p className="text-gray-600 mb-6">Подайте заявку на создание компании и публикацию вакансий</p>
                      <Button 
                        onClick={() => window.location.href = '/jobs?tab=my-employer-profile'}
                        className="w-full"
                      >
                        Стать работодателем
                      </Button>
                    </div>
                  );
                })()}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* Диалоги */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertCircle className="size-5" />
              Выход из системы
            </AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите выйти? Вам потребуется снова войти в систему, чтобы продолжить работу.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Выйти
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-emerald-700">
              <Trash2 className="size-5" />
              Удаление аккаунта
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="text-emerald-700 font-semibold">
                Внимание! Это действие необратимо.
              </p>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Введите имя для подтверждения"
                className="mt-2 border-2 border-emerald-100 focus:border-emerald-400 rounded-xl"
              />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteConfirmText('')}>Отмена</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAccount} 
              disabled={deleteConfirmText !== user.name}
              className="bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
            >
              Удалить аккаунт
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Диалог отказа от статуса ментора */}
      <AlertDialog open={showLeaveMentorDialog} onOpenChange={setShowLeaveMentorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <GraduationCap className="size-5" />
              Отказ от статуса ментора
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="text-gray-700">
                Вы собираетесь отказаться от статуса ментора. После этого:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Ваш профиль перестанет отображаться в списке менторов</li>
                <li>Все активные менторства будут завершены</li>
                <li>Вы потеряете доступ к функциям ментора</li>
                <li>Ваша роль изменится на "Выпускник"</li>
              </ul>
              <p className="text-gray-500 text-sm mt-4">
                Вы всегда сможете подать новую заявку на статус ментора позже.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLeaveMentorStatus}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Отказаться от статуса ментора
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Диалог отказа от статуса работодателя */}
      <AlertDialog open={showLeaveEmployerDialog} onOpenChange={setShowLeaveEmployerDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Building2 className="size-5" />
              Отказ от статуса работодателя
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p className="text-gray-700">
                Вы собираетесь отказаться от статуса работодателя. После этого:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Ваша заявка будет удалена</li>
                <li>Все опубликованные вами вакансии будут скрыты</li>
                <li>Вы потеряете доступ к функциям работодателя</li>
                <li>Ваша роль изменится на "Выпускник"</li>
              </ul>
              <p className="text-gray-500 text-sm mt-4">
                Вы всегда сможете подать новую заявку на статус работодателя позже.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleLeaveEmployerStatus}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Отказаться от статуса работодателя
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}