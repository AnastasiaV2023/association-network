import { useState, useEffect } from 'react';
import { useAppSelector } from '../store/hooks';
import { PostFeed } from './PostFeed';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useNavigate } from 'react-router';
import { postsService } from './services/postsService'; 
import { Post } from './types';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

const POSTS_PER_PAGE = 10;

export function FeedPage() {
  const { currentUser, isAuthenticated } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);

  // Пагинация
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    // Имитация загрузки
    setTimeout(() => {
      setAllPosts(postsService.getAllPosts());
      setLoading(false);
    }, 300);
  }, [refreshKey]);

  // Расчёт постов для текущей страницы
  const totalPages = Math.ceil(allPosts.length / POSTS_PER_PAGE);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const endIndex = startIndex + POSTS_PER_PAGE;
  const currentPosts = allPosts.slice(startIndex, endIndex);

  const handlePostCreated = () => {
    setRefreshKey(prev => prev + 1);
    setCurrentPage(1); // Переходим на первую страницу при создании нового поста
  };

  const handlePostUpdated = () => {
    setRefreshKey(prev => prev + 1);
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Hero Welcome Card */}
      <Card className="relative overflow-hidden border-2 border-emerald-100/50 shadow-2xl shadow-emerald-500/10 rounded-3xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-teal-400/20 to-emerald-400/20 rounded-full blur-3xl"></div>
        
        <CardContent className="relative pt-10 pb-10 px-8">
          <div className="flex items-start gap-6">
            <div className="flex-1">
              <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent leading-tight">
                {currentUser ? `Добро пожаловать! 🎉` : 'Добро пожаловать в ассоциацию выпускников! 👋'}
              </h2>
              <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
                Поделитесь опытом и мыслями с ассоциацией
              </p>
              {!isAuthenticated && (
                <Button 
                  className="mt-8 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 text-white font-semibold px-8 h-14 rounded-2xl transition-all text-lg" 
                  onClick={() => navigate('/login')}
                >
                  Присоединиться
                </Button>
              )}
            </div>
            <div className="hidden lg:block">
              <div className="size-32 rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-2xl shadow-emerald-500/30 rotate-6 hover:rotate-0 transition-transform">
                <span className="text-6xl">🎓</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Индикатор загрузки */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-10 text-emerald-500 animate-spin" />
          <span className="ml-3 text-gray-500">Загрузка постов...</span>
        </div>
      ) : (
        <>
          <PostFeed 
            posts={currentPosts} 
            currentUser={currentUser ? { 
              id: currentUser.id,
              name: currentUser.name, 
              avatar: currentUser.avatar 
            } : null}
            onPostCreated={handlePostCreated}
            onPostUpdated={handlePostUpdated}
          />
          
          {/* Пагинация */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between py-4">
              <Button
                variant="outline"
                onClick={goToPrevPage}
                disabled={currentPage === 1}
                className="rounded-xl"
              >
                <ChevronLeft className="size-4 mr-2" />
                Предыдущая
              </Button>
              
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={`rounded-xl w-10 ${currentPage === page ? 'bg-emerald-500 hover:bg-emerald-600' : ''}`}
                  >
                    {page}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="rounded-xl"
              >
                Следующая
                <ChevronRight className="size-4 ml-2" />
              </Button>
            </div>
          )}
          
          <p className="text-center text-sm text-gray-500">
            Страница {currentPage} из {totalPages} • Всего постов: {allPosts.length}
          </p>
        </>
      )}
    </div>
  );
}