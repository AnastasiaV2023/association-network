import { Input } from '../../components/ui/input';
import { Search, X } from 'lucide-react';
import { Button } from '../../components/ui/button';

interface AlumniSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function AlumniSearch({ value, onChange, placeholder = "Ищите по имени, должности, компании или навыкам..." }: AlumniSearchProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-10 pr-10 rounded-xl placeholder:text-emerald-700 placeholder:font-medium"
      />
      {value && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
          onClick={() => onChange('')}
        >
          <X className="size-3" />
        </Button>
      )}
    </div>
  );
}