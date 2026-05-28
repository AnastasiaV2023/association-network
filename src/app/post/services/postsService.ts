import { Post } from '../types'
import { posts as mockPosts } from '../data/mockPosts'
// Сервис для управления постами
export const postsService = {
  STORAGE_KEY: 'alumni_user_posts',

  // Получить все посты (mock + пользовательские)
  getAllPosts(): Post[] {
    const userPosts = this.getUserPosts();
    // Новые пользовательские посты идут первыми, затем mock посты
    return [...userPosts, ...mockPosts];
  },

  // Получить посты конкретного пользователя
  getPostsByUser(userId: string): Post[] {
    return this.getUserPosts().filter(p => p.authorId === userId);
  },

  // Получить все пользовательские посты из localStorage
  getUserPosts(): Post[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      const posts = JSON.parse(data);
      return posts.map((p: any) => ({
        ...p,
        timestamp: new Date(p.timestamp),
      }));
    } catch {
      return [];
    }
  },

  // Создать новый пост
  createPost(post: Omit<Post, 'id' | 'likes' | 'comments' | 'timestamp'>): Post {
    const newPost: Post = {
      ...post,
      id: `post_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      likes: 0,
      comments: 0,
      timestamp: new Date(),
    };

    const userPosts = this.getUserPosts();
    userPosts.unshift(newPost); // Добавляем в начало
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userPosts));

    return newPost;
  },

  // Удалить пост
  deletePost(postId: string): { success: boolean; error?: string } {
    try {
      const userPosts = this.getUserPosts();
      const filtered = userPosts.filter(p => p.id !== postId);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось удалить пост' };
    }
  },

  // Обновить пост
  updatePost(postId: string, updates: Partial<Pick<Post, 'content' | 'image'>>): { success: boolean; error?: string } {
    try {
      const userPosts = this.getUserPosts();
      const index = userPosts.findIndex(p => p.id === postId);
      
      if (index === -1) {
        return { success: false, error: 'Пост не найден' };
      }

      userPosts[index] = { ...userPosts[index], ...updates };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(userPosts));
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Не удалось обновить пост' };
    }
  },

  // Проверить, является ли пост пользовательским
  isUserPost(postId: string): boolean {
    const userPosts = this.getUserPosts();
    return userPosts.some(p => p.id === postId);
  },
};