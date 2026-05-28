import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Post } from './types';
import { postsService } from './services/postsService'
import { commentsService, Comment } from './services/commentData';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '../components/ui/avatar';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Heart, MessageCircle, Share2, Send, Image as ImageIcon, X, FileText, Paperclip, Pencil, Trash2, Link2, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

interface PostFeedProps {
  posts: Post[];
  currentUser?: { id: string; name: string; avatar?: string } | null;
  onPostCreated?: () => void;
  onPostUpdated?: () => void;
}

export function PostFeed({ posts, currentUser, onPostCreated, onPostUpdated }: PostFeedProps) {
  const navigate = useNavigate();
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [newPost, setNewPost] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: number; type: string }[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Состояния для редактирования постов
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [uploadedEditImages, setUploadedEditImages] = useState<string[]>([]);
  const editImageInputRef = useRef<HTMLInputElement>(null);

  // Состояния для комментариев
  const [postComments, setPostComments] = useState<Record<string, Comment[]>>({});
  const [expandedPosts, setExpandedPosts] = useState<Set<string>>(new Set());
  const [newComments, setNewComments] = useState<Record<string, string>>({});

  // Состояния для "поделиться"
  const [sharePostId, setSharePostId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Состояния для модалок подтверждения
  const [deletePostDialogOpen, setDeletePostDialogOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);
  const [deleteCommentDialogOpen, setDeleteCommentDialogOpen] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<{ id: string; postId: string } | null>(null);

  // Загрузить комментарии при монтировании
  useEffect(() => {
    const allComments = commentsService.getAllComments();
    const grouped: Record<string, Comment[]> = {};
    allComments.forEach(comment => {
      if (!grouped[comment.postId]) {
        grouped[comment.postId] = [];
      }
      grouped[comment.postId].push(comment);
    });
    // Сортируем по времени
    Object.keys(grouped).forEach(postId => {
      grouped[postId].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    });
    setPostComments(grouped);
  }, []);

  const isOwnPost = (post: Post) => currentUser && post.authorId === currentUser.id;

  const isOwnComment = (comment: Comment) => currentUser && comment.authorId === currentUser.id;

  const toggleLike = (postId: string) => {
    if (!currentUser) {
      navigate('/login', { state: { from: window.location.pathname } });
      toast.error('Войдите, чтобы ставить лайки');
      return;
    }

    setLikedPosts(prev => {
      const newLikes = new Set(prev);
      if (newLikes.has(postId)) {
        newLikes.delete(postId);
      } else {
        newLikes.add(postId);
      }
      return newLikes;
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach(file => {
      // Check file size (max 5MB per image)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} слишком большой. Максимальный размер 5MB`);
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} не фотография`);
        return;
      }

      // Limit to 4 images
      if (uploadedImages.length >= 4) {
        toast.error('Максимальное количество фотографий 4');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach(file => {
      // Check file size (max 10MB per file)
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name} слишком большой. Максимальный размер 10MB`);
        return;
      }

      // Limit to 3 files
      if (uploadedFiles.length >= 3) {
        toast.error('Максимальное количество файлов 3');
        return;
      }

      setUploadedFiles(prev => [...prev, {
        name: file.name,
        size: file.size,
        type: file.type,
      }]);
    });

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handlePost = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    if (!newPost.trim() && uploadedImages.length === 0 && uploadedFiles.length === 0) {
      toast.error('Пожалуйста, добавьте контент в ваш пост');
      return;
    }

    try {
      postsService.createPost({
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorAvatar: currentUser.avatar || '',
        authorTitle: 'Выпускник',
        content: newPost,
        image: uploadedImages.length > 0 ? uploadedImages[0] : undefined,
      });

      toast.success('Пост успешно создан!');
      setNewPost('');
      setUploadedImages([]);
      setUploadedFiles([]);
      onPostCreated?.();
    } catch (error) {
      toast.error('Не удалось создать пост');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Начать редактирование поста
  const startEditPost = (post: Post) => {
    setEditingPostId(post.id);
    setEditContent(post.content);
    setUploadedEditImages(post.image ? [post.image] : []);
  };

  // Отменить редактирование
  const cancelEditPost = () => {
    setEditingPostId(null);
    setEditContent('');
    setUploadedEditImages([]);
  };

  // Загрузить изображение при редактировании
  const handleEditImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} слишком большой. Максимальный размер 5MB`);
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} не фотография`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedEditImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });

    if (editImageInputRef.current) {
      editImageInputRef.current.value = '';
    }
  };

  // Сохранить изменения поста
  const saveEditPost = () => {
    if (!editingPostId) return;
    
    if (!editContent.trim() && uploadedEditImages.length === 0) {
      toast.error('Пожалуйста, добавьте контент в пост');
      return;
    }

    const result = postsService.updatePost(editingPostId, {
      content: editContent,
      image: uploadedEditImages.length > 0 ? uploadedEditImages[0] : undefined,
    });

    if (result.success) {
      toast.success('Пост обновлён!');
      cancelEditPost();
      onPostUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось обновить пост');
    }
  };

  // Удалить пост
  const confirmDeletePost = (postId: string) => {
    setPostToDelete(postId);
    setDeletePostDialogOpen(true);
  };

  const handleDeletePost = () => {
    if (!postToDelete) return;
    
    const result = postsService.deletePost(postToDelete);
    if (result.success) {
      toast.success('Пост удалён');
      onPostUpdated?.();
    } else {
      toast.error(result.error || 'Не удалось удалить пост');
    }
    setDeletePostDialogOpen(false);
    setPostToDelete(null);
  };

  // Переключить видимость комментариев
  const toggleComments = (postId: string) => {
    setExpandedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  // Добавить комментарий
  const handleAddComment = (postId: string) => {
    if (!currentUser) {
      toast.error('Войдите в систему, чтобы комментировать');
      return;
    }

    const content = newComments[postId]?.trim();
    if (!content) {
      toast.error('Введите комментарий');
      return;
    }

    const comment = commentsService.addComment({
      postId,
      authorId: currentUser.id,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      content,
    });

    setPostComments(prev => ({
      ...prev,
      [postId]: [...(prev[postId] || []), comment],
    }));

    setNewComments(prev => ({ ...prev, [postId]: '' }));
    toast.success('Комментарий добавлен');
  };

  // Удалить комментарий
  const confirmDeleteComment = (commentId: string, postId: string) => {
    setCommentToDelete({ id: commentId, postId });
    setDeleteCommentDialogOpen(true);
  };

  const handleDeleteComment = () => {
    if (!commentToDelete) return;

    const result = commentsService.deleteComment(commentToDelete.id);
    if (result.success) {
      setPostComments(prev => ({
        ...prev,
        [commentToDelete.postId]: (prev[commentToDelete.postId] || []).filter(c => c.id !== commentToDelete.id),
      }));
      toast.success('Комментарий удалён');
    }
    setDeleteCommentDialogOpen(false);
    setCommentToDelete(null);
  };

  // Поделиться постом - скопировать ссылку
  const handleShare = (postId: string) => {
    const postUrl = `${window.location.origin}/feed?post=${postId}`;
    navigator.clipboard.writeText(postUrl).then(() => {
      setCopiedLink(true);
      toast.success('Ссылка скопирована в буфер обмена!');
      setTimeout(() => setCopiedLink(false), 2000);
    }).catch(() => {
      toast.error('Не удалось скопировать ссылку');
    });
    setSharePostId(null);
  };

  return (
    <div className="space-y-8">
      {/* Create Post Card */}
      <Card className="border-2 border-emerald-100/50 shadow-xl shadow-emerald-500/5 rounded-3xl hover:shadow-2xl hover:shadow-emerald-500/10 transition-all">
        <CardContent className="pt-8">
          <div className="flex gap-5">
            <Avatar className="size-14 ring-4 ring-emerald-200/40 ring-offset-4 ring-offset-white">
              {currentUser?.avatar && <AvatarImage src={currentUser.avatar} />}
              <AvatarFallback className="bg-emerald-500 text-white text-xl font-bold">
                {currentUser?.name ? currentUser.name.split(' ').map(n => n[0]).join('') : 'Вы'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-4">
              <Textarea
                placeholder="Поделитесь мыслями с ассоциацией..."
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                className="min-h-[120px] resize-none border-2 border-emerald-100/50 focus:border-emerald-400 rounded-2xl text-base transition-all placeholder:text-gray-400"
              />

              {/* Uploaded Images Preview */}
              {uploadedImages.length > 0 && (
                <div className={`grid gap-3 ${
                  uploadedImages.length === 1 ? 'grid-cols-1' :
                  uploadedImages.length === 2 ? 'grid-cols-2' :
                  'grid-cols-2 md:grid-cols-3'
                }`}>
                  {uploadedImages.map((image, index) => (
                    <div key={index} className="relative group">
                      <img 
                        src={image} 
                        alt={`Upload ${index + 1}`} 
                        className="w-full h-40 object-cover rounded-2xl border-2 border-emerald-100"
                      />
                      <button
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 size-8 bg-emerald-600 hover:bg-emerald-700 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                      >
                        <X className="size-5 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Uploaded Files Preview */}
              {uploadedFiles.length > 0 && (
                <div className="space-y-3">
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl group border-2 border-emerald-100/50 hover:border-emerald-200 transition-all">
                      <div className="size-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                        <FileText className="size-6 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{formatFileSize(file.size)}</p>
                      </div>
                      <button
                        onClick={() => removeFile(index)}
                        className="size-9 hover:bg-emerald-50 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <X className="size-5 text-emerald-600" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <div className="flex gap-2">
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploadedImages.length >= 4}
                    className="hover:bg-emerald-50 hover:text-emerald-600 rounded-xl px-4 h-11 font-semibold"
                  >
                    <ImageIcon className="size-5 mr-2" />
                  </Button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadedFiles.length >= 3}
                    className="hover:bg-emerald-50 hover:text-emerald-600 rounded-xl px-4 h-11 font-semibold"
                  >
                    <Paperclip className="size-5 mr-2" />
                  </Button>
                </div>

                <Button 
                  onClick={handlePost} 
                  className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 text-white font-semibold px-6 h-11 rounded-xl transition-all"
                >
                  <Send className="size-5 mr-2" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts */}
      {posts.map((post) => (
        <Card key={post.id} className="border-2 border-gray-100 shadow-xl shadow-gray-500/5 rounded-3xl hover:shadow-2xl hover:shadow-gray-500/10 hover:border-emerald-100 transition-all">
          <CardHeader className="pb-4">
            <div className="flex items-start gap-4">
              <Avatar className="size-14 ring-4 ring-emerald-200/30 ring-offset-4 ring-offset-white">
                <AvatarImage src={post.authorAvatar} alt={post.authorName} />
                <AvatarFallback className="bg-emerald-500 text-white text-xl font-bold">
                  {post.authorName.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-lg text-gray-900">{post.authorName}</h4>
                    <p className="text-sm text-gray-500 font-medium">{post.authorTitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400 font-medium">
                      {formatDistanceToNow(post.timestamp, { addSuffix: true, locale: ru })}
                    </span>
                    {/* Кнопки редактирования и удаления для своего поста */}
                    {isOwnPost(post) && (
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => startEditPost(post)}
                          className="hover:bg-emerald-50 hover:text-emerald-600 rounded-xl h-9 w-9 p-0"
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => confirmDeletePost(post.id)}
                          className="hover:bg-red-50 hover:text-red-600 rounded-xl h-9 w-9 p-0"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Режим редактирования */}
            {editingPostId === post.id ? (
              <div className="space-y-4">
                <Textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="min-h-[120px] resize-none border-2 border-emerald-100/50 focus:border-emerald-400 rounded-2xl"
                  placeholder="Редактировать пост..."
                />
                
                {uploadedEditImages.length > 0 && (
                  <div className="grid grid-cols-1 gap-3">
                    {uploadedEditImages.map((image, index) => (
                      <div key={index} className="relative group">
                        <img 
                          src={image} 
                          alt={`Edit ${index + 1}`} 
                          className="w-full h-48 object-cover rounded-2xl border-2 border-emerald-100"
                        />
                        <button
                          onClick={() => setUploadedEditImages(prev => prev.filter((_, i) => i !== index))}
                          className="absolute top-2 right-2 size-8 bg-emerald-600 hover:bg-emerald-700 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg"
                        >
                          <X className="size-5 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <input
                    ref={editImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleEditImageUpload}
                  />
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={() => editImageInputRef.current?.click()}
                    className="rounded-xl"
                  >
                    <ImageIcon className="size-4 mr-2" />
                    Добавить фото
                  </Button>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline"
                      size="sm"
                      onClick={cancelEditPost}
                      className="rounded-xl"
                    >
                      Отмена
                    </Button>
                    <Button 
                      size="sm"
                      onClick={saveEditPost}
                      className="bg-emerald-500 hover:bg-emerald-600 rounded-xl"
                    >
                      Сохранить
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <p className="whitespace-pre-wrap text-base leading-relaxed text-gray-700">{post.content}</p>
                {post.image && (
                  <img 
                    src={post.image} 
                    alt="Post content" 
                    className="w-full rounded-2xl object-cover max-h-[500px] border-2 border-gray-100"
                  />
                )}
              </>
            )}
            
            {/* Actions - только если не в режиме редактирования */}
            {editingPostId !== post.id && (
              <>
                <div className="flex items-center gap-4 pt-4 border-t-2 border-gray-100">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleLike(post.id)}
                    className={`hover:bg-emerald-50 hover:text-emerald-600 transition-all rounded-xl px-4 h-11 font-semibold ${likedPosts.has(post.id) ? 'text-emerald-600 bg-emerald-50' : 'text-gray-600'}`}
                  >
                    <Heart 
                      className={`size-5 mr-2 ${likedPosts.has(post.id) ? 'fill-current' : ''}`} 
                    />
                    {post.likes + (likedPosts.has(post.id) ? 1 : 0)}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => toggleComments(post.id)}
                    className={`hover:bg-emerald-50 hover:text-emerald-600 transition-all rounded-xl px-4 h-11 font-semibold ${expandedPosts.has(post.id) ? 'text-emerald-600 bg-emerald-50' : 'text-gray-600'}`}
                  >
                    <MessageCircle className="size-5 mr-2" />
                    {(postComments[post.id]?.length || 0) + post.comments}
                  </Button>
                  <div className="relative">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setSharePostId(sharePostId === post.id ? null : post.id)}
                      className={`hover:bg-emerald-50 hover:text-emerald-600 transition-all rounded-xl px-4 h-11 font-semibold ${sharePostId === post.id ? 'text-emerald-600 bg-emerald-50' : 'text-gray-600'}`}
                    >
                      {copiedLink ? <Check className="size-5 mr-2" /> : <Share2 className="size-5 mr-2" />}
                      {copiedLink ? 'Скопировано' : 'Поделиться'}
                    </Button>
                    {/* Выпадающее меню "поделиться" */}
                    {sharePostId === post.id && (
                      <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-100 p-3 z-10">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleShare(post.id)}
                          className="w-full justify-start hover:bg-emerald-50 hover:text-emerald-600 rounded-lg h-11"
                        >
                          <Link2 className="size-4 mr-3" />
                          Копировать ссылку
                        </Button>
                        <p className="text-xs text-gray-400 mt-2 px-1">
                          Скопируйте ссылку и отправьте друзьям в сообщениях
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Секция комментариев */}
                {expandedPosts.has(post.id) && (
                  <div className="pt-4 border-t-2 border-gray-100 space-y-4">
                    {/* Форма добавления комментария */}
                    {currentUser ? (
                      <div className="flex gap-3">
                        <Avatar className="size-10 ring-2 ring-emerald-200/30">
                          {currentUser.avatar && <AvatarImage src={currentUser.avatar} />}
                          <AvatarFallback className="bg-emerald-500 text-white text-sm">
                            {currentUser.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex gap-2">
                          <Textarea
                            placeholder="Написать комментарий..."
                            value={newComments[post.id] || ''}
                            onChange={(e) => setNewComments(prev => ({ ...prev, [post.id]: e.target.value }))}
                            className="min-h-[60px] resize-none rounded-xl text-sm"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleAddComment(post.id)}
                            className="h-auto bg-emerald-500 hover:bg-emerald-600 rounded-xl px-4"
                          >
                            <Send className="size-4" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-2">
                        Войдите, чтобы комментировать
                      </p>
                    )}

                    {/* Список комментариев */}
                    {(postComments[post.id] || []).length > 0 && (
                      <div className="space-y-3">
                        {postComments[post.id].map(comment => (
                          <div key={comment.id} className="flex gap-3 p-3 bg-gray-50 rounded-xl">
                            <Avatar className="size-8 ring-2 ring-gray-200/30">
                              {comment.authorAvatar && <AvatarImage src={comment.authorAvatar} />}
                              <AvatarFallback className="bg-emerald-500 text-white text-xs">
                                {comment.authorName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-sm">{comment.authorName}</span>
                                <span className="text-xs text-gray-400">
                                  {formatDistanceToNow(comment.timestamp, { addSuffix: true, locale: ru })}
                                </span>
                                {isOwnComment(comment) && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => confirmDeleteComment(comment.id, post.id)}
                                    className="ml-auto h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="size-3" />
                                  </Button>
                                )}
                              </div>
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Модалка подтверждения удаления поста */}
      <AlertDialog open={deletePostDialogOpen} onOpenChange={setDeletePostDialogOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Удаление поста</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить этот пост? Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePost} className="bg-emerald-600 hover:bg-emerald-700 rounded-xl">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Модалка подтверждения удаления комментария */}
      <AlertDialog open={deleteCommentDialogOpen} onOpenChange={setDeleteCommentDialogOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Удаление комментария</AlertDialogTitle>
            <AlertDialogDescription>
              Вы уверены, что хотите удалить этот комментарий?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteComment} className="bg-emerald-600 hover:bg-emerald-700 rounded-xl">
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}