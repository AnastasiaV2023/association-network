import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog';
import { Button } from '../../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../../components/ui/avatar';
import { Badge } from '../../components/ui/badge';
import { Shield, GraduationCap, Building2, Users, CheckCircle, XCircle, Trash2, Mail, Briefcase, MapPin, Calendar, Clock, Star, Phone, RefreshCw, MessageSquare, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { User, UserRole } from '../../profile/services/auth';
import { EmployerApplication } from '../../vacancy/services/employerService';
import { AlumniEvent } from '../../events';
import { Post } from '../../post/types';
import { MentorApplication } from '../hooks/useAdminData';
import { getInitials, getVacancyStatusLabel, getVacancyStatusColor } from '../../config/helpers';

// ============== View User Dialog ==============
interface ViewUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export function ViewUserDialog({ open, onOpenChange, user }: ViewUserDialogProps) {
  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Информация о пользователе</DialogTitle>
          <DialogDescription>Подробные данные профиля</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <Avatar className="size-20 ring-4 ring-emerald-200">
              {user.avatar && <AvatarImage src={user.avatar} />}
              <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-2xl font-bold">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{user.name || 'Пользователь'}</h3>
              <div className="flex flex-wrap gap-2 mt-1">
                {user.role === 'Admin' && (
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <Shield className="size-3 mr-1" /> Администратор
                  </Badge>
                )}
                {(user.role === 'Mentor' || user.roles?.includes('Mentor')) && (
                  <Badge className="bg-teal-100 text-teal-700">
                    <GraduationCap className="size-3 mr-1" /> Ментор
                  </Badge>
                )}
                {(user.role === 'Employer' || user.roles?.includes('Employer')) && (
                  <Badge className="bg-emerald-100 text-emerald-700">
                    <Building2 className="size-3 mr-1" /> Работодатель
                  </Badge>
                )}
                {user.role === 'Alumni' && (!user.roles || user.roles.length === 0) && (
                  <Badge className="bg-teal-100 text-teal-700">
                    <Users className="size-3 mr-1" /> Выпускник
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500"><Mail className="size-3 inline mr-1" /> Email</p>
              <p className="font-medium">{user.email || 'Не указан'}</p>
            </div>
          </div>
          {(user.title || user.company || user.location) && (
            <div className="grid grid-cols-2 gap-4">
              {user.title && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500"><Briefcase className="size-3 inline mr-1" /> Должность</p>
                  <p className="font-medium">{user.title}</p>
                </div>
              )}
              {user.company && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500"><Building2 className="size-3 inline mr-1" /> Компания</p>
                  <p className="font-medium">{user.company}</p>
                </div>
              )}
              {user.location && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500"><MapPin className="size-3 inline mr-1" /> Локация</p>
                  <p className="font-medium">{user.location}</p>
                </div>
              )}
            </div>
          )}
          {(user.major || user.graduationYear) && (
            <div className="grid grid-cols-2 gap-4">
              {user.major && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500"><GraduationCap className="size-3 inline mr-1" /> Специальность</p>
                  <p className="font-medium">{user.major}</p>
                </div>
              )}
              {user.graduationYear && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm text-gray-500"><Calendar className="size-3 inline mr-1" /> Год выпуска</p>
                  <p className="font-medium">{user.graduationYear}</p>
                </div>
              )}
            </div>
          )}
          {user.bio && (
            <div>
              <h4 className="font-semibold mb-2">О себе</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{user.bio}</p>
            </div>
          )}
          {user.skills && user.skills.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Навыки</h4>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((s, i) => (
                  <Badge key={i} variant="secondary">{s}</Badge>
                ))}
              </div>
            </div>
          )}
          {user.createdAt && (
            <div className="text-sm text-gray-500 pt-4 border-t">
              <p>Дата регистрации: {format(new Date(user.createdAt), 'dd MMMM yyyy HH:mm', { locale: ru })}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== Change Role Dialog ==============
interface ChangeRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRoles: UserRole[];
  onSelectedRolesChange: (roles: UserRole[]) => void;
  onSave: () => void;
}

export function ChangeRoleDialog({ open, onOpenChange, selectedRoles, onSelectedRolesChange, onSave }: ChangeRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-md">
        <DialogHeader>
          <DialogTitle>Изменение ролей</DialogTitle>
          <DialogDescription>Выберите роли для пользователя</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-3">
          <label className="flex items-center gap-3 p-3 rounded-xl border-2 hover:border-emerald-400 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedRoles.includes('Alumni')}
              onChange={(e) => {
                if (e.target.checked) {
                  onSelectedRolesChange([...selectedRoles.filter(r => r !== 'Mentor' && r !== 'Employer'), 'Alumni']);
                } else {
                  onSelectedRolesChange(selectedRoles.filter(r => r !== 'Alumni'));
                }
              }}
              className="size-5 rounded-md"
            />
            <div>
              <p className="font-semibold">Выпускник</p>
              <p className="text-xs text-gray-500">Базовая роль выпускника</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-xl border-2 hover:border-teal-400 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedRoles.includes('Mentor')}
              onChange={(e) => {
                if (e.target.checked) {
                  onSelectedRolesChange([...selectedRoles.filter(r => r !== 'Alumni'), 'Mentor']);
                } else {
                  onSelectedRolesChange(selectedRoles.filter(r => r !== 'Mentor'));
                }
              }}
              className="size-5 rounded-md"
            />
            <div>
              <p className="font-semibold">Ментор</p>
              <p className="text-xs text-gray-500">Может менторить выпускников</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-3 rounded-xl border-2 hover:border-emerald-400 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedRoles.includes('Employer')}
              onChange={(e) => {
                if (e.target.checked) {
                  onSelectedRolesChange([...selectedRoles.filter(r => r !== 'Alumni'), 'Employer']);
                } else {
                  onSelectedRolesChange(selectedRoles.filter(r => r !== 'Employer'));
                }
              }}
              className="size-5 rounded-md"
            />
            <div>
              <p className="font-semibold">Работодатель</p>
              <p className="text-xs text-gray-500">Может публиковать вакансии</p>
            </div>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Отмена</Button>
          <Button onClick={onSave}>Сохранить</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== Delete User Dialog ==============
