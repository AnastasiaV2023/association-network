import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { MultiSelect } from '../components/ui/multi-select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { 
  Briefcase, 
  Clock, 
  Users, 
  Star,
  FileText,
  Upload,
  UserCheck,
  Filter,
  Search,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import { mentorshipService } from './services/mentorshipService';
import { mentorReviewService } from './services/mentorReviewService';
import { useAppSelector } from '../store/hooks';
import type { Mentor } from './types';
import { MentorReviews } from './MentorReviews';

interface MentorshipModuleProps {
  mentors: Mentor[];
}

export function MentorshipModule({ mentors }: MentorshipModuleProps) {
  const navigate = useNavigate();
  const { currentUser } = useAppSelector((state) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [expertiseFilters, setExpertiseFilters] = useState<string[]>([]);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [requestData, setRequestData] = useState({
    goals: '',
    experience: '',
    preferredTime: '',
    sessionType: '',
    duration: ''
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeBase64, setResumeBase64] = useState<string>('');

  // Состояние для рейтингов менторов
  const [mentorRatings, setMentorRatings] = useState<Record<string, { average: number; count: number }>>({});

  // Загрузка рейтингов для всех менторов
  useEffect(() => {
    const ratings: Record<string, { average: number; count: number }> = {};
    mentors.forEach(mentor => {
      const rating = mentorReviewService.getMentorAverageRating(mentor.mentorId);
      ratings[mentor.mentorId] = rating;
    });
    setMentorRatings(ratings);
  }, [mentors]);

  // Get all expertise for filter
  const allExpertise = Array.from(new Set(mentors.flatMap(m => m.expertise))).sort();

  const filteredMentors = mentors.filter(mentor => {
    const matchesSearch = 
      mentor.mentorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.mentorTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.mentorCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mentor.expertise.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesExpertise = expertiseFilters.length === 0 || 
      mentor.expertise.some(skill => expertiseFilters.includes(skill));

    return matchesSearch && matchesExpertise;
  });

  const handleRequestSubmit = () => {
    if (!requestData.goals || !requestData.experience || !requestData.preferredTime) {
      toast.error('Пожалуйста, заполните все обязательные поля');
      return;
    }

    if (!selectedMentor) {
      toast.error('Ментор не выбран');
      return;
    }

    // Проверка лимита заявок (не более 3 активных)
    if (currentUser) {
      const existingApplications = mentorshipService.getMenteeApplications(currentUser.id);
      const pendingApplications = existingApplications.filter(app => 
        app.status === 'pending' || app.status === 'accepted'
      );
      if (pendingApplications.length >= 3) {
        toast.error('Вы можете иметь не более 3 активных заявок. Отзовитесь от какой-то заявки, чтобы подать новую.');
        return;
      }
    }

    const result = mentorshipService.applyForMentorship(
      selectedMentor.mentorId,
      selectedMentor.mentorName,
      selectedMentor.mentorAvatar,
      selectedMentor.mentorCompany,
      selectedMentor.mentorTitle,
      {
        goals: requestData.goals,
        experience: requestData.experience,
        preferredTime: requestData.preferredTime,
        sessionType: requestData.sessionType,
        duration: requestData.duration,
        resume: resumeBase64 || undefined
      }
    );

    if (result.success) {
      toast.success('Заявка на менторство отправлена! Ожидайте ответа от ментора.');
      setRequestDialogOpen(false);
      setRequestData({
        goals: '',
        experience: '',
        preferredTime: '',
        sessionType: '',
        duration: ''
      });
      setResumeFile(null);
      setResumeBase64('');
    } else {
      toast.error(result.error || 'Не удалось отправить заявку');
    }
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Пожалуйста, загрузите PDF или Word документ');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Размер файла не должен превышать 5MB');
      return;
    }

    setResumeFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const pureBase64 = base64.split(',')[1];
      setResumeBase64(pureBase64);
    };
    reader.readAsDataURL(file);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setExpertiseFilters([]);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card className="rounded-2xl">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
              <Input
                placeholder="Поиск по имени, специальности, компании..."
                className="pl-10 rounded-xl placeholder:text-emerald-700 placeholder:font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <MultiSelect
                options={allExpertise.map(expertise => ({ value: expertise, label: expertise }))}
                selected={expertiseFilters}
                onChange={setExpertiseFilters}
                placeholder="Компетенции"
                className="w-[200px] rounded-xl placeholder:text-emerald-600 placeholder:font-semibold border-emerald-300"
              />

              {(searchQuery || expertiseFilters.length > 0) && (
                <Button variant="outline" onClick={clearFilters} className="rounded-xl">
                  <Filter className="size-4 mr-2" />
                  Сбросить фильтры
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mentor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredMentors.map((mentor) => (
          <Card key={mentor.id} className="rounded-2xl hover:shadow-lg transition-all duration-300 group">
            <CardHeader>
              <div className="flex items-start gap-4">
                <Avatar className="size-16 ring-4 ring-emerald-100">
                  <AvatarImage src={mentor.mentorAvatar} alt={mentor.mentorName} />
                  <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-lg">
                    {mentor.mentorName.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-lg">{mentor.mentorName}</h3>
                      <p className="text-sm text-gray-500">{mentor.mentorTitle}</p>
                    </div>
                    {mentor.status === 'approved' && (
                      <div className="flex items-center gap-1 shrink-0">
                        <Star className="size-4 fill-emerald-400 text-emerald-400" />
                        <span className="text-sm font-medium">
                          {mentorRatings[mentor.mentorId]?.average 
                            ? mentorRatings[mentor.mentorId].average.toFixed(1)
                            : mentor.rating || '—'}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Briefcase className="size-4" />
                      <span>{mentor.mentorCompany}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="size-4" />
                      <span>{mentor.availability}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="size-4" />
                      <span>{mentor.mentees} учеников</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600 line-clamp-2">{mentor.bio}</p>

              <div>
                <h4 className="text-xs font-semibold text-gray-500 mb-2">Компетенции</h4>
                <div className="flex flex-wrap gap-1">
                  {mentor.expertise.slice(0, 4).map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {mentor.expertise.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{mentor.expertise.length - 4}
                    </Badge>
                  )}
                </div>
              </div>

              <Button 
                className="w-full rounded-xl"
                disabled={mentor.status !== 'approved'}
                onClick={() => {
                  if (!currentUser) {
                    navigate('/login', { state: { from: window.location.pathname } });
                    return;
                  }
                  if (mentor.status !== 'approved') {
                    toast.error('Ментор ещё не одобрен');
                    return;
                  }
                  setSelectedMentor(mentor);
                  setRequestDialogOpen(true);
                }}
              >
                <UserCheck className="size-4 mr-2" />
                {mentor.status === 'approved' ? 'Запросить менторство' : 'Ментор не одобрен'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredMentors.length === 0 && (
        <Card className="rounded-2xl">
          <CardContent className="pt-12 pb-12 text-center">
            <Users className="size-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-semibold mb-2">Менторы не найдены</h3>
            <p className="text-gray-500">Попробуйте изменить параметры поиска</p>
          </CardContent>
        </Card>
      )}

      {/* Application Dialog */}
      <Dialog open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>Запросить менторство</DialogTitle>
          </DialogHeader>
          
          {selectedMentor && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                <Avatar className="size-14">
                  <AvatarImage src={selectedMentor.mentorAvatar} />
                  <AvatarFallback>{selectedMentor.mentorName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold">{selectedMentor.mentorName}</h3>
                  <p className="text-sm text-gray-500">{selectedMentor.mentorTitle}</p>
                  <p className="text-sm text-gray-500">{selectedMentor.mentorCompany}</p>
                </div>
              </div>

              <Tabs defaultValue="about" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="about">О менторе</TabsTrigger>
                  <TabsTrigger value="apply">Заявка</TabsTrigger>
                  <TabsTrigger value="reviews">
                    <MessageSquare className="size-4 mr-1" />
                    Отзывы
                  </TabsTrigger>
                  <TabsTrigger value="resume">Резюме</TabsTrigger>
                </TabsList>
                
                <TabsContent value="about" className="space-y-4 pt-4">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-semibold mb-2">О себе</h4>
                    <p className="text-gray-700">{selectedMentor.bio}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-semibold mb-2">Доступность</h4>
                    <p className="text-gray-700">{selectedMentor.availability}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h4 className="font-semibold mb-2">Компетенции</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedMentor.expertise.map(skill => (
                        <Badge key={skill} variant="outline">{skill}</Badge>
                      ))}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="apply" className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="goals">Ваши цели *</Label>
                    <Textarea
                      id="goals"
                      placeholder="Расскажите, чего вы хотите достичь с помощью менторства..."
                      value={requestData.goals}
                      onChange={(e) => setRequestData({...requestData, goals: e.target.value})}
                      className="min-h-[80px] mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="experience">Ваш текущий опыт *</Label>
                    <Textarea
                      id="experience"
                      placeholder="Опишите ваш опыт и навыки в этой области..."
                      value={requestData.experience}
                      onChange={(e) => setRequestData({...requestData, experience: e.target.value})}
                      className="min-h-[80px] mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Предпочитаемое время *</Label>
                      <Select value={requestData.preferredTime} onValueChange={(value) => setRequestData({...requestData, preferredTime: value})}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Выберите время" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedMentor.availability?.split(', ').filter(t => t.trim()).map((slot, index) => (
                            <SelectItem key={index} value={slot}>{slot}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {selectedMentor.availability && (
                        <p className="text-xs text-gray-500 mt-1">
                          Ментор доступен: {selectedMentor.availability}
                        </p>
                      )}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="reviews" className="space-y-4 pt-4">
                  <MentorReviews 
                    mentorId={selectedMentor.mentorId} 
                    showAddReview={!!currentUser}
                  />
                </TabsContent>

                <TabsContent value="resume" className="space-y-4 pt-4">
                  <div>
                    <Label htmlFor="resume">Резюме (необязательно)</Label>
                    <div className="mt-2">
                      <input
                        id="resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('resume')?.click()}
                        className="w-full"
                      >
                        <Upload className="size-4 mr-2" />
                        {resumeFile ? resumeFile.name : 'Загрузить резюме'}
                      </Button>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Поддерживаемые форматы: PDF, DOC, DOCX (макс. 5MB)
                    </p>
                    {resumeFile && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-green-600">
                        <FileText className="size-4" />
                        <span>Резюме загружено: {resumeFile.name}</span>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setRequestDialogOpen(false)} className="flex-1 rounded-xl">
                  Отмена
                </Button>
                <Button onClick={handleRequestSubmit} className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500">
                  Отправить запрос
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}