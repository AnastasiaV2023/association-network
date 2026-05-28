import { useCallback } from 'react';
import { AlumniSearch } from './AlumniSearch';
import { AlumniFilters } from './AlumniFilters';
import { AlumniList } from './AlumniList';
import { useAlumni } from '../hooks/useAlumni';

interface AlumniDirectoryProps {
  onMessageAlumni?: (profileId: string) => void;
}

export function AlumniDirectory({ onMessageAlumni }: AlumniDirectoryProps) {
  const {
    filteredAlumni,
    filters,
    filterOptions,
    loading,
    totalCount,
    hasFilters,
    setFilters,
    resetFilters,
    search,
  } = useAlumni();

  const handleSearch = useCallback((query: string) => {
    search(query);
  }, [search]);

  const handleFilterChange = useCallback((newFilters: any) => {
    setFilters(newFilters);
  }, [setFilters]);

  return (
    <div className="space-y-6">
      {/* Search */}
      <AlumniSearch value={filters.search || ''} onChange={handleSearch} />

      {/* Filters - всегда видимы */}
      <AlumniFilters
        filters={filters}
        options={filterOptions}
        onFilterChange={handleFilterChange}
        onReset={resetFilters}
        hasActiveFilters={hasFilters}
        totalCount={totalCount}
      />

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        Найдено {totalCount} выпускников
      </p>

      {/* List */}
      <AlumniList 
        alumni={filteredAlumni} 
        loading={loading}
        onMessage={onMessageAlumni}
      />
    </div>
  );
}