import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation, ScrollRestoration } from 'react-router';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadUserFromStorage, logout as logoutAction } from '../store/authSlice';
import { authService } from '../profile/services/auth';
import { notificationService, Notification } from '../pages/notificationService';
import { Button } from '../components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../components/ui/dropdown-menu';
import { ScrollArea } from '../components/ui/scroll-area';
import { AuthModal } from '../profile/AuthModal';
import { 
  Users, 
  MessageSquare, 
  Briefcase, 
  GraduationCap, 
  Home,
  Bell,
  Calendar as CalendarIcon,
  LogOut,
  LogIn,
  UserCircle,
  Shield,
  Check,
  Trash2,
  ChevronDown
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

export function RootLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, isAuthenticated } = useAppSelector((state) => state.auth);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Загрузка уведомлений
  useEffect(() => {
    if (currentUser?.id) {
      const userNotifications = notificationService.getNotifications(currentUser.id);
      setNotifications(userNotifications);
      setUnreadCount(notificationService.getUnreadCount(currentUser.id));
    }
  }, [currentUser, isAuthenticated]);

  // Обновление уведомлений при изменении URL (для проверки новых уведомлений)
  useEffect(() => {
    if (currentUser?.id) {
      const userNotifications = notificationService.getNotifications(currentUser.id);
      setNotifications(userNotifications);
      setUnreadCount(notificationService.getUnreadCount(currentUser.id));
    }
  }, [currentUser]);

  const handleMarkAllAsRead = () => {
    if (currentUser?.id) {
      notificationService.markAllAsRead(currentUser.id);
      setNotifications(notificationService.getNotifications(currentUser.id));
      setUnreadCount(0);
    }
  };

  const handleDeleteNotification = (notificationId: string) => {
    notificationService.deleteNotification(notificationId);
    if (currentUser?.id) {
      setNotifications(notificationService.getNotifications(currentUser.id));
      setUnreadCount(notificationService.getUnreadCount(currentUser.id));
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    notificationService.markAsRead(notificationId);
    if (currentUser?.id) {
      setNotifications(notificationService.getNotifications(currentUser.id));
      setUnreadCount(notificationService.getUnreadCount(currentUser.id));
    }
  };

  useEffect(() => {
    // Initialize admin user on first load
    authService.initializeAdmin();
    
    // Load user from localStorage on mount
    const user = authService.getCurrentUser();
    dispatch(loadUserFromStorage(user));
  }, [dispatch]);

  const handleLogout = () => {
    authService.logout();
    dispatch(logoutAction());
    setNotifications([]);
    setUnreadCount(0);
    navigate('/feed');
    toast.success('Вы успешно вышли из системы');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden">
      {/* Сохранение позиции скролла при навигации */}
      <ScrollRestoration getKey={(location) => location.pathname} />
      
      {/* Decorative background pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl"></div>
      </div>
      
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-emerald-100/50 backdrop-blur-2xl bg-white/70 shadow-lg shadow-emerald-100/20 supports-[backdrop-filter]:bg-white/60">
        <div className="container mx-auto px-6 h-24 flex items-center justify-between">
          <Link to="/feed" className="flex items-center gap-4 group relative">
            {/* Logo with unique design */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl blur opacity-60 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative size-16 rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
                <GraduationCap className="size-9 text-white drop-shadow-lg" />
              </div>
            </div>
            <div>
              <h1 className="font-bold text-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent tracking-tight">
                Ассоциация выпускников
              </h1>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className="relative p-2 hover:bg-emerald-50 group transition-all rounded-lg outline-none">
                      <Bell className="size-6 text-gray-600 group-hover:text-emerald-600 transition-colors" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 size-5 bg-emerald-600 text-white text-xs font-bold rounded-full flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80 rounded-2xl shadow-2xl border-emerald-100 p-0">
                    <div className="flex items-center justify-between p-4 border-b border-emerald-100">
                      <h3 className="font-semibold text-gray-900">Уведомления</h3>
                      <div className="flex gap-1">
                        {unreadCount > 0 && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={handleMarkAllAsRead}
                            className="text-xs text-emerald-600 hover:text-emerald-700 h-auto py-1 px-2"
                          >
                            <Check className="size-3 mr-1" />
                            Прочитать все
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => navigate('/notifications')}
                          className="text-xs text-emerald-600 hover:text-emerald-700 h-auto py-1 px-2"
                        >
                          Все уведомления
                        </Button>
                      </div>
                    </div>
                    <ScrollArea className="h-80">
                      {notifications.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <Bell className="size-8 mx-auto mb-2 text-gray-300" />
                          <p className="text-sm">Нет уведомлений</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-emerald-50">
                          {notifications.map((notification) => (
                            <div 
                              key={notification.id}
                              className={`p-3 hover:bg-emerald-50/50 cursor-pointer transition-colors ${!notification.isRead ? 'bg-emerald-50/30' : ''}`}
                              onClick={() => handleMarkAsRead(notification.id)}
                            >
                              <div className="flex items-start gap-3">
                                <div className={`size-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                  notification.type === 'vacancy_application_accepted' ||
                                  notification.type === 'mentorship_accepted' ||
                                  notification.type === 'mentor_application_approved'
                                    ? 'bg-green-100'
                                    : notification.type === 'vacancy_application_rejected' ||
                                      notification.type === 'vacancy_rejected' ||
                                      notification.type === 'mentorship_rejected' ||
                                      notification.type === 'mentor_application_rejected'
                                      ? 'bg-gray-100'
                                      : 'bg-emerald-100'
                                }`}>
                                  {notification.type.includes('accepted') || notification.type === 'mentor_application_approved' ? (
                                    <Check className="size-4 text-green-600" />
                                  ) : notification.type.includes('rejected') || notification.type === 'mentor_application_rejected' ? (
                                    <Shield className="size-4 text-emerald-700" />
                                  ) : (
                                    <Bell className="size-4 text-emerald-600" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm ${!notification.isRead ? 'font-semibold' : 'font-medium'} text-gray-900`}>
                                    {notification.title}
                                  </p>
                                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-400 mt-1">
                                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale: ru })}
                                  </p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-6 flex-shrink-0 hover:bg-emerald-50 hover:text-emerald-700"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteNotification(notification.id);
                                  }}
                                >
                                  <Trash2 className="size-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="flex items-center gap-3 cursor-pointer hover:bg-emerald-50 rounded-2xl px-4 py-2 transition-all">
                      <Link to="/profile" className="flex items-center gap-3">
                        <Avatar className="size-11 ring-4 ring-emerald-200/50 ring-offset-2">
                          {currentUser?.avatar && <AvatarImage src={currentUser.avatar} />}
                          <AvatarFallback className="bg-emerald-500 text-white text-lg font-bold">
                            {currentUser?.name.split(' ').map(n => n[0]).join('') || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="hidden sm:inline font-semibold text-gray-700">{currentUser?.name}</span>
                      </Link>
                      <ChevronDown className="size-4 text-gray-500" />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-64 rounded-2xl shadow-2xl border-emerald-100">
                    <DropdownMenuLabel className="text-base">Мой профиль</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/profile')} className="py-3 rounded-xl cursor-pointer">
                      <UserCircle className="size-5 mr-3 text-emerald-600" />
                      Профиль
                    </DropdownMenuItem>
                    {currentUser?.role === 'Admin' && (
                      <DropdownMenuItem onClick={() => navigate('/admin')} className="py-3 rounded-xl cursor-pointer">
                        <Shield className="size-5 mr-3 text-emerald-600" />
                        Админ панель
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="py-3 rounded-xl cursor-pointer text-emerald-700">
                      <LogOut className="size-5 mr-3" />
                      Выйти
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button 
                onClick={() => navigate('/login')}
                className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 text-white font-semibold px-5 h-10 rounded-xl transition-all"
              >
                <LogIn className="size-4 mr-2" />
                Войти / Зарегистрироваться
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Navigation with floating pill design */}
      <nav className="sticky top-24 z-40 py-4">
        <div className="container mx-auto px-6">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg shadow-emerald-100/30 border border-emerald-100/50 p-2">
            <div className="flex items-center justify-center gap-2 overflow-x-auto">
              {/* Если админ - показываем только Сообщения, Профиль, Админ панель */}
              {isAuthenticated && currentUser?.role === 'Admin' ? (
                <>
                  <Link to="/messages">
                    <Button 
                      variant={isActive('/messages') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/messages') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <MessageSquare className="size-5" />
                      <span className="hidden sm:inline font-semibold">Сообщения</span>
                    </Button>
                  </Link>
                  <Link to="/profile">
                    <Button 
                      variant={isActive('/profile') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/profile') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <UserCircle className="size-5" />
                      <span className="hidden sm:inline font-semibold">Профиль</span>
                    </Button>
                  </Link>
                  <Link to="/admin">
                    <Button 
                      variant={isActive('/admin') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/admin') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <Shield className="size-5" />
                      <span className="hidden sm:inline font-semibold">Админ панель</span>
                    </Button>
                  </Link>
                </>
              ) : (
                // Обычные страницы для всех пользователей
                <>
                  <Link to="/feed">
                    <Button 
                      variant={isActive('/feed') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/feed') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <Home className="size-5" />
                      <span className="hidden sm:inline font-semibold">Лента</span>
                    </Button>
                  </Link>
                  <Link to="/directory">
                    <Button 
                      variant={isActive('/directory') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/directory') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <Users className="size-5" />
                      <span className="hidden sm:inline font-semibold">Выпускники</span>
                    </Button>
                  </Link>
                  <Link to="/events">
                    <Button 
                      variant={isActive('/events') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/events') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <CalendarIcon className="size-5" />
                      <span className="hidden sm:inline font-semibold">Мероприятия</span>
                    </Button>
                  </Link>
                  {isAuthenticated && (
                    <Link to="/messages">
                      <Button 
                        variant={isActive('/messages') ? 'default' : 'ghost'} 
                        className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                          isActive('/messages') 
                            ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                            : 'hover:bg-emerald-50 text-gray-700'
                        }`}
                      >
                        <MessageSquare className="size-5" />
                        <span className="hidden sm:inline font-semibold">Сообщения</span>
                      </Button>
                    </Link>
                  )}
                  <Link to="/jobs">
                    <Button 
                      variant={isActive('/jobs') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/jobs') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <Briefcase className="size-5" />
                      <span className="hidden sm:inline font-semibold">Вакансии</span>
                    </Button>
                  </Link>
                  <Link to="/mentorship">
                    <Button 
                      variant={isActive('/mentorship') ? 'default' : 'ghost'} 
                      className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                        isActive('/mentorship') 
                          ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                          : 'hover:bg-emerald-50 text-gray-700'
                      }`}
                    >
                      <GraduationCap className="size-5" />
                      <span className="hidden sm:inline font-semibold">Менторство</span>
                    </Button>
                  </Link>
                  {isAuthenticated && (
                    <Link to="/profile">
                      <Button 
                        variant={isActive('/profile') ? 'default' : 'ghost'} 
                        className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                          isActive('/profile') 
                            ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                            : 'hover:bg-emerald-50 text-gray-700'
                        }`}
                      >
                        <UserCircle className="size-5" />
                        <span className="hidden sm:inline font-semibold">Профиль</span>
                      </Button>
                    </Link>
                  )}
                  {isAuthenticated && currentUser?.role === 'Admin' && (
                    <Link to="/admin">
                      <Button 
                        variant={isActive('/admin') ? 'default' : 'ghost'} 
                        className={`flex items-center gap-2 rounded-2xl px-6 h-12 transition-all ${
                          isActive('/admin') 
                            ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/30' 
                            : 'hover:bg-emerald-50 text-gray-700'
                        }`}
                      >
                        <Shield className="size-5" />
                        <span className="hidden sm:inline font-semibold">Админ панель</span>
                      </Button>
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 relative z-10">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative mt-20 border-t border-emerald-100/50 bg-gradient-to-br from-emerald-50/50 via-teal-50/30 to-cyan-50/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-xl">
                  <GraduationCap className="size-7 text-white" />
                </div>
                <h3 className="font-bold text-xl bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">Ассоциация выпускников</h3>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6">Ссылки</h4>
              <ul className="space-y-3 text-sm text-gray-600">
                <li><Link to="/feed" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Лента</Link></li>
                <li><Link to="/directory" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Выпускники</Link></li>
                <li><Link to="/events" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Мероприятия</Link></li>
                <li><Link to="/jobs" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Вакансии</Link></li>
                <li><Link to="/mentorship" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Менторство</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6">Ресурсы</h4>
              <ul className="space-y-3 text-sm text-gray-600">
                <li><Link to="/events" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Календарь мероприятий</Link></li>
                <li><Link to="/jobs?tab=post-vacancy" className="hover:text-emerald-600 transition-colors cursor-pointer font-medium">Разместить вакансию</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-6">Контакты</h4>
              <ul className="space-y-3 text-sm text-gray-600">
                <li className="font-medium">Гимназия №9</li>
                <li className="font-medium">support@gym9-alumni.ru</li>
                <li className="font-medium">+7 (XXX) XXX-XX-XX</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-emerald-100/50 mt-12 pt-8 text-center">
            <p className="text-sm text-gray-600">
              © 2026 Ассоциация выпускников. Все права защищены.
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal 
        show={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        onAuthSuccess={() => {
          setShowAuthModal(false);
          window.scrollTo(0, 0);
          navigate('/feed', { replace: true });
        }} 
      />
    </div>
  );
}