import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
import { 
  Star, 
  ThumbsUp, 
  MessageSquare,
  SortAsc,
  User
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { MentorReview } from './types';
import { mentorReviewService } from './services';

interface MentorReviewsProps {
  mentorId: string;
  showAddReview?: boolean;
}

export function MentorReviews({ mentorId, showAddReview = true }: MentorReviewsProps) {
  const [reviews, setReviews] = useState<MentorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'highest' | 'lowest'>('newest');
  const [ratingStats, setRatingStats] = useState({ average: 0, count: 0, distribution: {} as Record<number, number> });
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    content: '',
    pros: '',
    cons: '',
    isAnonymous: false
  });

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = () => {
    setLoading(true);
    try {
      const mentorReviews = mentorReviewService.getMentorReviews(mentorId);
      const stats = mentorReviewService.getMentorAverageRating(mentorId);
      const distribution = mentorReviewService.getMentorRatingDistribution(mentorId);
      setReviews(mentorReviews);
      setRatingStats({ ...stats, distribution });
    } catch (error) { /* empty */ } finally {
      setLoading(false);
    }
  };

  const handleAddReview = () => {
    if (!newReview.title.trim() || !newReview.content.trim()) {
      toast.error('Пожалуйста, заполните заголовок и текст отзыва');
      return;
    }

    const result = mentorReviewService.addReview(
      mentorId,
      {
        rating: newReview.rating,
        title: newReview.title,
        content: newReview.content,
        pros: newReview.pros || undefined,
        cons: newReview.cons || undefined,
        isAnonymous: newReview.isAnonymous
      }
    );

    if (result.success) {
      toast.success('Спасибо за ваш отзыв!');
      setShowAddDialog(false);
      setNewReview({ rating: 5, title: '', content: '', pros: '', cons: '', isAnonymous: false });
      loadReviews();
    } else {
      toast.error(result.error || 'Не удалось добавить отзыв');
    }
  };

  const handleMarkHelpful = (reviewId: string) => {
    const result = mentorReviewService.markReviewHelpful(reviewId);
    if (result.success) {
      loadReviews();
    }
  };

  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'highest':
        return b.rating - a.rating;
      case 'lowest':
        return a.rating - b.rating;
      default:
        return 0;
    }
  });

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'sm') => {
    const sizeClass = size === 'sm' ? 'size-3' : size === 'md' ? 'size-4' : 'size-5';
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map(star => (
          <Star 
            key={star} 
            className={`${sizeClass} ${star <= rating ? 'text-emerald-500 fill-emerald-500' : 'text-gray-300'}`} 
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="size-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <Card className="rounded-2xl">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Average Rating */}
            <div className="flex flex-col items-center justify-center min-w-[120px]">
              <div className="text-5xl font-bold text-gray-900">
                {ratingStats.average || '—'}
              </div>
              {renderStars(Math.round(ratingStats.average), 'lg')}
              <p className="text-sm text-gray-500 mt-1">
                {ratingStats.count} отзывов
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="flex-1 space-y-2">
              {[5, 4, 3, 2, 1].map(star => {
                const count = (ratingStats.distribution as Record<number, number>)[star] || 0;
                const percentage = ratingStats.count > 0 ? (count / ratingStats.count) * 100 : 0;
                
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 w-3">{star}</span>
                    <Star className="size-3 text-emerald-500 fill-emerald-500" />
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-400 w-8">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Review Button */}
      {showAddReview && (
        <div className="flex justify-end">
          <Button 
            onClick={() => setShowAddDialog(true)}
            className="bg-gradient-to-r from-emerald-500 to-teal-500"
          >
            <MessageSquare className="size-4 mr-2" />
            Написать отзыв
          </Button>
        </div>
      )}

      {/* Sort Options */}
      {reviews.length > 0 && (
        <div className="flex items-center gap-2">
          <SortAsc className="size-4 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="text-sm border rounded-lg px-3 py-1.5 bg-white"
          >
            <option value="newest">Сначала новые</option>
            <option value="oldest">Сначала старые</option>
            <option value="highest">Высокий рейтинг</option>
            <option value="lowest">Низкий рейтинг</option>
          </select>
        </div>
      )}

      {/* Reviews List */}
      {sortedReviews.length === 0 ? (
        <Card className="rounded-2xl">
          <CardContent className="py-12 text-center">
            <Star className="size-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500">Пока нет отзывов о менторе</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedReviews.map(review => (
            <Card key={review.id} className="rounded-2xl">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <Avatar className="size-10">
                    {review.isAnonymous ? (
                      <AvatarFallback className="bg-gray-200">
                        <User className="size-5 text-gray-500" />
                      </AvatarFallback>
                    ) : (
                      <>
                        <AvatarImage src={review.menteeAvatar} />
                        <AvatarFallback className="bg-emerald-500 text-white">
                          {review.menteeName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </>
                    )}
                  </Avatar>
                  
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-medium">
                        {review.isAnonymous ? 'Анонимный пользователь' : review.menteeName}
                      </span>
                      {renderStars(review.rating)}
                      <span className="text-xs text-gray-400">
                        {format(new Date(review.createdAt), 'dd MMM yyyy', { locale: ru })}
                      </span>
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 mb-2">{review.title}</h4>
                    <p className="text-gray-600 mb-3">{review.content}</p>
                    
                    {(review.pros || review.cons) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                        {review.pros && (
                          <div className="p-3 bg-green-50 rounded-lg">
                            <p className="text-xs font-medium text-green-700 mb-1">✓ Плюсы</p>
                            <p className="text-sm text-green-800">{review.pros}</p>
                          </div>
                        )}
                        {review.cons && (
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-xs font-medium text-emerald-700 mb-1">✗ Минусы</p>
                            <p className="text-sm text-emerald-800">{review.cons}</p>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {review.feedback && (
                      <div className="p-3 bg-gray-50 rounded-lg mb-3">
                        <p className="text-sm text-gray-600">{review.feedback}</p>
                      </div>
                    )}
                    
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleMarkHelpful(review.id)}
                      className="text-gray-500 hover:text-emerald-600"
                    >
                      <ThumbsUp className="size-4 mr-1" />
                      Полезно ({review.helpful})
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Review Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle>Написать отзыв о менторе</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Rating */}
            <div>
              <Label>Оценка *</Label>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star 
                      className={`size-10 ${star <= newReview.rating ? 'text-emerald-500 fill-emerald-500' : 'text-gray-300'}`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="review-title">Заголовок отзыва *</Label>
              <Input
                id="review-title"
                placeholder="Кратко о вашем опыте..."
                value={newReview.title}
                onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                className="mt-1"
              />
            </div>

            {/* Content */}
            <div>
              <Label htmlFor="review-content">Отзыв *</Label>
              <Textarea
                id="review-content"
                placeholder="Поделитесь подробностями вашего опыта менторства..."
                value={newReview.content}
                onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                rows={5}
                className="mt-1"
              />
            </div>

            {/* Pros */}
            <div>
              <Label htmlFor="review-pros">Что понравилось (необязательно)</Label>
              <Input
                id="review-pros"
                placeholder="Положительные стороны работы с ментором..."
                value={newReview.pros}
                onChange={(e) => setNewReview({ ...newReview, pros: e.target.value })}
                className="mt-1"
              />
            </div>

            {/* Cons */}
            <div>
              <Label htmlFor="review-cons">Что можно улучшить (необязательно)</Label>
              <Input
                id="review-cons"
                placeholder="Области для улучшения..."
                value={newReview.cons}
                onChange={(e) => setNewReview({ ...newReview, cons: e.target.value })}
                className="mt-1"
              />
            </div>

            {/* Anonymous */}
            <div className="flex items-center justify-between">
              <Label htmlFor="review-anonymous">Опубликовать анонимно</Label>
              <Switch
                id="review-anonymous"
                checked={newReview.isAnonymous}
                onCheckedChange={(checked) => setNewReview({ ...newReview, isAnonymous: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              Отмена
            </Button>
            <Button onClick={handleAddReview}>
              Опубликовать отзыв
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}