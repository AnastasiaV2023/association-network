export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  timestamp: Date;
}

// Сервис для управления комментариями
export const commentsService = {
  STORAGE_KEY: 'alumni_post_comments',

  // Получить все комментарии к посту
  getCommentsByPost(postId: string): Comment[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      const allComments: Comment[] = JSON.parse(data);
      return allComments
        .filter(c => c.postId === postId)
        .map(c => ({ ...c, timestamp: new Date(c.timestamp) }))
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    } catch {
      return [];
    }
  },

  // Получить все комментарии
  getAllComments(): Comment[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      const allComments: Comment[] = JSON.parse(data);
      return allComments.map(c => ({ ...c, timestamp: new Date(c.timestamp) }));
    } catch {
      return [];
    }
  },

  // Добавить комментарий
  addComment(comment: Omit<Comment, 'id' | 'timestamp'>): Comment {
    const newComment: Comment = {
      ...comment,
      id: `comment_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      timestamp: new Date(),
    };

    const allComments = this.getAllComments();
    allComments.unshift(newComment); // Добавляем в начало
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(allComments));

    return newComment;
  },

  // Удалить комментарий
  deleteComment(commentId: string): { success: boolean; error?: string } {
    try {
      const allComments = this.getAllComments();
      const filtered = allComments.filter(c => c.id !== commentId);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
      return { success: true };
    } catch {
      return { success: false, error: 'Не удалось удалить комментарий' };
    }
  },

  // Получить количество комментариев к посту
  getCommentCount(postId: string): number {
    return this.getCommentsByPost(postId).length;
  },
};

