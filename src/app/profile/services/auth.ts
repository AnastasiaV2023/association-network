import type { UserRole, User } from '../types';

export type { UserRole, User };

// Ключи хранилища для обратной совместимости
const STORAGE_KEY = 'alumni_current_user';
const USERS_KEY = 'alumni_users';
const PASSWORD_RESET_KEY = 'alumni_password_reset_tokens';

// Демо-хеширование паролей
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36).padStart(16, '0');
};

export const authService = {
  // Получить текущего пользователя
  getCurrentUser(): User | null {
    try {
      const userJson = localStorage.getItem(STORAGE_KEY);
      if (!userJson) return null;
      return JSON.parse(userJson);
    } catch {
      return null;
    }
  },

  // Получить всех пользователей (только для админа)
  getAllUsers(): User[] {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};
      return Object.values(users).map((record: any) => record.user);
    } catch {
      return [];
    }
  },

  // Получить пользователя по ID
  getUserById(userId: string): User | null {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};
      
      for (const email in users) {
        if (users[email].user.id === userId) {
          return users[email].user;
        }
      }
      return null;
    } catch {
      return null;
    }
  },

  // Обновить роль пользователя (только для админа)
  updateUserRole(userId: string, newRole: UserRole): { success: boolean; error?: string } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};

      for (const email in users) {
        if (users[email].user.id === userId) {
          if (newRole === 'Mentor' || newRole === 'Employer') {
            if (!users[email].user.roles) {
              users[email].user.roles = [];
            }
            if (!users[email].user.roles.includes(newRole)) {
              users[email].user.roles.push(newRole);
            }
          } else {
            users[email].user.role = newRole;
          }
          
          localStorage.setItem(USERS_KEY, JSON.stringify(users));

          const currentUser = this.getCurrentUser();
          if (currentUser && currentUser.id === userId) {
            if (newRole === 'Mentor' || newRole === 'Employer') {
              if (!currentUser.roles) currentUser.roles = [];
              if (!currentUser.roles.includes(newRole)) currentUser.roles.push(newRole);
            } else {
              currentUser.role = newRole;
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
          }

          return { success: true };
        }
      }

      return { success: false, error: 'Пользователь не найден' };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить роль' };
    }
  },

  // Добавить роль пользователю
  addUserRole(userId: string, role: UserRole): { success: boolean; error?: string } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};

      for (const email in users) {
        if (users[email].user.id === userId) {
          if (!users[email].user.roles) {
            users[email].user.roles = [];
          }
          if (!users[email].user.roles.includes(role)) {
            users[email].user.roles.push(role);
          }
          localStorage.setItem(USERS_KEY, JSON.stringify(users));

          const currentUser = this.getCurrentUser();
          if (currentUser && currentUser.id === userId) {
            if (!currentUser.roles) currentUser.roles = [];
            if (!currentUser.roles.includes(role)) currentUser.roles.push(role);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
          }

          return { success: true };
        }
      }

      return { success: false, error: 'Пользователь не найден' };
    } catch (error) {
      return { success: false, error: 'Не удалось добавить роль' };
    }
  },

  // Удалить роль у пользователя
  removeUserRole(userId: string, role: UserRole): { success: boolean; error?: string } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};

      for (const email in users) {
        if (users[email].user.id === userId) {
          if (users[email].user.roles) {
            users[email].user.roles = users[email].user.roles.filter((r: string) => r !== role);
          }
          localStorage.setItem(USERS_KEY, JSON.stringify(users));

          const currentUser = this.getCurrentUser();
          if (currentUser && currentUser.id === userId) {
            if (currentUser.roles) {
              currentUser.roles = currentUser.roles.filter(r => r !== role);
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
          }

          return { success: true };
        }
      }

      return { success: false, error: 'Пользователь не найден' };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить роль' };
    }
  },

  // Удалить пользователя (только для админа)
  deleteUser(userId: string): { success: boolean; error?: string } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};

      for (const email in users) {
        if (users[email].user.id === userId) {
          delete users[email];
          localStorage.setItem(USERS_KEY, JSON.stringify(users));
          return { success: true };
        }
      }

      return { success: false, error: 'Пользователь не найден' };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить пользователя' };
    }
  },

  // Register new user
  register(
    email: string, 
    password: string, 
    name: string, 
    graduationYear?: number, 
    major?: string,
    classLetter?: 'А' | 'Б' | 'В' | 'Г' | 'Д' | 'Е' | 'Ё' | 'Ж' | 'З' | 'И' | 'Й' | 'К' | 'Л' | 'М' | 'Н' | 'О' | 'П' | 'Р' | 'С' | 'Т' | 'У' | 'Ф' | 'Х' | 'Ц' | 'Ч' | 'Ш' | 'Щ' | 'Ъ' | 'Ы' | 'Ь' | 'Э' | 'Ю' | 'Я',
    schoolHelpStatus?: 'ready' | 'not_available'
  ): { success: boolean; error?: string; user?: User } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};

      if (users[email]) {
        return { success: false, error: 'Email уже зарегистрирован' };
      }

      const user: User = {
        id: Math.random().toString(36).substring(7),
        email,
        name,
        role: 'Alumni',
        graduationYear,
        major,
        skills: [],
        interests: [],
        isMentor: false,
        schoolHelpStatus: schoolHelpStatus || 'ready',
        classLetter: classLetter || 'А',
        createdAt: new Date(),
      };

      users[email] = {
        password: simpleHash(password),
        user,
      };

      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

      return { success: true, user };
    } catch (error) {
      return { success: false, error: 'Регистрация не удалась. Попробуйте еще раз' };
    }
  },

  // Login user
  login(email: string, password: string): { success: boolean; error?: string; user?: User } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};
      
      const userRecord = users[email];
      if (!userRecord) {
        return { success: false, error: 'Некорректный email или пароль' };
      }

      if (userRecord.password !== simpleHash(password)) {
        return { success: false, error: 'Некорректный email или пароль' };
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(userRecord.user));

      return { success: true, user: userRecord.user };
    } catch (error) {
      return { success: false, error: 'Войти не удалось. Попробуйте еще раз.' };
    }
  },

  // Update user profile
  updateUser(updatedUser: User): { success: boolean; error?: string } {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUser));

      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};

      if (users[updatedUser.email]) {
        users[updatedUser.email].user = updatedUser;
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось сохранить изменения' };
    }
  },

  // Logout user
  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  },

  // Check if user has admin role
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return (user?.role === 'Admin') || (user?.roles?.includes('Admin') ?? false);
  },

  // Check if user has mentor role
  isMentor(): boolean {
    const user = this.getCurrentUser();
    return (user?.role === 'Mentor') || (user?.roles?.includes('Mentor') ?? false);
  },

  // Check if user has employer role
  isEmployer(): boolean {
    const user = this.getCurrentUser();
    return (user?.role === 'Employer') || (user?.roles?.includes('Employer') ?? false);
  },

  // Check if user has any of the specified roles
  hasAnyRole(roles: UserRole[]): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;
    if (roles.includes(user.role)) return true;
    return user.roles?.some(r => roles.includes(r)) ?? false;
  },

  // Get all registered users as AlumniProfile (for directory)
  getRegisteredUsersAsAlumni(): any[] {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};
      
      return Object.values(users)
        .map((record: any) => {
          const user = record.user;
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar || '',
            title: user.title || 'Выпускник',
            company: user.company || 'Не указано',
            location: user.location || 'Не указано',
            graduationYear: user.graduationYear || new Date().getFullYear(),
            major: user.major || 'Не указано',
            bio: user.bio || 'Выпускник нашей ассоциации',
            skills: user.skills || [],
            interests: user.interests || [],
            isMentor: (user.role === 'Mentor' || user.roles?.includes('Mentor')) ?? false,
            schoolHelpStatus: user.schoolHelpStatus || 'ready',
            classLetter: user.classLetter || 'А',
            role: user.role,
            roles: (user.roles || []) as UserRole[],
          };
        })
        .filter((user: any) => user.role !== 'Admin');
    } catch {
      return [];
    }
  },

  // Request password reset - generates token and returns it (in real app would send email)
  requestPasswordReset(email: string): { success: boolean; error?: string; token?: string } {
    try {
      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};
      
      if (!users[email]) {
        return { success: false, error: 'Пользователь с таким email не найден' };
      }

      // Generate reset token
      const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

      // Save token
      const tokensJson = localStorage.getItem(PASSWORD_RESET_KEY);
      const tokens = tokensJson ? JSON.parse(tokensJson) : {};
      tokens[token] = { email, expiresAt };
      localStorage.setItem(PASSWORD_RESET_KEY, JSON.stringify(tokens));

      // In a real app, send email here
      // For demo purposes, we return the token
      return { success: true, token };
    } catch (error) {
      return { success: false, error: 'Не удалось создать запрос на восстановление' };
    }
  },

  // Verify reset token
  verifyResetToken(token: string): { success: boolean; error?: string; email?: string } {
    try {
      const tokensJson = localStorage.getItem(PASSWORD_RESET_KEY);
      const tokens = tokensJson ? JSON.parse(tokensJson) : {};
      
      const tokenData = tokens[token];
      if (!tokenData) {
        return { success: false, error: 'Недействительная или устаревшая ссылка' };
      }

      if (Date.now() > tokenData.expiresAt) {
        delete tokens[token];
        localStorage.setItem(PASSWORD_RESET_KEY, JSON.stringify(tokens));
        return { success: false, error: 'Срок действия ссылки истек' };
      }

      return { success: true, email: tokenData.email };
    } catch (error) {
      return { success: false, error: 'Не удалось проверить ссылку' };
    }
  },

  // Reset password with token
  resetPassword(token: string, newPassword: string): { success: boolean; error?: string } {
    try {
      // Verify token first
      const verification = this.verifyResetToken(token);
      if (!verification.success || !verification.email) {
        return { success: false, error: verification.error || 'Недействительная ссылка' };
      }

      const usersJson = localStorage.getItem(USERS_KEY);
      const users = usersJson ? JSON.parse(usersJson) : {};
      
      if (!users[verification.email]) {
        return { success: false, error: 'Пользователь не найден' };
      }

      // Update password
      users[verification.email].password = simpleHash(newPassword);
      localStorage.setItem(USERS_KEY, JSON.stringify(users));

      // Clean up used token
      const tokensJson = localStorage.getItem(PASSWORD_RESET_KEY);
      if (tokensJson) {
        const tokens = JSON.parse(tokensJson);
        delete tokens[token];
        localStorage.setItem(PASSWORD_RESET_KEY, JSON.stringify(tokens));
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось сбросить пароль' };
    }
  },

  // Initialize admin user if no users exist - uses MockBackend for seed data
  initializeAdmin(): void {
    const usersJson = localStorage.getItem(USERS_KEY);
    const users = usersJson ? JSON.parse(usersJson) : {};

    const adminEmail = 'admin@alumnihub.edu';

    if (users[adminEmail]) {
      if (users[adminEmail].user.role !== 'Admin') {
        users[adminEmail].user.role = 'Admin';
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      }
      return;
    }

    const adminUser: User = {
      id: 'admin_001',
      email: adminEmail,
      name: 'Системный администратор',
      role: 'Admin',
      title: 'Platform Administrator',
      company: 'AlumniHub',
      createdAt: new Date(),
    };

    users[adminEmail] = {
      password: simpleHash('admin123'),
      user: adminUser,
    };

    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },
};

// Default export for backward compatibility
export default authService;