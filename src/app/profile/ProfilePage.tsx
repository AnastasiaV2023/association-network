import { useState, useEffect } from 'react';
import { UserProfile } from '../profile/UserProfile';
import { User, authService } from './services/auth';

export function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Получаем текущего пользователя при загрузке
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    } else {
      // Если пользователь не авторизован, перенаправляем на главную
      window.location.href = '/';
    }
    setLoading(false);
  }, []);

  const handleUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const handleLogout = () => {
    setUser(null);
    // Не вызываем window.location.href здесь, так как это сделает UserProfile
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Загрузка профиля...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Не рендерим ничего, так как произойдет редирект
  }

  return (
    <div className="container mx-auto py-8">
      <UserProfile 
        user={user}
        onUpdate={handleUpdate}
        onLogout={handleLogout}
      />
    </div>
  );
}