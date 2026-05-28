export type ClassLetter = 
  | 'А' | 'Б' | 'В' | 'Г' | 'Д' | 'Е' | 'Ё' | 'Ж' | 'З' | 'И' | 'Й' | 'К' | 'Л' | 'М'
  | 'Н' | 'О' | 'П' | 'Р' | 'С' | 'Т' | 'У' | 'Ф' | 'Х' | 'Ц' | 'Ч' | 'Ш' | 'Щ'
  | 'Ъ' | 'Ы' | 'Ь' | 'Э' | 'Ю' | 'Я';

export type SchoolHelpStatus = 'ready' | 'not_available';

export interface AlumniProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  title: string;
  company: string;
  location: string;
  graduationYear: number;
  major: string;
  classLetter: ClassLetter;
  bio: string;
  skills: string[];
  interests: string[];
  isMentor: boolean;
  schoolHelpStatus?: SchoolHelpStatus;
}

export interface AlumniFiltersType {
  search?: string;
  graduationYears?: number[];
  companies?: string[];
  locations?: string[];
  skills?: string[];
  classLetters?: ClassLetter[];
  isMentor?: boolean | null;
  schoolHelpStatus?: SchoolHelpStatus[];
}