import { useState, useEffect, useCallback } from 'react';
import { userEventsService } from '../services/userEventsService';
import { eventRegistrationService } from '../services/eventRegistrationService';
import { AlumniEvent, EventFilters } from '../types';

interface UseEventsOptions {
  userId?: string;
  autoLoad?: boolean;
  initialFilters?: EventFilters;
}

export function useEvents({ userId, autoLoad = true, initialFilters = {} }: UseEventsOptions = {}) {
  const [allEvents, setAllEvents] = useState<AlumniEvent[]>([]);
  const [userEvents, setUserEvents] = useState<AlumniEvent[]>([]);
  const [createdEvents, setCreatedEvents] = useState<AlumniEvent[]>([]);
  const [userRegistrations, setUserRegistrations] = useState<string[]>([]);
  const [filters, setFilters] = useState<EventFilters>(initialFilters);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey(prev => prev + 1), []);

  // Загрузка данных
  const loadData = useCallback(() => {
    setLoading(true);
    
    const all = userEventsService.getAllEvents();
    setAllEvents(all);
    
    if (userId) {
      setUserEvents(all.filter(event => 
        eventRegistrationService.isUserRegistered(event.id, userId)
      ));
      setCreatedEvents(userEventsService.getEventsByUser(userId));
      setUserRegistrations(eventRegistrationService.getUserRegisteredEventIds(userId));
    }
    
    setLoading(false);
  }, [userId, refreshKey]);

  useEffect(() => {
    if (autoLoad) {
      loadData();
    }
  }, [autoLoad, loadData, refreshKey]);

  // Фильтрация событий
  const filteredEvents = useCallback(() => {
    let result = [...allEvents];
    
    if (filters.types && filters.types.length > 0) {
      result = result.filter(e => filters.types!.includes(e.type));
    }
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(e => 
        e.title.toLowerCase().includes(searchLower) ||
        e.description.toLowerCase().includes(searchLower) ||
        e.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    if (filters.fromDate) {
      result = result.filter(e => e.date >= filters.fromDate!);
    }
    
    if (filters.toDate) {
      result = result.filter(e => e.date <= filters.toDate!);
    }
    
    if (filters.showOnlyVirtual) {
      result = result.filter(e => e.isVirtual);
    }
    
    if (filters.showOnlyUserCreated) {
      result = result.filter(e => e.isUserCreated);
    }
    
    return result;
  }, [allEvents, filters]);

  // Действия
  const createEvent = useCallback((eventData: any) => {
    const newEvent = userEventsService.createEvent(eventData);
    refresh();
    return newEvent;
  }, [refresh]);

  const deleteEvent = useCallback((eventId: string) => {
    const result = userEventsService.deleteEvent(eventId);
    if (result.success) refresh();
    return result.success;
  }, [refresh]);

  const register = useCallback((eventId: string, userName: string, userEmail: string) => {
    if (!userId) return false;
    const success = eventRegistrationService.registerForEvent(eventId, userId, userName, userEmail);
    if (success) refresh();
    return success;
  }, [userId, refresh]);

  const unregister = useCallback((eventId: string) => {
    if (!userId) return false;
    const success = eventRegistrationService.unregisterFromEvent(eventId, userId);
    if (success) refresh();
    return success;
  }, [userId, refresh]);

  const isRegistered = useCallback((eventId: string) => {
    return userId ? eventRegistrationService.isUserRegistered(eventId, userId) : false;
  }, [userId]);

  const getRegistrationCount = useCallback((eventId: string) => {
    return eventRegistrationService.getEventRegistrationCount(eventId);
  }, []);

  return {
    // Данные
    allEvents,
    userEvents,
    createdEvents,
    userRegistrations,
    filteredEvents: filteredEvents(),
    loading,
    
    // Фильтры
    filters,
    setFilters,
    
    // Действия
    refresh,
    createEvent,
    deleteEvent,
    register,
    unregister,
    isRegistered,
    getRegistrationCount,
  };
}