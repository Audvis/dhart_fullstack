'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useReadingTypes, useRequestReading } from '../hooks/useReadings';
import { useWallet } from '@/src/modules/economy/hooks/useEconomy';
import { useEconomyStore } from '@/src/modules/economy/store/economyStore';
import { type ReadingSession } from '../types/readings';
import ReadingForm from '../components/ReadingForm';
import ReadingResult from '../components/ReadingResult';

interface ReadingDetailScreenProps {
  slug: string;
}

export default function ReadingDetailScreen({ slug }: ReadingDetailScreenProps) {
  const { data: types, isLoading: typesLoading } = useReadingTypes();
  const { data: wallet } = useWallet();
  const requestReading = useRequestReading();
  const { refreshWallet } = useEconomyStore();
  const [result, setResult] = useState<ReadingSession | null>(null);

  const readingType = types?.find((t) => t.slug === slug);

  const handleSubmit = async (userInput: Record<string, string>) => {
    if (!readingType) {
      return;
    }

    try {
      const response = await requestReading.mutateAsync({
        reading_type_id: readingType.id,
        user_input: userInput,
      });
      setResult(response.session);
      refreshWallet();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al realizar lectura';
      if (message.includes('Creditos insuficientes')) {
        toast.error('No tienes suficientes creditos. Juega para ganar mas o compra creditos.');
      } else {
        toast.error(message);
      }
    }
  };

  if (typesLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="animate-pulse h-96 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  if (!readingType) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500">Tipo de lectura no encontrado</p>
      </div>
    );
  }

  const canUseFree =
    readingType.is_free_trial_eligible && (wallet?.free_readings_remaining ?? 0) > 0;
  const hasCredits = (wallet?.credits_balance ?? 0) >= readingType.credits_cost;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{readingType.name}</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">{readingType.description}</p>
        <div className="mt-3 flex items-center justify-center gap-3 text-sm">
          {canUseFree ? (
            <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 font-medium">
              Lectura gratis ({wallet?.free_readings_remaining} restantes)
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-500 font-medium">
              Costo: {readingType.credits_cost}{' '}
              {readingType.credits_cost === 1 ? 'credito' : 'creditos'}
            </span>
          )}
        </div>
      </div>

      {!result && (canUseFree || hasCredits) && (
        <ReadingForm slug={slug} onSubmit={handleSubmit} isLoading={requestReading.isPending} />
      )}

      {!result && !canUseFree && !hasCredits && (
        <div className="text-center py-8 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            No tienes creditos suficientes para esta lectura.
          </p>
          <p className="text-sm text-gray-400">
            Juega para ganar creditos o compra un paquete de creditos.
          </p>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <ReadingResult session={result} />
          <div className="flex justify-center">
            <button
              onClick={() => setResult(null)}
              className="px-6 py-2 rounded-xl border border-purple-500/30 text-purple-500 hover:bg-purple-500/10 transition-colors"
            >
              Nueva lectura
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
