import {
  type ReadingType,
  type ReadingSession,
  type ReadingRequestPayload,
  type ReadingResponse,
} from '../types/readings';
import { fetchUserApi } from '@/src/modules/economy/services/user_api';

export async function getReadingTypes(): Promise<ReadingType[]> {
  return fetchUserApi<ReadingType[]>('readings/types');
}

export async function getReadingType(typeId: number): Promise<ReadingType> {
  return fetchUserApi<ReadingType>(`readings/types/${typeId}`);
}

export async function requestReading(data: ReadingRequestPayload): Promise<ReadingResponse> {
  return fetchUserApi<ReadingResponse>('readings/sessions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getReadingHistory(params?: {
  page?: number;
  per_page?: number;
  reading_type_id?: number;
}): Promise<{ sessions: ReadingSession[]; total: number; page: number; pages: number }> {
  const searchParams = new URLSearchParams();
  if (params?.page) {
    searchParams.set('page', String(params.page));
  }
  if (params?.per_page) {
    searchParams.set('per_page', String(params.per_page));
  }
  if (params?.reading_type_id) {
    searchParams.set('reading_type_id', String(params.reading_type_id));
  }
  const query = searchParams.toString();
  return fetchUserApi(`readings/sessions${query ? `?${query}` : ''}`);
}

export async function getReading(sessionId: number): Promise<ReadingSession> {
  return fetchUserApi<ReadingSession>(`readings/sessions/${sessionId}`);
}
