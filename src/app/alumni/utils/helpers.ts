import { AlumniProfile } from '../types';

// Получение инициалов
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Группировка выпускников по году выпуска
export const groupByGraduationYear = (alumni: AlumniProfile[]): Record<number, AlumniProfile[]> => {
  const grouped: Record<number, AlumniProfile[]> = {};
  alumni.forEach(alum => {
    if (!grouped[alum.graduationYear]) {
      grouped[alum.graduationYear] = [];
    }
    grouped[alum.graduationYear].push(alum);
  });
  return grouped;
};

// Фильтрация дубликатов
export const deduplicateAlumni = (alumni: AlumniProfile[]): AlumniProfile[] => {
  const seen = new Set<string>();
  return alumni.filter(alum => {
    if (seen.has(alum.id)) return false;
    seen.add(alum.id);
    return true;
  });
};

// Сортировка по имени
export const sortByName = (alumni: AlumniProfile[], ascending: boolean = true): AlumniProfile[] => {
  return [...alumni].sort((a, b) => {
    const comparison = a.name.localeCompare(b.name);
    return ascending ? comparison : -comparison;
  });
};

// Сортировка по году (новые первыми)
export const sortByYear = (alumni: AlumniProfile[], ascending: boolean = false): AlumniProfile[] => {
  return [...alumni].sort((a, b) => {
    const comparison = a.graduationYear - b.graduationYear;
    return ascending ? comparison : -comparison;
  });
};