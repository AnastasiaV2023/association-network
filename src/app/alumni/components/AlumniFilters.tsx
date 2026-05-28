import { Button } from '../../components/ui/button';
import { MultiSelect } from '../../components/ui/multi-select';
import { X } from 'lucide-react';
import { AlumniFiltersType, ClassLetter } from '../types';

interface AlumniFiltersProps {
  filters: AlumniFiltersType;
  options: {
    locations: string[];
    companies: string[];
    graduationYears: number[];
    classLetters: ClassLetter[];
  };
  onFilterChange: (filters: AlumniFiltersType) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  totalCount: number;
}

const schoolHelpOptions = [
  { value: 'ready', label: 'Готов помочь' },
  { value: 'not_available', label: 'Недоступен' },
];

const classLetterOptions = (letters: ClassLetter[]) => 
  letters.map(letter => ({ value: letter, label: `Класс ${letter}` }));

export function AlumniFilters({ 
  filters, 
  options, 
  onFilterChange, 
  onReset, 
  hasActiveFilters, 
  totalCount 
}: AlumniFiltersProps) {
  
  const updateFilter = <K extends keyof AlumniFiltersType>(key: K, value: AlumniFiltersType[K]) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Город */}
        <MultiSelect
          options={options.locations.map(l => ({ value: l, label: l }))}
          selected={filters.locations || []}
          onChange={(val) => updateFilter('locations', val)}
          placeholder="Город"
        />

        {/* Компания */}
        <MultiSelect
          options={options.companies.map(c => ({ value: c, label: c }))}
          selected={filters.companies || []}
          onChange={(val) => updateFilter('companies', val)}
          placeholder="Компания"
        />

        {/* Год выпуска */}
        <MultiSelect
          options={options.graduationYears.map(y => ({ value: y.toString(), label: `Выпуск ${y}` }))}
          selected={filters.graduationYears?.map(y => y.toString()) || []}
          onChange={(val) => updateFilter('graduationYears', val.map(v => parseInt(v)))}
          placeholder="Год выпуска"
        />

        {/* Класс */}
        <MultiSelect
          options={classLetterOptions(options.classLetters)}
          selected={filters.classLetters?.map(l => l) || []}
          onChange={(val) => updateFilter('classLetters', val as ClassLetter[])}
          placeholder="Класс"
        />

        {/* Статус ментора */}
        <div className="flex items-center gap-2">
          <Button
            variant={filters.isMentor === true ? 'default' : 'outline'}
            size="sm"
            onClick={() => updateFilter('isMentor', filters.isMentor === true ? null : true)}
            className="flex-1"
          >
            Только менторы
          </Button>
          {filters.isMentor !== null && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => updateFilter('isMentor', null)}
            >
              <X className="size-4" />
            </Button>
          )}
        </div>

        {/* Помощь школе */}
        <MultiSelect
          options={schoolHelpOptions}
          selected={filters.schoolHelpStatus || []}
          onChange={(val) => updateFilter('schoolHelpStatus', val as any[])}
          placeholder="Помощь школе"
        />
      </div>

      {hasActiveFilters && (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X className="size-4 mr-1" />
            Очистить фильтры
          </Button>
          <span className="text-sm text-muted-foreground">
            {totalCount} результатов
          </span>
        </div>
      )}
    </div>
  );
}