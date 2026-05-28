import { useNavigate } from 'react-router';
import { AlumniDirectory } from './components/AlumniDirectory';

export function DirectoryPage() {
  const navigate = useNavigate();

  const handleMessageAlumni = (alumniId: string) => {
    navigate('/messages', { state: { alumniId } });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Ассоциация выпускников</h2>
        <p className="text-muted-foreground">
          Найдите однокурсников, менторов и партнеров для сотрудничества
        </p>
      </div>
      
      <AlumniDirectory onMessageAlumni={handleMessageAlumni} />
    </div>
  );
}