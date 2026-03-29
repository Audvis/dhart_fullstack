'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as readingsService from '../services/readings_service';
import { type ReadingRequestPayload } from '../types/readings';

export function useReadingTypes() {
  return useQuery({
    queryKey: ['readings', 'types'],
    queryFn: () => readingsService.getReadingTypes(),
  });
}

export function useRequestReading() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ReadingRequestPayload) => readingsService.requestReading(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['economy', 'wallet'] });
      queryClient.invalidateQueries({ queryKey: ['readings', 'history'] });
    },
  });
}

export function useReadingHistory(params?: {
  page?: number;
  per_page?: number;
  reading_type_id?: number;
}) {
  return useQuery({
    queryKey: ['readings', 'history', params],
    queryFn: () => readingsService.getReadingHistory(params),
  });
}

export function useReading(sessionId: number) {
  return useQuery({
    queryKey: ['readings', 'session', sessionId],
    queryFn: () => readingsService.getReading(sessionId),
    enabled: !!sessionId,
  });
}
