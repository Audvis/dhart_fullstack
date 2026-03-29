'use client';

import Link from 'next/link';
import { type ReadingType } from '../types/readings';

const READING_ICONS: Record<string, string> = {
  tarot_3card: '🃏',
  astral_chart: '⭐',
  runes: '🪨',
};

interface ReadingTypeCardProps {
  readingType: ReadingType;
  freeRemaining?: number;
}

export default function ReadingTypeCard({ readingType, freeRemaining }: ReadingTypeCardProps) {
  const icon = READING_ICONS[readingType.slug] || '🔮';
  const canUseFree = readingType.is_free_trial_eligible && (freeRemaining ?? 0) > 0;

  return (
    <Link href={`/readings/${readingType.slug}`}>
      <div className="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 transition-all duration-300 hover:shadow-glow-md hover:border-purple-500/50 cursor-pointer">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-purple-500 transition-colors">
              {readingType.name}
            </h3>
            <span className="text-3xl">{icon}</span>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
            {readingType.description}
          </p>

          <div className="flex items-center gap-3 text-xs">
            <span className="px-2 py-1 rounded-full bg-purple-500/10 text-purple-500 font-medium">
              {readingType.credits_cost} {readingType.credits_cost === 1 ? 'credito' : 'creditos'}
            </span>
            {canUseFree && (
              <span className="px-2 py-1 rounded-full bg-green-500/10 text-green-500 font-medium">
                Prueba gratis disponible
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
