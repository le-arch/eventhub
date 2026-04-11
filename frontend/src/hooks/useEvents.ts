import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import  eventsApi  from '../services/api';
import toast from 'react-hot-toast';

// Types for better type safety
interface EventFilters {
  category?: string;
  limit?: number;
  offset?: number;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
    };
  };
}

interface CreateEventData {
  title: string;
  description: string;
  category: string;
  location: string;
  startTime: string;
  endTime: string;
  imageUrl?: string;
  capacity?: number;
  price?: number;
}

interface UpdateEventData {
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  startTime?: string;
  endTime?: string;
  imageUrl?: string;
  capacity?: number;
  price?: number;
  status?: string;
}

interface RSVPData {
  eventId: string;
  status: string;
  tickets?: number;
}

interface CommentData {
  eventId: string;
  content: string;
}

// Hook for fetching multiple events with filters
export const useEvents = (filters?: EventFilters) => {
  return useQuery({
    queryKey: ['events', filters],
    queryFn: () => eventsApi.getEvents(filters).then(res => res.data),
  });
};

// Hook for fetching a single event by ID
export const useEvent = (id: string) => {
  return useQuery({
    queryKey: ['event', id],
    queryFn: () => eventsApi.getEvent(id).then(res => res.data.event),
    enabled: !!id,
  });
};

// Hook for creating a new event
export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateEventData) => eventsApi.createEvent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event created successfully!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to create event');
    },
  });
};

// Hook for updating an existing event
export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEventData }) =>
      eventsApi.updateEvent(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event updated successfully!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to update event');
    },
  });
};

// Hook for deleting an event
export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => eventsApi.deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.success('Event deleted successfully!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to delete event');
    },
  });
};

// Hook for RSVP to an event
export const useRSVP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, status, tickets }: RSVPData) =>
      eventsApi.rsvp(eventId, status, tickets),
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      toast.success('RSVP updated!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to update RSVP');
    },
  });
};

// Hook for adding a comment to an event
export const useAddComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ eventId, content }: CommentData) =>
      eventsApi.addComment(eventId, content),
    onSuccess: (_, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      toast.success('Comment added!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to add comment');
    },
  });
};

// Hook for saving an event to user's saved list
export const useSaveEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => eventsApi.saveEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedEvents'] });
      toast.success('Event saved!');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to save event');
    },
  });
};

// Hook for removing an event from saved list
export const useUnsaveEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => eventsApi.unsaveEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedEvents'] });
      toast.success('Event removed from saved');
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.error || 'Failed to unsave event');
    },
  });
};

// Hook for fetching saved events
export const useSavedEvents = (enabled = true) => {
  return useQuery({
    queryKey: ['savedEvents'],
    queryFn: () => eventsApi.getSavedEvents().then(res => res.data.events),
    enabled,
  });
};