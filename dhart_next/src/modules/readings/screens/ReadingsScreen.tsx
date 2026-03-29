'use client';

import { useReadingTypes } from '../hooks/useReadings';
import { useWallet } from '@/src/modules/economy/hooks/useEconomy';
import ReadingTypeCard from '../components/ReadingTypeCard';

export default function ReadingsScreen() {
  const { data: types, isLoading, error } = useReadingTypes();
  const { data: wallet } = useWallet();

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-red-500">Error al cargar lecturas</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Lecturas Misticas</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Explora el tarot, la astrologia y las runas con inteligencia artificial.
        </p>
        {wallet && wallet.free_readings_remaining > 0 && (
          <p className="mt-2 text-sm text-green-500">
            Tienes {wallet.free_readings_remaining}{' '}
            {wallet.free_readings_remaining === 1 ? 'lectura gratis' : 'lecturas gratis'}{' '}
            disponibles
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {types?.map((type) => (
          <ReadingTypeCard
            key={type.id}
            readingType={type}
            freeRemaining={wallet?.free_readings_remaining}
          />
        ))}
      </div>
    </div>
  );
}
