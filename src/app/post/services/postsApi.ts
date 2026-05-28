/**
 * Posts API - Модуль для работы с постами/лентой новостей
 * Storage key: 'alumni_posts'
 */

import { api, ApiResponse } from '../../services/api/client';
import { isMockMode } from '../../services/api/config';
import { authService } from '../../profile/services/auth';

const POSTS_KEY = 'alumni_posts';

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  image?: string;
  likes: number;
  likedBy: string[];
  comments: number;
  createdAt: string;
  updatedAt: string;
}

// Helper для работы с localStorage в мок-режиме
const getPosts = (): Post[] => {
  const data = localStorage.getItem(POSTS_KEY);
  return data ? JSON.parse(data) : [];
};

const savePosts = (posts: Post[]): void => {
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
};

export const postsApi = {
  getAll: async (params?: Record<string, string>): Promise<ApiResponse<Post[]>> => {
    if (isMockMode()) {
      const posts = getPosts();
      return { success: true, data: posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) };
    }
    return api.get<Post[]>('/posts', params || undefined);
  },

  create: async (content: string, image?: string): Promise<ApiResponse<Post>> => {
    if (isMockMode()) {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Не авторизован', status: 401 };
      }

      const newPost: Post = {
        id: `post_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorAvatar: currentUser.avatar,
        content: content.trim(),
        image,
        likes: 0,
        likedBy: [],
        comments: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const posts = getPosts();
      posts.unshift(newPost);
      savePosts(posts);

      return { success: true, data: newPost, status: 201 };
    }
    return api.post<Post>('/posts', { content, image });
  },

  delete: async (id: string): Promise<ApiResponse<void>> => {
    if (isMockMode()) {
      const currentUser = authService.getCurrentUser();
      const posts = getPosts();
      const post = posts.find(p => p.id === id);

      if (!post) {
        return { success: false, error: 'Пост не найден', status: 404 };
      }

      // Только автор или админ может удалить
      if (post.authorId !== currentUser?.id && !authService.isAdmin()) {
        return { success: false, error: 'Нет прав для удаления', status: 403 };
      }

      const filtered = posts.filter(p => p.id !== id);
      savePosts(filtered);

      return { success: true };
    }
    return api.delete(`/posts/${id}`);
  },

  like: async (id: string): Promise<ApiResponse<{ likes: number; liked: boolean }>> => {
    if (isMockMode()) {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        return { success: false, error: 'Не авторизован', status: 401 };
      }

      const posts = getPosts();
      const postIndex = posts.findIndex(p => p.id === id);

      if (postIndex === -1) {
        return { success: false, error: 'Пост не найден', status: 404 };
      }

      const post = posts[postIndex];
      const userId = currentUser.id;

      if (post.likedBy.includes(userId)) {
        // Unlike
        post.likedBy = post.likedBy.filter(uid => uid !== userId);
        post.likes--;
      } else {
        // Like
        post.likedBy.push(userId);
        post.likes++;
      }

      post.updatedAt = new Date().toISOString();
      posts[postIndex] = post;
      savePosts(posts);

      return { success: true, data: { likes: post.likes, liked: post.likedBy.includes(userId) } };
    }
    return api.post<{ likes: number; liked: boolean }>(`/posts/${id}/like`);
  },
};

export default postsApi;
