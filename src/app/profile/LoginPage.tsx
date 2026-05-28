import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser } from '../store/authSlice';
import { authService } from './services/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Alert, AlertDescription } from '../components/ui/alert';
import { GraduationCap, AlertCircle, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'recovery'>('login');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    graduationYear: '',
    major: '',
  });
  const [error, setError] = useState('');

  // Восстановление пароля
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  // Get the return URL from location state, or default to feed
  const from = (location.state as any)?.from || '/feed';

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      window.scrollTo(0, 0);
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!loginData.email || !loginData.password) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    const result = authService.login(loginData.email, loginData.password);
    if (result.success && result.user) {
      dispatch(setUser(result.user));
      toast.success('С возвращением!');
      window.scrollTo(0, 0);
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Ошибка входа');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!registerData.name || !registerData.email || !registerData.password) {
      setError('Пожалуйста, заполните все обязательные поля');
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (registerData.password.length < 6) {
      setError('Пароль должен содержать не менее 6 символов');
      return;
    }

    const gradYear = registerData.graduationYear ? parseInt(registerData.graduationYear) : undefined;

    const result = authService.register(
      registerData.email,
      registerData.password,
      registerData.name,
      gradYear,
      registerData.major || undefined
    );

    if (result.success && result.user) {
      dispatch(setUser(result.user));
      toast.success('Аккаунт успешно создан!');
      window.scrollTo(0, 0);
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Ошибка регистрации');
    }
  };

  const handlePasswordRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setRecoveryLoading(true);

    if (!recoveryEmail) {
      setError('Пожалуйста, введите адрес электронной почты');
      setRecoveryLoading(false);
      return;
    }

    // Вызов реального сервиса восстановления пароля
    const result = authService.requestPasswordReset(recoveryEmail);
    
    if (result.success && result.token) {
      setRecoverySent(true);
      setResetToken(result.token);
      toast.success('Инструкции по восстановлению пароля отправлены на вашу почту');
    } else {
      setError(result.error || 'Не удалось отправить инструкции');
    }
    
    setRecoveryLoading(false);
  };

  return (
    <div className="min-h-[calc(100vh-300px)] flex items-center justify-center py-12">
      <Card className="w-full max-w-xl border-2 border-emerald-100/50 shadow-2xl shadow-emerald-500/10 rounded-3xl relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-400/10 to-teal-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-teal-400/10 to-emerald-400/10 rounded-full blur-3xl"></div>
        
        <CardHeader className="text-center space-y-6 relative z-10 pt-10">
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-3xl blur opacity-60"></div>
              <div className="relative size-24 rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-2xl">
                <GraduationCap className="size-14 text-white drop-shadow-lg" />
              </div>
            </div>
          </div>
          <div>
            <CardTitle className="text-4xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 bg-clip-text text-transparent font-bold">
              Ассоциация выпускников
            </CardTitle>
            <CardDescription className="text-base mt-3 text-gray-600">
              {from !== '/feed' && (
                <span className="text-emerald-600 font-semibold">
                  Авторизуйтесь
                </span>
              )}
              {from === '/feed'}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="relative z-10 pb-10">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'login' | 'register' | 'recovery')}>
            <TabsList className="grid w-full grid-cols-3 mb-8 bg-emerald-50 p-1.5 rounded-2xl">
              <TabsTrigger value="login" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-md font-semibold">Войти</TabsTrigger>
              <TabsTrigger value="register" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-md font-semibold">Регистрация</TabsTrigger>
              <TabsTrigger value="recovery" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-emerald-600 data-[state=active]:shadow-md font-semibold">Восстановить</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-6">
                {error && (
                  <Alert variant="destructive" className="rounded-2xl border-2">
                    <AlertCircle className="size-5" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-3">
                  <Label htmlFor="login-email" className="text-gray-700 font-semibold">Почта</Label>
                  <Input
                    id="login-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="login-password" className="text-gray-700 font-semibold">Пароль</Label>
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="••••••••"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 text-white font-semibold text-lg rounded-2xl transition-all"
                >
                  Войти
                </Button>

                <p className="text-sm text-center text-gray-600 pt-3">
                  Нет аккаунта?{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('register')}
                    className="text-emerald-600 hover:text-emerald-700 font-bold hover:underline"
                  >
                    Зарегистрируйтесь
                  </button>
                </p>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-5">
                {error && (
                  <Alert variant="destructive" className="rounded-2xl border-2">
                    <AlertCircle className="size-5" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-3">
                  <Label htmlFor="register-name" className="text-gray-700 font-semibold">Имя *</Label>
                  <Input
                    id="register-name"
                    type="text"
                    placeholder="Иван Петров"
                    value={registerData.name}
                    onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                    className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="register-email" className="text-gray-700 font-semibold">Почта *</Label>
                  <Input
                    id="register-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <Label htmlFor="register-year" className="text-gray-700 font-semibold">Год выпуска</Label>
                    <Input
                      id="register-year"
                      type="number"
                      placeholder="2020"
                      value={registerData.graduationYear}
                      onChange={(e) => setRegisterData({ ...registerData, graduationYear: e.target.value })}
                      className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="register-major" className="text-gray-700 font-semibold">Специальность</Label>
                    <Input
                      id="register-major"
                      type="text"
                      placeholder="Прикладная информатика"
                      value={registerData.major}
                      onChange={(e) => setRegisterData({ ...registerData, major: e.target.value })}
                      className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="register-password" className="text-gray-700 font-semibold">Пароль *</Label>
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="••••••••"
                    value={registerData.password}
                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                    className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="register-confirm" className="text-gray-700 font-semibold">Подтвердить пароль *</Label>
                  <Input
                    id="register-confirm"
                    type="password"
                    placeholder=""
                    value={registerData.confirmPassword}
                    onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                    className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-14 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 text-white font-semibold text-lg rounded-2xl transition-all"
                >
                  Создать аккаунт
                </Button>

                <p className="text-sm text-center text-gray-600 pt-3">
                  Уже есть аккаунт?{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('login')}
                    className="text-emerald-600 hover:text-emerald-700 font-bold hover:underline"
                  >
                    Войти
                  </button>
                </p>
              </form>
            </TabsContent>

            <TabsContent value="recovery">
              {recoverySent ? (
                <div className="text-center py-8 space-y-4">
                  <div className="flex justify-center">
                    <div className="size-16 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle className="size-10 text-green-500" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800">Проверьте почту</h3>
                  <p className="text-gray-600">
                    Мы отправили инструкции по восстановлению пароля на адрес <strong>{recoveryEmail}</strong>
                  </p>
                  
                  {/* Demo: показываем ссылку для тестирования */}
                  {resetToken && (
                    <div className="mt-4 p-4 bg-emerald-50 rounded-xl text-left">
                      <p className="text-sm font-semibold text-emerald-700 mb-2">Демо-ссылка для тестирования:</p>
                      <a 
                        href={`/reset-password?token=${resetToken}`}
                        className="text-sm text-emerald-600 hover:text-emerald-800 hover:underline break-all"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/reset-password?token=${resetToken}`);
                        }}
                      >
                        /reset-password?token={resetToken}
                      </a>
                      <p className="text-xs text-emerald-500 mt-2">В реальном приложении эта ссылка пришла бы на email</p>
                    </div>
                  )}
                  
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRecoverySent(false);
                      setRecoveryEmail('');
                      setResetToken('');
                      setActiveTab('login');
                    }}
                    className="mt-4 rounded-xl"
                  >
                    <ArrowLeft className="size-4 mr-2" />
                    Вернуться к входу
                  </Button>
                </div>
              ) : (
                <form onSubmit={handlePasswordRecovery} className="space-y-6">
                  {error && (
                    <Alert variant="destructive" className="rounded-2xl border-2">
                      <AlertCircle className="size-5" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center size-16 rounded-full bg-emerald-100 mb-4">
                      <Mail className="size-8 text-emerald-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">Забыли пароль?</h3>
                    <p className="text-gray-600 text-sm mt-2">
                      Введите адрес электронной почты, и мы отправим вам инструкции по восстановлению пароля
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="recovery-email" className="text-gray-700 font-semibold">Почта</Label>
                    <Input
                      id="recovery-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                      className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={recoveryLoading}
                    className="w-full h-14 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 text-white font-semibold text-lg rounded-2xl transition-all"
                  >
                    {recoveryLoading ? 'Отправка...' : 'Отправить инструкции'}
                  </Button>

                  <p className="text-sm text-center text-gray-600 pt-3">
                    Вспомнили пароль?{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('login')}
                      className="text-emerald-600 hover:text-emerald-700 font-bold hover:underline"
                    >
                      Войти
                    </button>
                  </p>
                </form>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}