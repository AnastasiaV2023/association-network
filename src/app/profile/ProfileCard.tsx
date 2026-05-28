import { useState } from 'react';
import { AlumniProfile } from '../../app/alumni/types';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { MapPin, Briefcase, GraduationCap, MessageSquare, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

interface ProfileCardProps {
  profile: AlumniProfile;
  onMessage?: (profileId: string) => void;
}

export function ProfileCard({ profile, onMessage }: ProfileCardProps) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setIsProfileOpen(true)}>
        <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-4">
          <Avatar className="size-16">
            <AvatarImage src={profile.avatar} alt={profile.name} />
            <AvatarFallback>{profile.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold">{profile.name}</h3>
                <p className="text-sm text-semibold-700">{profile.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-sm text-semibold-700 mt-1">
              <Briefcase className="size-3" />
              <span>{profile.company}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-semibold-700 line-clamp-2">{profile.bio}</p>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="size-4 text-semibold-700" />
              <span>{profile.location}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <GraduationCap className="size-4 text-semibold-700" />
              <span>{profile.major} • Класс {profile.classLetter} • {profile.graduationYear}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {profile.skills.slice(0, 3).map((skill) => (
              <Badge key={skill} variant="outline" className="text-xs">
                {skill}
              </Badge>
            ))}
            {profile.skills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{profile.skills.length - 3} ещё
              </Badge>
            )}
          </div>

          <Button 
            onClick={(e) => {
              e.stopPropagation();
              onMessage?.(profile.id);
            }} 
            className="w-full" 
            variant="outline"
          >
            <MessageSquare className="size-4 mr-2" />
            Написать
          </Button>
        </CardContent>
      </Card>

      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <DialogTitle className="text-xl font-bold">{profile.name}</DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsProfileOpen(false)}
                className="rounded-full"
              >
                <X className="size-4" />
              </Button>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Avatar and Basic Info */}
            <div className="flex items-start gap-6">
              <Avatar className="size-24">
                <AvatarImage src={profile.avatar} alt={profile.name} />
                <AvatarFallback className="text-2xl bg-semibold-500 text-white font-bold">
                  {profile.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-xl font-bold">{profile.name}</h3>
                  {profile.isMentor && (
                    <Badge className="bg-semibold-100 text-semibold-700">
                      <GraduationCap className="size-3 mr-1" />
                      Ментор
                    </Badge>
                  )}
                </div>
                <p className="text-lg text-semibold-700">{profile.title}</p>
                <div className="flex items-center gap-2 text-sm text-semibold-700">
                  <Briefcase className="size-4" />
                  <span>{profile.company}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-semibold-700">
                  <MapPin className="size-4" />
                  <span>{profile.location}</span>
                </div>
              </div>
            </div>

            {/* Education */}
            <div className="p-4 bg-gray-50 rounded-2xl">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <GraduationCap className="size-4" />
                Образование
              </h4>
              <div className="space-y-2 text-sm">
                <p><span className="text-semibold-700">Специальность:</span> {profile.major}</p>
                <p><span className="text-semibold-700">Год выпуска:</span> {profile.graduationYear}</p>
                <p><span className="text-semibold-700">Класс:</span> {profile.classLetter}</p>
                {profile.schoolHelpStatus && (
                  <p>
                    <span className="text-semibold-700">Помощь школе:</span>{' '}
                    <Badge variant={profile.schoolHelpStatus === 'ready' ? 'default' : 'secondary'} className="text-xs">
                      {profile.schoolHelpStatus === 'ready' ? 'Готов помочь' : 'Недоступен'}
                    </Badge>
                  </p>
                )}
              </div>
            </div>

            {/* Bio */}
            {profile.bio && (
              <div className="p-4 bg-gray-50 rounded-2xl">
                <h4 className="font-semibold mb-2">Обо мне</h4>
                <p className="text-sm text-semibold-700">{profile.bio}</p>
              </div>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <div className="p-4 bg-gray-50 rounded-2xl">
                <h4 className="font-semibold mb-3">Навыки</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="px-3 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Interests */}
            {profile.interests && profile.interests.length > 0 && (
              <div className="p-4 bg-gray-50 rounded-2xl">
                <h4 className="font-semibold mb-3">Интересы</h4>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <Badge key={interest} variant="outline" className="px-3 py-1">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Button 
                onClick={() => onMessage?.(profile.id)} 
                className="flex-1"
              >
                <MessageSquare className="size-4 mr-2" />
                Написать сообщение
              </Button>
              <Button 
                variant="outline"
                onClick={() => setIsProfileOpen(false)}
              >
                Закрыть
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
