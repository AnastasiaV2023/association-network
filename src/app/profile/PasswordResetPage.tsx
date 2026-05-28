import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { authService } from './services/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Alert, AlertDescription } from '../components/ui/alert';
import { GraduationCap, AlertCircle, CheckCircle, Lock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export function PasswordResetPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isVerifying, setIsVerifying] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  // Verify token on mount
  useEffect(() => {
    if (!token) {
      setError('Недействительная ссылка для сброса пароля');
      setIsVerifying(false);
      return;
    }

    const result = authService.verifyResetToken(token);
    if (result.success) {
      setIsValid(true);
    } else {
      setError(result.error || 'Недействительная ссылка');
    }
    setIsVerifying(false);
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!newPassword || !confirmPassword) {
      setError('Пожалуйста, заполните все поля');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (newPassword.length < 6) {
      setError('Пароль должен содержать не менее 6 символов');
      return;
    }

    if (!token) {
      setError('Недействительная ссылка');
      return;
    }

    setIsSubmitting(true);

    const result = authService.resetPassword(token, newPassword);
    
    if (result.success) {
      setIsSuccess(true);
      toast.success('Пароль успешно изменен!');
    } else {
      setError(result.error || 'Не удалось сбросить пароль');
    }

    setIsSubmitting(false);
  };

  if (isVerifying) {
    return (
      <div className="min-h-[calc(100vh-300px)] flex items-center justify-center py-12">
        <Card className="w-full max-w-md rounded-3xl">
          <CardContent className="pt-10 pb-10 text-center">
            <div className="animate-pulse">
              <div className="size-16 rounded-full bg-emerald-100 mx-auto mb-4 flex items-center justify-center">
                <Lock className="size-8 text-emerald-600" />
              </div>
              <p className="text-gray-600">Проверка ссылки...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-[calc(100vh-300px)] flex items-center justify-center py-12">
        <Card className="w-full max-w-md border-2 border-emerald-100/50 shadow-2xl shadow-emerald-500/10 rounded-3xl">
          <CardContent className="pt-10 pb-10 text-center space-y-4">
            <div className="size-16 rounded-full bg-green-100 mx-auto flex items-center justify-center">
              <CheckCircle className="size-10 text-green-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Пароль изменен!</h3>
            <p className="text-gray-600">
              Ваш пароль успешно обновлен. Теперь вы можете войти с новым паролем.
            </p>
            <Button
              onClick={() => navigate('/login')}
              className="w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 rounded-xl"
            >
              <ArrowLeft className="size-4 mr-2" />
              Вернуться к входу
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isValid) {
    return (
      <div className="min-h-[calc(100vh-300px)] flex items-center justify-center py-12">
        <Card className="w-full max-w-md border-2 border-red-100/50 shadow-2xl rounded-3xl">
          <CardContent className="pt-10 pb-10 text-center space-y-4">
            <div className="size-16 rounded-full bg-red-100 mx-auto flex items-center justify-center">
              <AlertCircle className="size-10 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Ошибка</h3>
            <Alert variant="destructive" className="rounded-2xl">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
            <Button
              onClick={() => navigate('/login')}
              variant="outline"
              className="w-full rounded-xl"
            >
              <ArrowLeft className="size-4 mr-2" />
              Вернуться к входу
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-300px)] flex items-center justify-center py-12">
      <Card className="w-full max-w-md border-2 border-emerald-100/50 shadow-2xl shadow-emerald-500/10 rounded-3xl relative overflow-hidden">
        {/* Decorative background */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-emerald-400/10 to-teal-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-teal-400/10 to-emerald-400/10 rounded-full blur-3xl"></div>

        <CardHeader className="text-center space-y-4 relative z-10 pt-10">
          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 rounded-3xl blur opacity-60"></div>
              <div className="relative size-20 rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 flex items-center justify-center shadow-2xl">
                <GraduationCap className="size-10 text-white drop-shadow-lg" />
              </div>
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 bg-clip-text text-transparent font-bold">
              Сброс пароля
            </CardTitle>
            <CardDescription className="text-base mt-2 text-gray-600">
              Введите новый пароль для вашего аккаунта
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="relative z-10 pb-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <Alert variant="destructive" className="rounded-2xl border-2">
                <AlertCircle className="size-5" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-3">
              <Label htmlFor="new-password" className="text-gray-700 font-semibold">
                Новый пароль
              </Label>
              <Input
                id="new-password"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="confirm-password" className="text-gray-700 font-semibold">
                Подтвердите пароль
              </Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-12 border-2 border-emerald-100/50 focus:border-emerald-400 rounded-xl transition-all"
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:via-teal-600 hover:to-emerald-700 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 text-white font-semibold text-lg rounded-2xl transition-all"
            >
              {isSubmitting ? 'Сохранение...' : 'Сохранить новый пароль'}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/login')}
              className="w-full rounded-xl"
            >
              <ArrowLeft className="size-4 mr-2" />
              Отмена
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
