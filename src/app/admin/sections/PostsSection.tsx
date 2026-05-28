import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Avatar, AvatarFallback } from '../../components/ui/avatar';
import { MessageSquare, Heart, Search, Trash2, FilterX } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Post } from '../../post/types';
import { getInitials } from '../../config/helpers';
import { DeletePostDialog, ViewPostsDialog } from '../dialogs/AdminDialogs';
import { postsService } from '../../post/services/postsService';
import { toast } from 'sonner';

interface PostsSectionProps {
  posts: Post[];
  onRefresh: () => void;
}

export function PostsSection({ posts, onRefresh }: PostsSectionProps) {
  const [search, setSearch] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const filteredPosts = posts.filter(p => !search || p.content.toLowerCase().includes(search.toLowerCase()));


  const handleDeletePost = () => {
    if (selectedPost) {
      const result = postsService.deletePost(selectedPost.id);
      if (result.success) {
        toast.success(`Пост от ${selectedPost.authorName} удален`);
        setDeleteDialogOpen(false);
        onRefresh();
      } else {
        toast.error(result.error || 'Не удалось удалить пост');
      }
    }
  };

  return (
    <>
      {/* Список постов */}
      <Card className="rounded-3xl">
        <CardHeader><CardTitle className="text-2xl">Управление постами</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" /><Input placeholder="Поиск постов..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" /></div>
            <Button variant="outline" onClick={() => setSearch('')}><FilterX className="size-4 mr-2" />Сбросить</Button>
          </div>

          <div className="space-y-3">
            {filteredPosts.map(post => (
              <div key={post.id} className="p-4 bg-gray-50 rounded-xl border hover:border-emerald-300 transition-all cursor-pointer" onClick={() => { setSelectedPost(post); setViewDialogOpen(true); }}>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Avatar className="size-8"><AvatarFallback className="bg-emerald-500 text-white text-xs">{getInitials(post.authorName)}</AvatarFallback></Avatar>
                      <div><span className="font-semibold">{post.authorName}</span><p className="text-xs text-gray-400">{formatDistanceToNow(new Date(post.timestamp), { addSuffix: true, locale: ru })}</p></div>
                    </div>
                    <p className="text-gray-700">{post.content}</p>
                    <div className="flex items-center gap-3 text-sm text-gray-500 mt-2"><Heart className="size-4" />{post.likes}<MessageSquare className="size-4 ml-2" />{post.comments}</div>
                  </div>
                  <div className="flex gap-1 ml-4">
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedPost(post); setDeleteDialogOpen(true); }} className="text-red-500"><Trash2 className="size-4" /></Button>
                  </div>
                </div>
              </div>
            ))}
            {filteredPosts.length === 0 && <div className="text-center py-8 text-gray-500">Посты не найдены</div>}
          </div>
        </CardContent>
      </Card>

      {/* Диалог */}
      <DeletePostDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} post={selectedPost} onConfirm={handleDeletePost} />
      <ViewPostsDialog open={viewDialogOpen} onOpenChange={setViewDialogOpen} post={selectedPost} />
    </>
  );
}