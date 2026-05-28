import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './index';

/**
 * Типизированные хуки для использования Redux в приложении
 * 
 * Заменяют стандартные useDispatch и useSelector с правильными типами
 * 
 * @example
 * ```typescript
 * const { currentUser } = useAppSelector(state => state.auth);
 * const dispatch = useAppDispatch();
 * ```
 * 
 * @note
 * Для данных, хранимых в localStorage (вакансии, мероприятия, менторы),
 * рекомендуется использовать напрямую сервисы, а не Redux.
 * Redux используется для:
 * - auth: текущий пользователь, аутентификация
 * - posts: лента новостей
 * - ui: состояние интерфейса (тема, модальные окна)
 */
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/**
 * Альтернатива: React Query
 * 
 * В будущем для серверного состояния рекомендуется рассмотреть React Query:
 * - Автоматическое кэширование и инвалидация
 * - Оптимистичные обновления
 * - Фоновое обновление
 * - Меньше boilerplate чем Redux
 * 
 * @example
 * ```typescript
 * const { data, isLoading } = useQuery({
 *   queryKey: ['vacancies'],
 *   queryFn: () => vacancyService.getAll(),
 * });
 * ```
 */
