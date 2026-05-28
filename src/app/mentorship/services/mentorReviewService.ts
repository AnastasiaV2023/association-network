// services/mentorReviewService.ts
// This file now acts as a backward-compatible adapter
// It uses the same storage keys as MockBackend for seamless integration

import { authService } from '../../profile/services/auth';
import type { MentorReview } from '../types';

// Реэкспорт для обратной совместимости
export type { MentorReview } from '../types';

// Storage key compatible with MockBackend
const REVIEWS_KEY = 'alumni_mentor_reviews';

export const mentorReviewService = {
  // Get all reviews for a mentor
  getMentorReviews(mentorId: string): MentorReview[] {
    try {
      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      if (!reviewsJson) return [];
      const reviews = JSON.parse(reviewsJson);
      return reviews
        .filter((r: any) => r.mentorId === mentorId)
        .map((r: any) => ({ ...r, createdAt: new Date(r.createdAt) }))
        .sort((a: MentorReview, b: MentorReview) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    } catch {
      return [];
    }
  },

  // Get review by ID
  getReviewById(reviewId: string): MentorReview | null {
    try {
      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      if (!reviewsJson) return null;
      const reviews = JSON.parse(reviewsJson);
      const review = reviews.find((r: any) => r.id === reviewId);
      return review ? { ...review, createdAt: new Date(review.createdAt) } : null;
    } catch {
      return null;
    }
  },

  // Check if user has already reviewed a mentor
  hasUserReviewed(mentorId: string, menteeId: string): boolean {
    try {
      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      if (!reviewsJson) return false;
      const reviews = JSON.parse(reviewsJson);
      return reviews.some((r: any) => r.mentorId === mentorId && r.menteeId === menteeId);
    } catch {
      return false;
    }
  },

  // Add a review
  addReview(mentorId: string, reviewData: {
    rating: number;
    title: string;
    content: string;
    pros?: string;
    cons?: string;
    isAnonymous?: boolean;
  }): { success: boolean; error?: string; review?: MentorReview } {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Требуется авторизация' };
      }

      // Check if user has already reviewed
      if (this.hasUserReviewed(mentorId, currentUser.id)) {
        return { success: false, error: 'Вы уже оставляли отзыв этому ментору' };
      }

      // Validate rating
      if (reviewData.rating < 1 || reviewData.rating > 5) {
        return { success: false, error: 'Рейтинг должен быть от 1 до 5' };
      }

      const newReview: MentorReview = {
        id: `review_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        mentorId: mentorId,
        menteeId: currentUser.id,
        menteeName: reviewData.isAnonymous ? 'Анонимный пользователь' : currentUser.name,
        menteeAvatar: reviewData.isAnonymous ? '' : currentUser.avatar || '',
        rating: reviewData.rating,
        title: reviewData.title,
        content: reviewData.content,
        pros: reviewData.pros,
        cons: reviewData.cons,
        isAnonymous: reviewData.isAnonymous || false,
        createdAt: new Date(),
        helpful: 0
      };

      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      const reviews = reviewsJson ? JSON.parse(reviewsJson) : [];
      reviews.push(newReview);
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));

      return { success: true, review: newReview };
    } catch (error) {
      return { success: false, error: 'Не удалось добавить отзыв' };
    }
  },

  // Get all reviews
  getReviews(): MentorReview[] {
    try {
      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      if (!reviewsJson) return [];
      const reviews = JSON.parse(reviewsJson);
      return reviews.map((r: any) => ({ ...r, createdAt: new Date(r.createdAt) }));
    } catch {
      return [];
    }
  },

  // Update a review
  updateReview(
    reviewId: string,
    updates: Partial<Pick<MentorReview, 'rating' | 'title' | 'content' | 'pros' | 'cons'>>
  ): { success: boolean; error?: string; review?: MentorReview } {
    try {
      const reviews = this.getReviews();
      const reviewIndex = reviews.findIndex((r: any) => r.id === reviewId);
      
      if (reviewIndex === -1) {
        return { success: false, error: 'Отзыв не найден' };
      }

      if (updates.rating && (updates.rating < 1 || updates.rating > 5)) {
        return { success: false, error: 'Рейтинг должен быть от 1 до 5' };
      }

      reviews[reviewIndex] = {
        ...reviews[reviewIndex],
        ...updates
      };

      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
      return { success: true, review: reviews[reviewIndex] };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить отзыв' };
    }
  },

  // Delete a review
  deleteReview(reviewId: string): { success: boolean; error?: string } {
    try {
      const reviews = this.getReviews();
      const reviewIndex = reviews.findIndex((r: any) => r.id === reviewId);
      
      if (reviewIndex === -1) {
        return { success: false, error: 'Отзыв не найден' };
      }

      reviews.splice(reviewIndex, 1);
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить отзыв' };
    }
  },

  // Mark review as helpful
  markReviewHelpful(reviewId: string): { success: boolean; error?: string } {
    try {
      const reviews = this.getReviews();
      const reviewIndex = reviews.findIndex((r: any) => r.id === reviewId);
      
      if (reviewIndex === -1) {
        return { success: false, error: 'Отзыв не найден' };
      }

      const currentHelpful = reviews[reviewIndex].helpful || 0;
      reviews[reviewIndex] = { ...reviews[reviewIndex], helpful: currentHelpful + 1 };
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось отметить отзыв' };
    }
  },

  // Get mentor's average rating
  getMentorAverageRating(mentorId: string): { average: number; count: number } {
    const reviews = this.getMentorReviews(mentorId);
    if (reviews.length === 0) {
      return { average: 0, count: 0 };
    }
    
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return {
      average: Math.round((sum / reviews.length) * 10) / 10,
      count: reviews.length
    };
  },

  // Get rating distribution for a mentor
  getMentorRatingDistribution(mentorId: string): Record<number, number> {
    const reviews = this.getMentorReviews(mentorId);
    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    
    reviews.forEach(r => {
      distribution[r.rating] = (distribution[r.rating] || 0) + 1;
    });
    
    return distribution;
  },

  // Get all reviews by a user
  getUserReviews(menteeId: string): MentorReview[] {
    try {
      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      if (!reviewsJson) return [];
      const reviews = JSON.parse(reviewsJson);
      return reviews
        .filter((r: any) => r.menteeId === menteeId)
        .map((r: any) => ({ ...r, createdAt: new Date(r.createdAt) }));
    } catch {
      return [];
    }
  },

  // Get top rated mentors
  getTopRatedMentors(limit: number = 10): Array<{ mentorId: string; averageRating: number; reviewCount: number }> {
    try {
      const reviewsJson = localStorage.getItem(REVIEWS_KEY);
      if (!reviewsJson) return [];
      
      const reviews = JSON.parse(reviewsJson);
      const mentorRatings: Record<string, { total: number; count: number }> = {};
      
      reviews.forEach((r: any) => {
        if (!mentorRatings[r.mentorId]) {
          mentorRatings[r.mentorId] = { total: 0, count: 0 };
        }
        mentorRatings[r.mentorId].total += r.rating;
        mentorRatings[r.mentorId].count += 1;
      });
      
      return Object.entries(mentorRatings)
        .map(([mentorId, data]) => ({
          mentorId,
          averageRating: Math.round((data.total / data.count) * 10) / 10,
          reviewCount: data.count
        }))
        .sort((a, b) => b.averageRating - a.averageRating)
        .slice(0, limit);
    } catch {
      return [];
    }
  }
};