export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorTitle: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
  timestamp: Date;
}