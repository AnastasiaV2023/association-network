import { useState } from 'react';
import { MentorRegistrationForm } from './MentorRegistrationForm';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { mentorService } from './services/mentorService';
import { GraduationCap, Users, Calendar, Star } from 'lucide-react';
import { MentorApplication } from './services/mentorService';

export function MentorRegistrationPage() {
  const [mentors, setMentors] = useState<MentorApplication[]>(() => 
    mentorService.getAllMentors()
  );

  const handleMentorRegistered = (newMentor: MentorApplication) => {
    setMentors(prev => [...prev, newMentor]);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Станьте ментором</h1>
          <p className="text-xl text-muted-foreground mb-6">
            Помогите начинающим специалистам найти свой путь в профессии
          </p>
          <MentorRegistrationForm onMentorRegistered={handleMentorRegistered} />
        </div>

        {/* Benefits */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Почему стоит стать ментором?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Развитие лидерских качеств</h3>
                <p className="text-sm text-muted-foreground">
                  Научитесь эффективно передавать знания и развивать других специалистов
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Гибкий график</h3>
                <p className="text-sm text-muted-foreground">
                  Вы сами определяете, когда и как часто проводить встречи с учениками
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary/10 rounded-full p-3 w-12 h-12 mx-auto mb-3 flex items-center justify-center">
                  <Star className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Расширение сети контактов</h3>
                <p className="text-sm text-muted-foreground">
                  Познакомьтесь с талантливыми специалистами и расширьте профессиональные связи
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Current Mentors */}
        {mentors.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Наши менторы</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6">
                {mentors.map((mentor) => (
                  <div key={mentor.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    <Avatar className="size-16">
                      <AvatarImage src={mentor.mentorAvatar} alt={mentor.mentorName} />
                      <AvatarFallback>{mentor.mentorName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{mentor.mentorName}</h3>
                          <p className="text-muted-foreground">{mentor.mentorTitle}</p>
                          <p className="text-sm text-muted-foreground">{mentor.mentorCompany}</p>
                        </div>
                        <Badge variant="secondary">
                          <GraduationCap className="size-3 mr-1" />
                          Ментор
                        </Badge>
                      </div>
                      
                      <p className="text-sm mb-3">{mentor.bio}</p>
                      
                      <div className="flex flex-wrap gap-2 mb-3">
                        {mentor.expertise.map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>👥 {mentor.mentees} учеников</span>
                        <span>📅 {mentor.availability}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}