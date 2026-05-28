// vacancyService.ts - Сервис для управления вакансиями работодателей
import { VacancyWithStatus } from '../types';

const STORAGE_KEY = 'alumni_vacancies';

export interface CreateVacancyDto {
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  requirements: string[];
  contactEmail: string;
  contactPhone?: string;
  applicationDeadline?: Date;
  employerId: string;
  employerName: string;
  postedBy: string;
}

export interface UpdateVacancyDto extends Partial<CreateVacancyDto> {
  id: string;
}

export interface VacancyResult {
  success: boolean;
  vacancy?: VacancyWithStatus;
  vacancies?: VacancyWithStatus[];
  error?: string;
}

class VacancyService {
  // Получить все вакансии текущего работодателя
  getVacanciesByEmployer(employerId: string): VacancyWithStatus[] {
    try {
      const vacancies = this.getAllVacancies();
      return vacancies.filter(v => v.employerId === employerId);
    } catch (error) {
      console.error('Ошибка при получении вакансий:', error);
      return [];
    }
  }

  // Получить вакансию по ID
  getVacancyById(vacancyId: string): VacancyWithStatus | undefined {
    try {
      const vacancies = this.getAllVacancies();
      return vacancies.find(v => v.id === vacancyId);
    } catch (error) {
      console.error('Ошибка при получении вакансии:', error);
      return undefined;
    }
  }

  // Создать новую вакансию (на модерацию)
  createVacancy(dto: CreateVacancyDto): VacancyResult {
    try {
      
      if (!dto.employerId) {
        console.error('employerId is missing!');
        return { success: false, error: 'Не указан ID работодателя' };
      }
      
      const vacancies = this.getAllVacancies();
      const newVacancy: VacancyWithStatus = {
        id: `vac_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: dto.title,
        company: dto.company,
        location: dto.location,
        type: dto.type,
        salary: dto.salary,
        description: dto.description,
        requirements: dto.requirements,
        postedBy: dto.postedBy,
        postedDate: new Date(),
        applicants: 0,
        contactEmail: dto.contactEmail,
        contactPhone: dto.contactPhone,
        applicationDeadline: dto.applicationDeadline,
        employerId: dto.employerId,
        employerName: dto.employerName,
        status: 'pending',
        submittedAt: new Date()
      };

      vacancies.push(newVacancy);
      this.saveVacancies(vacancies);

      return { success: true, vacancy: newVacancy };
    } catch (error) {
      console.error('Ошибка при создании вакансии:', error);
      return { success: false, error: 'Не удалось создать вакансию' };
    }
  }

  // Обновить вакансию
  updateVacancy(dto: UpdateVacancyDto): VacancyResult {
    try {
      
      const vacancies = this.getAllVacancies();
      const index = vacancies.findIndex(v => v.id === dto.id);

      if (index === -1) {
        return { success: false, error: 'Вакансия не найдена' };
      }

      const updatedVacancy: VacancyWithStatus = {
        ...vacancies[index],
        ...dto,
        status: 'pending' // Сброс статуса на модерацию при изменении
      };

      vacancies[index] = updatedVacancy;
      this.saveVacancies(vacancies);

      return { success: true, vacancy: updatedVacancy };
    } catch (error) {
      console.error('Ошибка при обновлении вакансии:', error);
      return { success: false, error: 'Не удалось обновить вакансию' };
    }
  }

  // Удалить вакансию
  deleteVacancy(vacancyId: string): VacancyResult {
    try {
      const vacancies = this.getAllVacancies();
      const index = vacancies.findIndex(v => v.id === vacancyId);

      if (index === -1) {
        return { success: false, error: 'Вакансия не найдена' };
      }

      vacancies.splice(index, 1);
      this.saveVacancies(vacancies);

      return { success: true };
    } catch (error) {
      console.error('Ошибка при удалении вакансии:', error);
      return { success: false, error: 'Не удалось удалить вакансию' };
    }
  }

  // Одобрить вакансию (для админа)
  approveVacancy(vacancyId: string): VacancyResult {
    try {
      const vacancies = this.getAllVacancies();
      const index = vacancies.findIndex(v => v.id === vacancyId);

      if (index === -1) {
        return { success: false, error: 'Вакансия не найдена' };
      }

      vacancies[index].status = 'approved';
      vacancies[index].approvedAt = new Date();
      this.saveVacancies(vacancies);

      return { success: true, vacancy: vacancies[index] };
    } catch (error) {
      console.error('Ошибка при одобрении вакансии:', error);
      return { success: false, error: 'Не удалось одобрить вакансию' };
    }
  }

  // Отклонить вакансию (для админа)
  rejectVacancy(vacancyId: string, reason: string): VacancyResult {
    try {
      const vacancies = this.getAllVacancies();
      const index = vacancies.findIndex(v => v.id === vacancyId);

      if (index === -1) {
        return { success: false, error: 'Вакансия не найдена' };
      }

      vacancies[index].status = 'rejected';
      vacancies[index].rejectedAt = new Date();
      vacancies[index].rejectionReason = reason;
      this.saveVacancies(vacancies);

      return { success: true, vacancy: vacancies[index] };
    } catch (error) {
      console.error('Ошибка при отклонении вакансии:', error);
      return { success: false, error: 'Не удалось отклонить вакансию' };
    }
  }

  // Получить все одобренные вакансии (для отображения)
  getApprovedVacancies(): VacancyWithStatus[] {
    try {
      const vacancies = this.getAllVacancies();
      return vacancies.filter(v => v.status === 'approved');
    } catch (error) {
      console.error('Ошибка при получении одобренных вакансий:', error);
      return [];
    }
  }

  // Получить все вакансии на модерации (для админа)
  getPendingVacancies(): VacancyWithStatus[] {
    try {
      const vacancies = this.getAllVacancies();
      return vacancies.filter(v => v.status === 'pending');
    } catch (error) {
      console.error('Ошибка при получении вакансий на модерации:', error);
      return [];
    }
  }

  // Внутренние методы
  private getAllVacancies(): VacancyWithStatus[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const vacancies = JSON.parse(stored);
    // Конвертируем строки дат обратно в Date объекты
    return vacancies.map((v: any) => ({
      ...v,
      postedDate: new Date(v.postedDate),
      submittedAt: v.submittedAt ? new Date(v.submittedAt) : undefined,
      approvedAt: v.approvedAt ? new Date(v.approvedAt) : undefined,
      rejectedAt: v.rejectedAt ? new Date(v.rejectedAt) : undefined,
      applicationDeadline: v.applicationDeadline ? new Date(v.applicationDeadline) : undefined
    }));
  }

  private saveVacancies(vacancies: VacancyWithStatus[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vacancies));
  }
}

export const vacancyService = new VacancyService();
