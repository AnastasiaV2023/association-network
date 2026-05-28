import { ProfileCard } from '../../profile/ProfileCard';
import { AlumniProfile } from '../types';

interface AlumniListProps {
  alumni: AlumniProfile[];
  loading?: boolean;
  onMessage?: (profileId: string) => void;
}

export function AlumniList({ alumni, loading, onMessage }: AlumniListProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (alumni.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Выпускники не найдены</p>
        <p className="text-sm text-muted-foreground mt-1">Попробуйте изменить параметры поиска</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {alumni.map(profile => (
        <ProfileCard 
          key={profile.id} 
          profile={profile} 
          onMessage={onMessage}
        />
      ))}
    </div>
  );
}