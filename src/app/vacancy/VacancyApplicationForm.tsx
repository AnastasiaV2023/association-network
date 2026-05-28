import {
  Briefcase,
  Edit,
  FileText,
  Send,
  Trash2,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { toast } from "sonner";
import { Badge } from "../components/ui/badge";
import { Vacancy } from "./types";
import { vacancyApplicationService } from "./services/vacancyApplicationService";
import { useAppSelector } from "../store/hooks";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";

interface VacancyApplicationFormProps {
  vacancy: Vacancy;
  employerId?: string;
  onApplicationSubmitted?: () => void;
}

export function VacancyApplicationForm({
  vacancy,
  employerId,
  onApplicationSubmitted,
}: VacancyApplicationFormProps) {
  const { currentUser } = useAppSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const [formData, setFormData] = useState({
    coverLetter: "",
    resume: "",
    portfolio: "",
    expectedSalary: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Check if user already applied
  useEffect(() => {
    if (currentUser) {
      const userApplications =
        vacancyApplicationService.getApplicationsByApplicant(currentUser.id);
      const application = userApplications.find(
        (app) => app.vacancyId === vacancy.id,
      );
      setExistingApplication(application || null);

      if (application) {
        // Pre-fill form data for editing (for all statuses)
        setFormData({
          coverLetter: application.coverLetter || "",
          resume: application.resume || "",
          portfolio: application.portfolio || "",
          expectedSalary: application.expectedSalary || "",
        });
      }
    }
  }, [currentUser, vacancy.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      toast.error("Требуется авторизация для отклика на вакансию");
      return;
    }

    // Валидация
    const newErrors: Record<string, string> = {};
    
    if (!formData.coverLetter.trim()) {
      newErrors.coverLetter = 'Напишите сопроводительное письмо';
    }
    
    if (formData.resume && !isValidUrl(formData.resume)) {
      newErrors.resume = 'Введите корректную ссылку';
    }
    
    if (formData.portfolio && !isValidUrl(formData.portfolio)) {
      newErrors.portfolio = 'Введите корректную ссылку';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Пожалуйста, исправьте ошибки в форме');
      return;
    }
    
    setErrors({});

    setIsSubmitting(true);

    try {
      if (isEditing && existingApplication) {
        // Update existing application using new method
        const result = vacancyApplicationService.updateApplication(
          existingApplication.id,
          {
            coverLetter: formData.coverLetter,
            resume: formData.resume,
            portfolio: formData.portfolio,
            expectedSalary: formData.expectedSalary,
          },
        );

        if (result.success) {
          toast.success("Отклик успешно обновлен!");
          setIsOpen(false);
          setIsEditing(false);
          onApplicationSubmitted?.();
        } else {
          toast.error(result.error || "Не удалось обновить отклик");
        }
      } else {
        // Create new application
        const result = vacancyApplicationService.applyToVacancy({
          vacancyId: vacancy.id,
          vacancyTitle: vacancy.title,
          employerId: vacancy.userId || employerId,
          employerName: vacancy.postedBy,
          applicantId: currentUser.id,
          applicantName: currentUser.name,
          applicantEmail: currentUser.email,
          applicantAvatar: currentUser.avatar || "",
          coverLetter: formData.coverLetter,
          resume: formData.resume,
          portfolio: formData.portfolio,
          expectedSalary: formData.expectedSalary,
        });

        if (result.success) {
          toast.success("Ваш отклик успешно отправлен!");
          setIsOpen(false);
          onApplicationSubmitted?.();
        } else {
          toast.error(result.error || "Не удалось отправить отклик");
        }
      }
    } catch (error) {
      toast.error("Произошла ошибка при отправке отклика");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValidUrl = (url: string) => {
    if (!url.trim()) return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleDelete = () => {
    if (!existingApplication) return;

    const result = vacancyApplicationService.deleteApplication(
      existingApplication.id,
    );

    if (result.success) {
      toast.success("Отклик успешно удален");
      setShowDeleteDialog(false);
      setExistingApplication(null);
      setIsOpen(false);
      onApplicationSubmitted?.();
    } else {
      toast.error(result.error || "Не удалось удалить отклик");
    }
  };

  // Show application status but allow edit/delete for all statuses
  if (existingApplication) {
    const getStatusLabel = (status: string) => {
      switch (status) {
        case "accepted":
          return "Принято";
        case "rejected":
          return "Отклонено";
        default:
          return "Отклик отправлен";
      }
    };

    const getStatusColor = (status: string) => {
      switch (status) {
        case "accepted":
          return "bg-green-100 text-green-700";
        case "rejected":
          return "bg-emerald-100 text-emerald-700";
        default:
          return "bg-emerald-100 text-emerald-700";
      }
    };

    return (
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            setIsEditing(false);
          }
        }}
      >
        <DialogTrigger asChild>
          <Button variant="outline" className="flex-1">
            <FileText className="size-4 mr-2" />
            {getStatusLabel(existingApplication.status)}
            <Badge className={`ml-2 px-2 py-0.5 text-xs ${getStatusColor(existingApplication.status)}`}>
              {getStatusLabel(existingApplication.status)}
            </Badge>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-2xl p-6">
            <DialogTitle className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-emerald-500 flex items-center justify-center">
                <FileText className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl">
                  {isEditing ? "Редактирование отклика" : "Детали отклика"}
                </h2>
                <p className="text-sm text-muted-foreground font-normal">
                  {vacancy.title}
                </p>
              </div>
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Измените данные вашего отклика"
                : "Просмотрите детали вашего отклика"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            {/* Applicant Info */}
            <Card className="rounded-2xl">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="size-5" />
                  Ваша информация
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <Avatar className="size-12">
                    <AvatarImage
                      src={currentUser?.avatar}
                      alt={currentUser?.name}
                    />
                    <AvatarFallback>
                      {currentUser?.name
                        ?.split(" ")
                        .map((n) => n[0])
                        .join("") || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{currentUser?.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {currentUser?.email}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Application Details */}
            <Card className="rounded-2xl">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="size-5" />
                  Сопроводительное письмо
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <Textarea
                  placeholder="Расскажите, почему вы подходите для этой вакансии..."
                  value={formData.coverLetter}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      coverLetter: e.target.value,
                    }));
                    if (errors.coverLetter) setErrors({...errors, coverLetter: ''});
                  }}
                  rows={6}
                  className={`rounded-xl ${errors.coverLetter ? 'border-red-500' : ''}`}
                />
                {errors.coverLetter && <p className="text-red-500 text-xs mt-1">{errors.coverLetter}</p>}
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card className="rounded-2xl">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
                <CardTitle className="text-lg">
                  Дополнительная информация
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div>
                  <Label htmlFor="resume">Ссылка на резюме</Label>
                  <Input
                    id="resume"
                    placeholder="https://..."
                    value={formData.resume}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        resume: e.target.value,
                      }));
                      if (errors.resume) setErrors({...errors, resume: ''});
                    }}
                    className={`rounded-xl ${errors.resume ? 'border-red-500' : ''}`}
                  />
                  {errors.resume && <p className="text-red-500 text-xs mt-1">{errors.resume}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="portfolio">Портфолио</Label>
                    <Input
                      id="portfolio"
                      placeholder="https://..."
                      value={formData.portfolio}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          portfolio: e.target.value,
                        }));
                        if (errors.portfolio) setErrors({...errors, portfolio: ''});
                      }}
                      className={`rounded-xl ${errors.portfolio ? 'border-red-500' : ''}`}
                    />
                    {errors.portfolio && <p className="text-red-500 text-xs mt-1">{errors.portfolio}</p>}
                  </div>
                  <div>
                    <Label htmlFor="expectedSalary">Ожидаемая зарплата</Label>
                    <Input
                      id="expectedSalary"
                      placeholder="Например: 150 000 ₽"
                      value={formData.expectedSalary}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          expectedSalary: e.target.value,
                        }))
                      }
                      className="rounded-xl"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Info */}
            <Card className="rounded-2xl">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-t-xl">
                <CardTitle className="text-lg">Статус отклика</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Badge className={`${getStatusColor(existingApplication.status)}`}>
                    {getStatusLabel(existingApplication.status)}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    {existingApplication.appliedAt && formatDistanceToNow(new Date(existingApplication.appliedAt), { addSuffix: true, locale: ru })}
                  </span>
                </div>
                {existingApplication.statusNotes && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700">Заметки работодателя:</p>
                    <p className="text-sm text-gray-600">{existingApplication.statusNotes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              {existingApplication && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl"
                >
                  <Trash2 className="size-4 mr-2" />
                  Удалить отклик
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                className="flex-1 rounded-xl"
              >
                <X className="size-4 mr-2" />
                Закрыть
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl"
              >
                {isSubmitting ? (
                  "Отправка..."
                ) : (
                  <>
                    <Send className="size-4 mr-2" />
                    Сохранить изменения
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogContent className="rounded-3xl">
            <DialogHeader>
              <DialogTitle>Удаление отклика</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-gray-600">
                Вы уверены, что хотите удалить отклик на вакансию{" "}
                <strong>{vacancy.title}</strong>?
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Это действие нельзя отменить.
              </p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(false)}
                className="rounded-xl"
              >
                Отмена
              </Button>
              <Button
                onClick={handleDelete}
                variant="destructive"
                className="rounded-xl"
              >
                <Trash2 className="size-4 mr-2" />
                Удалить
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setIsEditing(false);
        }
      }}
    >
      <DialogTrigger asChild>
        {existingApplication && existingApplication.status === "pending" ? (
          <Button variant="outline" className="flex-1">
            <Edit className="size-4 mr-2" />
            Редактировать отклик
          </Button>
        ) : (
          <Button className="flex-1">
            <Briefcase className="size-4 mr-2" />
            Откликнуться
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div>
              <h2 className="text-xl">
                {isEditing ? "Редактирование отклика" : "Отклик на вакансию"}
              </h2>
              <p className="text-sm text-muted-foreground font-normal">
                {vacancy.title}
              </p>
            </div>
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Измените данные вашего отклика"
              : "Заполните форму ниже, чтобы подать заявку на эту вакансию"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Applicant Info */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="size-5" />
                Ваша информация
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <Avatar className="size-12">
                  <AvatarImage
                    src={currentUser?.avatar}
                    alt={currentUser?.name}
                  />
                  <AvatarFallback>
                    {currentUser?.name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("") || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{currentUser?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {currentUser?.email}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cover Letter */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="size-5" />
                Сопроводительное письмо *
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Расскажите, почему вы подходите для этой вакансии..."
                value={formData.coverLetter}
                onChange={(e) => {
                  setFormData((prev) => ({
                    ...prev,
                    coverLetter: e.target.value,
                  }));
                  if (errors.coverLetter) setErrors({...errors, coverLetter: ''});
                }}
                rows={6}
                className={`rounded-xl ${errors.coverLetter ? 'border-red-500' : ''}`}
              />
              {errors.coverLetter && <p className="text-red-500 text-xs mt-1">{errors.coverLetter}</p>}
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-lg">
                Дополнительная информация
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="resume">Ссылка на резюме</Label>
                <Input
                  id="resume"
                  placeholder="https://..."
                  value={formData.resume}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      resume: e.target.value,
                    }));
                    if (errors.resume) setErrors({...errors, resume: ''});
                  }}
                  className={`rounded-xl ${errors.resume ? 'border-red-500' : ''}`}
                />
                {errors.resume && <p className="text-red-500 text-xs mt-1">{errors.resume}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="portfolio">Портфолио</Label>
                  <Input
                    id="portfolio"
                    placeholder="https://..."
                    value={formData.portfolio}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        portfolio: e.target.value,
                      }));
                      if (errors.portfolio) setErrors({...errors, portfolio: ''});
                    }}
                    className={`rounded-xl ${errors.portfolio ? 'border-red-500' : ''}`}
                  />
                  {errors.portfolio && <p className="text-red-500 text-xs mt-1">{errors.portfolio}</p>}
                </div>
                <div>
                  <Label htmlFor="expectedSalary">Ожидаемая зарплата</Label>
                  <Input
                    id="expectedSalary"
                    placeholder="Например: 150 000 ₽"
                    value={formData.expectedSalary}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        expectedSalary: e.target.value,
                      }))
                    }
                    className="rounded-xl"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3">
            {existingApplication &&
              existingApplication.status === "pending" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowDeleteDialog(true)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl"
                >
                  <Trash2 className="size-4 mr-2" />
                  Удалить отклик
                </Button>
              )}
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1 rounded-xl"
            >
              <X className="size-4 mr-2" />
              Отмена
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500"
            >
              {isSubmitting ? (
                "Отправка..."
              ) : (
                <>
                  <Send className="size-4 mr-2" />
                  {isEditing ? "Сохранить изменения" : "Отправить отклик"}
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Удаление отклика</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Вы уверены, что хотите удалить отклик на вакансию{" "}
              <strong>{vacancy.title}</strong>?
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Это действие нельзя отменить.
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="rounded-xl"
            >
              Отмена
            </Button>
            <Button
              onClick={handleDelete}
              variant="destructive"
              className="rounded-xl"
            >
              <Trash2 className="size-4 mr-2" />
              Удалить
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}
