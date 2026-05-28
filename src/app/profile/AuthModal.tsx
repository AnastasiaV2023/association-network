import { useState } from 'react';
import { Dialog, DialogContent } from '../components/ui/dialog';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { authService } from './services/auth';
import { Alert, AlertDescription } from '../components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { GraduationCap, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';

interface AuthModalProps {
  show: boolean;
  onClose: () => void;
  onAuthSuccess: () => void;
}

export function AuthModal({ show, onClose, onAuthSuccess }: AuthModalProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerYear, setRegisterYear] = useState('');
  const [registerMajor, setRegisterMajor] = useState('');
  const [registerClassLetter, setRegisterClassLetter] = useState<'А' | 'Б' | 'В' | 'Г' | 'Д' | 'Е' | 'Ё' | 'Ж' | 'З' | 'И' | 'Й' | 'К' | 'Л' | 'М' | 'Н' | 'О' | 'П' | 'Р' | 'С' | 'Т' | 'У' | 'Ф' | 'Х' | 'Ц' | 'Ч' | 'Ш' | 'Щ' | 'Ъ' | 'Ы' | 'Ь' | 'Э' | 'Ю' | 'Я'>('А');
  const [registerSchoolHelpStatus, setRegisterSchoolHelpStatus] = useState<'ready' | 'not_available'>('ready');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = authService.login(loginEmail, loginPassword);
    
    setLoading(false);
    
    if (result.success) {
      onAuthSuccess();
      onClose();
      setLoginEmail('');
      setLoginPassword('');
    } else {
      setError(result.error || 'Не удалось войти в систему. Попробуйте еще раз.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (registerPassword.length < 6) {
      setError('Минимум 6 символов');
      setLoading(false);
      return;
    }

    const result = authService.register(
      registerEmail,
      registerPassword,
      registerName,
      registerYear ? parseInt(registerYear) : undefined,
      registerMajor || undefined,
      registerClassLetter,
      registerSchoolHelpStatus
    );
    
    setLoading(false);
    
    if (result.success) {
      onAuthSuccess();
      onClose();
      setRegisterEmail('');
      setRegisterPassword('');
      setRegisterName('');
      setRegisterYear('');
      setRegisterMajor('');
      setRegisterClassLetter('А');
      setRegisterSchoolHelpStatus('ready');
    } else {
      setError(result.error || 'Регистрация не удалась. Попробуйте еще раз.');
    }
  };

  return (
    <Dialog open={show} onOpenChange={onClose} modal={true}>
      <DialogContent className="max-w-md rounded-2xl">
        <Card className="border-0 shadow-none">
          <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-full bg-emerald-500 flex items-center justify-center">
                <GraduationCap className="size-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg">Добро пожаловать в ассоциацию выпускников</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs">
                ⚠️ Прототип
              </AlertDescription>
            </Alert>

            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Вход</TabsTrigger>
                <TabsTrigger value="register">Регистрация</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="login-email">Почта</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="alumni@university.edu"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Пароль</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl" disabled={loading}>
                    {loading ? 'Загружается...' : 'Войти'}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    Введите пароль или зарегистрируйтесь
                  </p>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="register-name">Имя *</Label>
                    <Input
                      id="register-name"
                      type="text"
                      placeholder="John Doe"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-email">Почта *</Label>
                    <Input
                      id="register-email"
                      type="email"
                      placeholder="alumni@university.edu"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-password">Пароль * (мин. 6 символов)</Label>
                    <Input
                      id="register-password"
                      type="password"
                      placeholder=""
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      required
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-year">Год выпуска</Label>
                    <Input
                      id="register-year"
                      type="number"
                      placeholder="2020"
                      value={registerYear}
                      onChange={(e) => setRegisterYear(e.target.value)}
                      min="1950"
                      max="2030"
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-major">Специальность</Label>
                    <Input
                      id="register-major"
                      type="text"
                      placeholder="Компьютерные науки"
                      value={registerMajor}
                      onChange={(e) => setRegisterMajor(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="register-class-letter">Буква класса</Label>
                    <Select value={registerClassLetter} onValueChange={(value) => setRegisterClassLetter(value as typeof registerClassLetter)}>
                      <SelectTrigger className="rounded-xl">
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

                  <div className="space-y-2">
                    <Label htmlFor="register-school-help">Готовность помочь школе</Label>
                    <Select value={registerSchoolHelpStatus} onValueChange={(value: 'ready' | 'not_available') => setRegisterSchoolHelpStatus(value)}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue placeholder="Выберите статус" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ready">Готов помочь</SelectItem>
                        <SelectItem value="not_available">Недоступен</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl" disabled={loading}>
                    {loading ? 'Создается аккаунт...' : 'Создать аккаунт'}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}