interface DeleteUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onConfirm: () => void;
}

export function DeleteUserDialog({ open, onOpenChange, user, onConfirm }: DeleteUserDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить пользователя</AlertDialogTitle>
          <AlertDialogDescription>
            Вы уверены, что хотите удалить пользователя <strong>{user?.name}</strong>?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-emerald-600 hover:bg-emerald-700">
            <Trash2 className="size-4 mr-2" /> Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ============== View Vacancy Dialog ==============
interface ViewVacancyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vacancy: any | null;
}

export function ViewVacancyDialog({ open, onOpenChange, vacancy }: ViewVacancyDialogProps) {
  if (!vacancy) return null;
  const status = vacancy.status || 'approved';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Информация о вакансии</DialogTitle>
          <DialogDescription>Подробные данные о вакансии</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <div className="size-20 rounded-2xl bg-white flex items-center justify-center overflow-hidden ring-4 ring-emerald-200">
              <Building2 className="size-10 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900">{vacancy.title}</h3>
              <p className="text-gray-500">{vacancy.company}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge className={getVacancyStatusColor(status)}>
                  {getVacancyStatusLabel(status)}
                </Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Тип</p>
              <p className="font-medium">{vacancy.type}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Локация</p>
              <p className="font-medium">{vacancy.location}</p>
            </div>
            {vacancy.salary && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">Зарплата</p>
                <p className="font-medium">{vacancy.salary}</p>
              </div>
            )}
          </div>
          {vacancy.description && (
            <div>
              <h4 className="font-semibold mb-2">Описание</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{vacancy.description}</p>
            </div>
          )}
          {vacancy.requirements && vacancy.requirements.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Требования</h4>
              <ul className="bg-gray-50 p-3 rounded-xl space-y-1">
                {vacancy.requirements.map((r: string, i: number) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="text-sm text-gray-500 pt-4 border-t">
            <p>Автор: {vacancy.postedBy || vacancy.userId || 'unknown'}</p>
            <p>Создано: {format(new Date(vacancy.postedDate || vacancy.submittedAt || Date.now()), 'dd MMMM yyyy', { locale: ru })}</p>
            {vacancy.rejectionReason && status === 'rejected' && (
              <p className="text-emerald-700 mt-2">Причина отказа: {vacancy.rejectionReason}</p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== Delete Vacancy Dialog ==============
interface DeleteVacancyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vacancy: any | null;
  onConfirm: () => void;
}

export function DeleteVacancyDialog({ open, onOpenChange, vacancy, onConfirm }: DeleteVacancyDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить вакансию</AlertDialogTitle>
          <AlertDialogDescription>
            Вы уверены, что хотите удалить вакансию <strong>{vacancy?.title}</strong>?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-emerald-600 hover:bg-emerald-700">
            <Trash2 className="size-4 mr-2" /> Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ============== View Mentor Application Dialog ==============
interface ViewMentorApplicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: MentorApplication | null;
  onApprove: (app: MentorApplication) => void;
  onReject: (app: MentorApplication, reason: string) => void;
  onRevoke?: (app: MentorApplication) => void;
  onRestore?: (app: MentorApplication) => void;
}

export function ViewMentorApplicationDialog({ 
  open, 
  onOpenChange, 
  application, 
  onApprove, 
  onReject, 
  onRevoke, 
  onRestore 
}: ViewMentorApplicationDialogProps) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');

  if (!application) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Заявка на статус ментора</DialogTitle>
          <DialogDescription>Просмотр и обработка заявки</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <Avatar className="size-20 ring-4 ring-emerald-200">
              <AvatarFallback className="bg-emerald-500 text-white text-2xl">
                {getInitials(application.userName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-2xl font-bold">{application.userName}</h3>
              <p className="text-gray-500">{application.userEmail}</p>
              {application.status === 'pending' && (
                <Badge className="mt-2 bg-gray-100 text-gray-700">
                  <Clock className="size-3 mr-1" /> На рассмотрении
                </Badge>
              )}
              {application.status === 'approved' && (
                <Badge className="mt-2 bg-green-100 text-green-700">
                  <CheckCircle className="size-3 mr-1" /> Одобрено
                </Badge>
              )}
              {application.status === 'rejected' && (
                <Badge className="mt-2 bg-gray-100 text-gray-700">
                  <XCircle className="size-3 mr-1" /> Отклонено
                </Badge>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Должность</p>
              <p className="font-medium">{application.currentJob || '—'}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Компания</p>
              <p className="font-medium">{application.company || '—'}</p>
            </div>
          </div>
          {application.experience && (
            <div>
              <h4 className="font-semibold mb-2">Опыт работы</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{application.experience}</p>
            </div>
          )}
          {application.expertise && application.expertise.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Экспертиза</h4>
              <div className="flex flex-wrap gap-2">
                {application.expertise.map((e, i) => (
                  <Badge key={i} className="bg-emerald-100 text-emerald-700">{e}</Badge>
                ))}
              </div>
            </div>
          )}
          {application.bio && (
            <div>
              <h4 className="font-semibold mb-2">О себе</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{application.bio}</p>
            </div>
          )}
          {application.motivation && (
            <div>
              <h4 className="font-semibold mb-2">Мотивация</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{application.motivation}</p>
            </div>
          )}
          
          {application.status === 'pending' && (
            <div className="space-y-4 pt-4 border-t">
              <textarea
                className="w-full p-3 border rounded-xl"
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Причина отказа..."
              />
              <div className="flex gap-3">
                <Button onClick={() => onApprove(application)} className="bg-green-500 hover:bg-green-600 flex-1">
                  <CheckCircle className="size-4 mr-2" /> Одобрить
                </Button>
                <Button variant="destructive" onClick={() => onReject(application, rejectionReason)} className="flex-1">
                  <XCircle className="size-4 mr-2" /> Отклонить
                </Button>
              </div>
            </div>
          )}
          {application.status === 'approved' && onRevoke && (
            <div className="space-y-4 pt-4 border-t">
              {!showRevokeConfirm ? (
                <Button variant="destructive" onClick={() => setShowRevokeConfirm(true)} className="w-full">
                  Отозвать статус ментора
                </Button>
              ) : (
                <div className="space-y-4">
                  <textarea
                    className="w-full p-3 border rounded-xl"
                    rows={2}
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="Причина отзыва..."
                  />
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setShowRevokeConfirm(false)}>Отмена</Button>
                    <Button variant="destructive" onClick={() => onRevoke(application)} disabled={!revokeReason.trim()}>
                      Подтвердить
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          {application.status === 'rejected' && application.revokedAt && onRestore && (
            <Button onClick={() => onRestore(application)} className="bg-emerald-500 hover:bg-emerald-600 w-full">
              <RefreshCw className="size-4 mr-2" /> Восстановить статус
            </Button>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== View Employer Application Dialog ==============
interface ViewEmployerApplicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: EmployerApplication | null;
  onApprove: (app: EmployerApplication) => void;
  onReject: (app: EmployerApplication, reason: string) => void;
  onRevoke?: (app: EmployerApplication) => void;
  onRestore?: (app: EmployerApplication) => void;
}

export function ViewEmployerApplicationDialog({ 
  open, 
  onOpenChange, 
  application, 
  onApprove, 
  onReject, 
  onRevoke, 
  onRestore 
}: ViewEmployerApplicationDialogProps) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [revokeReason, setRevokeReason] = useState('');

  if (!application) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Заявка на статус работодателя</DialogTitle>
          <DialogDescription>Просмотр заявки</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <div className="size-20 rounded-2xl bg-white flex items-center justify-center overflow-hidden ring-4 ring-emerald-200">
              {application.logo ? (
                <img src={application.logo} alt={application.companyName} className="size-full object-cover" />
              ) : (
                <Building2 className="size-10 text-emerald-600" />
              )}
            </div>
            <div>
              <h3 className="text-2xl font-bold">{application.companyName}</h3>
              <p className="text-gray-500">{application.employerName} • {application.employerEmail}</p>
              {application.status === 'pending' && (
                <Badge className="mt-2 bg-gray-100 text-gray-700">
                  <Clock className="size-3 mr-1" /> На рассмотрении
                </Badge>
              )}
              {application.status === 'approved' && (
                <Badge className="mt-2 bg-green-100 text-green-700">
                  <CheckCircle className="size-3 mr-1" /> Одобрено
                </Badge>
              )}
              {application.status === 'rejected' && (
                <Badge className="mt-2 bg-gray-100 text-gray-700">
                  <XCircle className="size-3 mr-1" /> Отклонено
                </Badge>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {application.location && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">Локация</p>
                <p className="font-medium">{application.location}</p>
              </div>
            )}
            {application.type && (
              <div className="p-3 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500">Тип</p>
                <p className="font-medium">{application.type}</p>
              </div>
            )}
          </div>
          {application.companyDescription && (
            <div>
              <h4 className="font-semibold mb-2">О компании</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{application.companyDescription}</p>
            </div>
          )}
          {application.expertise && application.expertise.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Сфера деятельности</h4>
              <div className="flex flex-wrap gap-2">
                {application.expertise.map((e, i) => (
                  <Badge key={i} className="bg-emerald-100 text-emerald-700">{e}</Badge>
                ))}
              </div>
            </div>
          )}
          {(application.contactEmail || application.contactPhone) && (
            <div>
              <h4 className="font-semibold mb-2">Контакты</h4>
              <div className="bg-gray-50 p-3 rounded-xl space-y-1">
                {application.contactEmail && (
                  <p className="flex items-center"><Mail className="size-4 inline mr-2" /> {application.contactEmail}</p>
                )}
                {application.contactPhone && (
                  <p className="flex items-center"><Phone className="size-4 inline mr-2" /> {application.contactPhone}</p>
                )}
              </div>
            </div>
          )}
          <div className="text-sm text-gray-500 p-3 bg-gray-50 rounded-xl">
            <p>Подано: {format(new Date(application.appliedAt), 'dd MMMM yyyy HH:mm', { locale: ru })}</p>
            {application.rejectionReason && <p className="text-emerald-700 mt-1">Причина: {application.rejectionReason}</p>}
          </div>
          
          {application.status === 'pending' && (
            <div className="space-y-4 pt-4 border-t">
              <textarea
                className="w-full p-3 border rounded-xl"
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Причина отказа..."
              />
              <div className="flex gap-3">
                <Button onClick={() => onApprove(application)} className="bg-green-500 hover:bg-green-600 flex-1">
                  <CheckCircle className="size-4 mr-2" /> Одобрить
                </Button>
                <Button variant="destructive" onClick={() => onReject(application, rejectionReason)} className="flex-1">
                  <XCircle className="size-4 mr-2" /> Отклонить
                </Button>
              </div>
            </div>
          )}
          {application.status === 'approved' && onRevoke && (
            <div className="space-y-4 pt-4 border-t">
              {!showRevokeConfirm ? (
                <Button variant="destructive" onClick={() => setShowRevokeConfirm(true)} className="w-full">
                  Отозвать статус работодателя
                </Button>
              ) : (
                <div className="space-y-4">
                  <textarea
                    className="w-full p-3 border rounded-xl"
                    rows={2}
                    value={revokeReason}
                    onChange={(e) => setRevokeReason(e.target.value)}
                    placeholder="Причина отзыва..."
                  />
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setShowRevokeConfirm(false)}>Отмена</Button>
                    <Button variant="destructive" onClick={() => onRevoke(application)} disabled={!revokeReason.trim()}>
                      Подтвердить
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
          {application.status === 'rejected' && onRestore && (
            <Button onClick={() => onRestore(application)} className="bg-emerald-500 hover:bg-emerald-600 w-full">
              <RefreshCw className="size-4 mr-2" /> Восстановить заявку
            </Button>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== View Events Dialog ==============
interface ViewEventsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: AlumniEvent | null;
}

export function ViewEventsDialog({ open, onOpenChange, event }: ViewEventsDialogProps) {
  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Информация о мероприятии</DialogTitle>
          <DialogDescription>Подробные данные о мероприятии</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <div className="size-20 rounded-2xl bg-white flex items-center justify-center overflow-hidden ring-4 ring-emerald-200">
              <CalendarDays className="size-10 text-emerald-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900">{event.title}</h3>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge className="bg-emerald-100 text-emerald-700">
                  <Calendar className="size-3 mr-1" />
                  {format(new Date(event.date), 'dd MMMM yyyy', { locale: ru })}
                </Badge>
                <Badge className="bg-emerald-100 text-emerald-700">
                  <Clock className="size-3 mr-1" />
                  {event.time}
                </Badge>
                <Badge className="bg-emerald-100 text-emerald-700">
                  <MapPin className="size-3 mr-1" />
                  {event.location}
                </Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Тип мероприятия</p>
              <p className="font-medium capitalize">{event.type}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Организатор</p>
              <p className="font-medium">{event.organizer}</p>
            </div>
          </div>
          {event.description && (
            <div>
              <h4 className="font-semibold mb-2">Описание</h4>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-xl">{event.description}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Участников</p>
              <p className="font-medium">{event.registeredCount} / {event.maxAttendees || '∞'}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Формат</p>
              <p className="font-medium">{event.isVirtual ? 'Онлайн' : 'Офлайн'}</p>
            </div>
          </div>
          {event.isVirtual && event.meetingLink && (
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500">Ссылка на встречу</p>
              <a href={event.meetingLink} target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-600 hover:underline">
                {event.meetingLink}
              </a>
            </div>
          )}
          {event.tags && event.tags.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Теги</h4>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag, i) => (
                  <Badge key={i} variant="secondary">{tag}</Badge>
                ))}
              </div>
            </div>
          )}
          {event.createdAt && (
            <div className="text-sm text-gray-500 pt-4 border-t">
              <p>Создано: {format(new Date(event.createdAt), 'dd MMMM yyyy HH:mm', { locale: ru })}</p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== View Posts Dialog ==============
interface ViewPostsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: Post | null;
}

export function ViewPostsDialog({ open, onOpenChange, post }: ViewPostsDialogProps) {
  if (!post) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Информация о посте</DialogTitle>
          <DialogDescription>Подробные данные о посте</DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl">
            <Avatar className="size-16 ring-4 ring-emerald-200">
              {post.authorAvatar && <AvatarImage src={post.authorAvatar} />}
              <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xl font-bold">
                {getInitials(post.authorName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-xl font-bold text-gray-900">{post.authorName}</h3>
              <p className="text-gray-500">{post.authorTitle}</p>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
          </div>
          {post.image && (
            <div>
              <h4 className="font-semibold mb-2">Изображение</h4>
              <img src={post.image} alt="Пост" className="rounded-xl max-h-64 object-cover" />
            </div>
          )}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <p className="text-sm text-gray-500">Лайки</p>
              <p className="font-medium text-emerald-600 flex items-center justify-center gap-1">
                <Star className="size-4" /> {post.likes}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl text-center">
              <p className="text-sm text-gray-500">Комментарии</p>
              <p className="font-medium text-emerald-600 flex items-center justify-center gap-1">
                <MessageSquare className="size-4" /> {post.comments}
              </p>
            </div>
          </div>
          <div className="text-sm text-gray-500 pt-4 border-t">
            <p>Опубликовано: {format(new Date(post.timestamp), 'dd MMMM yyyy HH:mm', { locale: ru })}</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Закрыть</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============== Delete Event Dialog ==============
interface DeleteEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  event: AlumniEvent | null;
  onConfirm: () => void;
}

export function DeleteEventDialog({ open, onOpenChange, event, onConfirm }: DeleteEventDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить мероприятие</AlertDialogTitle>
          <AlertDialogDescription>
            Вы уверены, что хотите удалить мероприятие <strong>{event?.title}</strong>?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-emerald-600 hover:bg-emerald-700">
            <Trash2 className="size-4 mr-2" /> Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ============== Delete Post Dialog ==============
interface DeletePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  post: Post | null;
  onConfirm: () => void;
}

export function DeletePostDialog({ open, onOpenChange, post, onConfirm }: DeletePostDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Удалить пост</AlertDialogTitle>
          <AlertDialogDescription>
            Вы уверены, что хотите удалить пост от <strong>{post?.authorName}</strong>?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Отмена</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-emerald-600 hover:bg-emerald-700">
            <Trash2 className="size-4 mr-2" /> Удалить
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}