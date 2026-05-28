import { useState, useEffect, useCallback, useMemo } from 'react';
import { alumniService } from '../services/alumniService';
import { AlumniProfile, AlumniFiltersType } from '../types';

export function useAlumni(initialFilters?: AlumniFiltersType) {
  const [allAlumni, setAllAlumni] = useState<AlumniProfile[]>([]);
  const [filteredAlumni, setFilteredAlumni] = useState<AlumniProfile[]>([]);
  const [filters, setFilters] = useState<AlumniFiltersType>(initialFilters || {});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Загрузка всех данных
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [alumniRes] = await Promise.all([
        alumniService.getAll(),
      ]);
      
      if (alumniRes.success && alumniRes.data) {
        setAllAlumni(alumniRes.data);
        setFilteredAlumni(alumniRes.data);
      } else {
        setError(alumniRes.error || 'Не удалось загрузить данные');
      }
    } catch (err) {
      setError('Ошибка');
    } finally {
      setLoading(false);
    }
  }, []);

  // Применение фильтров
  const applyFilters = useCallback(async (newFilters: AlumniFiltersType) => {
    setLoading(true);
    setFilters(newFilters);
    
    try {
      const result = await alumniService.getFiltered(newFilters);
      if (result.success && result.data) {
        setFilteredAlumni(result.data);
      }
    } catch (err) {
      setError('Filter failed');
    } finally {
      setLoading(false);
    }
  }, []);

  // Сброс фильтров
  const resetFilters = useCallback(async () => {
    await applyFilters({});
  }, [applyFilters]);

  // Поиск
  const search = useCallback(async (query: string) => {
    setLoading(true);
    try {
      const result = await alumniService.search(query);
      if (result.success && result.data) {
        setFilteredAlumni(result.data);
        setFilters({ search: query });
      }
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  // Уникальные значения для фильтров
  const filterOptions = useMemo(() => {
    const locations = [...new Set(allAlumni.map(a => a.location))].sort();
    const companies = [...new Set(allAlumni.map(a => a.company))].sort();
    const graduationYears = [...new Set(allAlumni.map(a => a.graduationYear))].sort((a, b) => b - a);
    const classLetters = [...new Set(allAlumni.map(a => a.classLetter))].sort();
    
    return { locations, companies, graduationYears, classLetters };
  }, [allAlumni]);

  // Первоначальная загрузка
  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return {
    // Данные
    allAlumni,
    filteredAlumni,
    filters,
    loading,
    error,
    
    // Опции для фильтров
    filterOptions,
    
    // Действия
    setFilters: applyFilters,
    resetFilters,
    search,
    refresh: loadAll,
    
    // Утилиты
    totalCount: filteredAlumni.length,
    hasFilters: Object.keys(filters).some(key => {
      const value = filters[key as keyof AlumniFiltersType];
      return Array.isArray(value) ? value.length > 0 : !!value;
    }),
  };
}