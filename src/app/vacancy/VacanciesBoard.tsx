import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Vacancy } from './types';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { VacancyApplicationForm } from './VacancyApplicationForm';
import { vacancyApplicationService } from './services/vacancyApplicationService';
import { useAppSelector } from '../store/hooks';
import { MapPin, DollarSign, Clock, Users } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';

interface VacanciesBoardProps {
  vacancies: Vacancy[];
  onApplicationSubmitted?: () => void;
  searchQuery?: string;
  selectedTypes?: string[];
  selectedLocations?: string[];
}

export function VacanciesBoard({ 
  vacancies, 
  onApplicationSubmitted,
  searchQuery = '',
  selectedTypes = [],
  selectedLocations = []
}: VacanciesBoardProps) {
  const navigate = useNavigate();
  const { currentUser } = useAppSelector((state) => state.auth);
  const [applicationCounts, setApplicationCounts] = useState<Record<string, number>>({});

  // Уникальные значения для фильтров
  const uniqueTypes = useMemo(() => 
    [...new Set(vacancies.map(v => v.type))], 
    [vacancies]
  );
  
  const uniqueLocations = useMemo(() => 
    [...new Set(vacancies.map(v => v.location))].sort(),
    [vacancies]
  );

  // Отфильтрованные вакансии
  const filteredVacancies = useMemo(() => {
    return vacancies.filter(vacancy => {
      // Поиск по названию или компании
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = !searchQuery || 
        vacancy.title.toLowerCase().includes(searchLower) ||
        vacancy.company.toLowerCase().includes(searchLower);

      // Фильтр по типу
      const matchesType = selectedTypes.length === 0 || selectedTypes.includes(vacancy.type);

      // Фильтр по локации
      const matchesLocation = selectedLocations.length === 0 || selectedLocations.includes(vacancy.location);

      return matchesSearch && matchesType && matchesLocation;
    });
  }, [vacancies, searchQuery, selectedTypes, selectedLocations]);

  // Сброс всех фильтров
  const hasActiveFilters = searchQuery || selectedTypes.length > 0 || selectedLocations.length > 0;

  // Обработка отклика на вакансию с проверкой авторизации
  const handleApply = (_vacancyId: string) => {
    if (!currentUser) {
      navigate('/login', { state: { from: window.location.pathname } });
      toast.error('Войдите, чтобы откликнуться на вакансию');
      return;
    }
    // Открываем форму (через state или проп)
  };

  useEffect(() => {
    const counts: Record<string, number> = {};
    vacancies.forEach(vacancy => {
      counts[vacancy.id] = vacancyApplicationService.getApplicationsByVacancy(vacancy.id).length;
    });
    setApplicationCounts(counts);
  }, [vacancies]);

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Полная занятость':
        return 'default';
      case 'Проектная работа':
        return 'secondary';
      case 'Стажировка':
        return 'outline';
      default:
        return 'default';
    }
  };

  const getStatusBadge = (vacancy: any) => {
    const status = vacancy.status;
    switch (status) {
      case 'pending':
        return <Badge className="bg-gray-100 text-gray-700">На рассмотрении</Badge>;
      case 'rejected':
        return <Badge className="bg-emerald-100 text-emerald-700">Отклонена</Badge>;
      default:
        return null;
    }
  };

  // Проверяем, является ли вакансия пользовательской (имеет поле status)
  const isUserVacancy = (vacancy: any) => {
    return vacancy.status !== undefined;
  };

  return (
    <div className="space-y-6">
      {/* Список вакансий */}
      {filteredVacancies.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-lg">Вакансии не найдены</p>
          <p className="text-sm">Попробуйте изменить параметры фильтра</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredVacancies.map((vacancy) => (
          <Card key={vacancy.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{vacancy.title}</h3>
                      <p className="text-sm text-muted-foreground">{vacancy.company}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge variant={getTypeColor(vacancy.type)}>{vacancy.type}</Badge>
                      {isUserVacancy(vacancy) && getStatusBadge(vacancy)}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4" />
                  <span>{vacancy.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="size-4" />
                  <span>{vacancy.salary}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-4" />
                  <span>Опубликовано {vacancy.postedDate && !isNaN(new Date(vacancy.postedDate).getTime()) ? formatDistanceToNow(new Date(vacancy.postedDate), { addSuffix: true, locale: ru }) : 'недавно'}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Users className="size-4" />
                  <span>{applicationCounts[vacancy.id] || 0} откликов</span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2">
                {vacancy.description}
              </p>

              <div className="flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex-1">
                      Подробнее
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-3">
                        <div>
                          <h2>{vacancy.title}</h2>
                          <p className="text-sm text-muted-foreground font-normal">{vacancy.company}</p>
                        </div>
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6">
                      <div className="flex flex-wrap gap-2">
                        <Badge variant={getTypeColor(vacancy.type)}>{vacancy.type}</Badge>
                        <Badge variant="outline" className="gap-1">
                          <MapPin className="size-3" />
                          {vacancy.location}
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          {vacancy.salary}
                        </Badge>
                        <Badge variant="outline" className="gap-1">
                          <Users className="size-3" />
                          {applicationCounts[vacancy.id] || 0} откликов
                        </Badge>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">Описание вакансии</h3>
                        <p className="text-sm text-muted-foreground">{vacancy.description}</p>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">Требования</h3>
                        <ul className="space-y-1">
                          {vacancy.requirements.map((req, index) => (
                            <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-primary mt-1">•</span>
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div>Вакансия размещена {vacancy.postedBy}</div>
                        <div>•</div>
                        <div>{applicationCounts[vacancy.id] || 0} откликов</div>
                      </div>

                      {currentUser ? (
                        <VacancyApplicationForm 
                          vacancy={vacancy} 
                          employerId={vacancy.userId}
                          onApplicationSubmitted={onApplicationSubmitted}
                        />
                      ) : (
                        <Button 
                          onClick={() => handleApply(vacancy.id)}
                          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500"
                        >
                          Войти, чтобы откликнуться
                        </Button>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
                
                {currentUser ? (
                  <VacancyApplicationForm 
                    vacancy={vacancy} 
                    employerId={vacancy.userId}
                    onApplicationSubmitted={onApplicationSubmitted}
                  />
                ) : (
                  <Button 
                    onClick={() => handleApply(vacancy.id)}
                    className="bg-gradient-to-r from-emerald-500 to-teal-500"
                  >
                    Откликнуться
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      )}
    </div>
  );
}