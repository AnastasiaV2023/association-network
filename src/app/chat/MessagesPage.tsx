import { ChatInterface } from '../chat/ChatInterface';
import { useLocation } from 'react-router';

export function MessagesPage() {
  const location = useLocation();
  const alumniId = (location.state as any)?.alumniId;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Сообщения</h2>
        <p className="text-muted-foreground mb-6">
          Найдите собеседников.
        </p>
      </div>
      <ChatInterface selectedAlumniId={alumniId} />
    </div>
  );
}
