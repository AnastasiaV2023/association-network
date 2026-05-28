import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import postsReducer from './postsSlice';
import uiReducer from './uiSlice';

/**
 * Redux store configuration
 * 
 * Используемые слайсы:
 * - auth: аутентификация и состояние пользователя
 * - posts: лента новостей и взаимодействие с постами
 * - ui: глобальное состояние интерфейса (тема, модальные окна, уведомления)
 * 
 * Примечание: Данные мероприятий, вакансий, менторства хранятся в localStorage
 * через сервисы для упрощения демонстрации без бэкенда
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postsReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these paths in the state for serialization checks
        // This is needed for Set objects in postsSlice
        ignoredActions: ['posts/toggleLike'],
        ignoredPaths: ['posts.likedPosts'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
