import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { User, UserRole, authService } from '../../profile/services/auth';
import { Shield, Building2, Search, UserCog, Trash2, FilterX, Loader2, GraduationCap, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { getInitials } from '../../config/helpers';
import { ViewUserDialog, ChangeRoleDialog, DeleteUserDialog } from '../dialogs/AdminDialogs';
import { toast } from 'sonner';

interface UsersSectionProps {
  users: User[];
  loading: boolean;
  onRefresh: () => void;
}

export function UsersSection({ users, loading, onRefresh }: UsersSectionProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'All'>('All');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([]);
  const [dialogs, setDialogs] = useState({ view: false, delete: false, changeRole: false });

  const filteredUsers = users.filter(user => {
    const matchesSearch = !search || 
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase()) ||
      user.major?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || user.role === roleFilter || user.roles?.includes(roleFilter);
    return matchesSearch && matchesRole;
  });


  const handleDeleteUser = () => {
    if (selectedUser) {
      authService.deleteUser(selectedUser.id);
      toast.success(`Пользователь ${selectedUser.name} удален`);
      setDialogs(prev => ({ ...prev, delete: false }));
      onRefresh();
    }
  };

  const handleUpdateRole = () => {
    if (selectedUser) {
      const currentRoles = selectedUser.roles || [];
      currentRoles.filter(r => r !== 'Admin' && !selectedRoles.includes(r)).forEach(r => authService.removeUserRole(selectedUser.id, r));
      selectedRoles.filter(r => r !== 'Admin' && !currentRoles.includes(r)).forEach(r => authService.addUserRole(selectedUser.id, r));
      toast.success(`Роли пользователя ${selectedUser.name} обновлены`);
      setDialogs(prev => ({ ...prev, changeRole: false }));
      onRefresh();
    }
  };

  if (loading) {
    return <div className="flex justify-center py-16"><Loader2 className="size-8 animate-spin text-emerald-600" /></div>;
  }

  return (
    <>
      {/* Таблица пользователей */}
      <Card className="rounded-3xl">
        <CardHeader><CardTitle className="text-2xl">Управление пользователями</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-emerald-600" />
              <Input placeholder="Поиск по имени, email или специальности..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 rounded-xl border-emerald-200 focus:border-emerald-500" />
            </div>
            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as UserRole | 'All')}>
              <SelectTrigger className="w-48"><SelectValue placeholder="Роль" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">Все роли</SelectItem>
                <SelectItem value="Admin">Админ</SelectItem>
                <SelectItem value="Mentor">Ментор</SelectItem>
                <SelectItem value="Alumni">Выпускник</SelectItem>
                <SelectItem value="Employer">Работодатель</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => { setSearch(''); setRoleFilter('All'); }} className="gap-2">
              <FilterX className="size-4" /> Сбросить
            </Button>
          </div>

          <div className="space-y-3">
            {filteredUsers.map(user => (
              <div key={user.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedUser(user); setDialogs(prev => ({ ...prev, view: true })); }}>
                <Avatar className="size-12"><AvatarFallback className="bg-emerald-500 text-white">{getInitials(user.name)}</AvatarFallback></Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">{user.name || 'Пользователь'}</span>
                    {user.role === 'Admin' && <Badge className="bg-emerald-100 text-emerald-700"><Shield className="size-3 mr-1" />Админ</Badge>}
                    {(user.role === 'Mentor' || user.roles?.includes('Mentor')) && <Badge className="bg-slate-100 text-slate-700"><GraduationCap className="size-3 mr-1" />Ментор</Badge>}
                    {user.role === 'Alumni' && (!user.roles || user.roles.length === 0) && <Badge className="bg-emerald-50 text-emerald-700"><Users className="size-3 mr-1" />Выпускник</Badge>}
                    {(user.role === 'Employer' || user.roles?.includes('Employer')) && <Badge className="bg-slate-100 text-slate-700"><Building2 className="size-3 mr-1" />Работодатель</Badge>}
                  </div>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  {user.major && <p className="text-xs text-gray-400">{user.major} • {user.graduationYear} год • зарегистрирован {formatDistanceToNow(new Date(user.createdAt || Date.now()), { addSuffix: true, locale: ru })}</p>}
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); const userRoles = [user.role, ...(user.roles || [])].filter(r => r !== 'Admin'); setSelectedUser(user); setSelectedRoles(userRoles.length ? userRoles : ['Alumni']); setDialogs(prev => ({ ...prev, changeRole: true })); }}><UserCog className="size-4" /></Button>
                  <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedUser(user); setDialogs(prev => ({ ...prev, delete: true })); }} className="text-red-500"><Trash2 className="size-4" /></Button>
                </div>
              </div>
            ))}
            {filteredUsers.length === 0 && <div className="text-center py-8 text-gray-500">Пользователи не найдены</div>}
          </div>
        </CardContent>
      </Card>

      {/* Диалоги */}
      <ViewUserDialog open={dialogs.view} onOpenChange={(open) => setDialogs(prev => ({ ...prev, view: open }))} user={selectedUser} />
      <ChangeRoleDialog 
        open={dialogs.changeRole} 
        onOpenChange={(open) => setDialogs(prev => ({ ...prev, changeRole: open }))} 
        selectedRoles={selectedRoles} 
        onSelectedRolesChange={setSelectedRoles} 
        onSave={handleUpdateRole} 
      />
      <DeleteUserDialog open={dialogs.delete} onOpenChange={(open) => setDialogs(prev => ({ ...prev, delete: open }))} user={selectedUser} onConfirm={handleDeleteUser} />
    </>
  );
}