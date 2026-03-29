'use client';

import { type ReadingSession } from '../types/readings';

interface ReadingResultProps {
  session: ReadingSession;
}

export default function ReadingResult({ session }: ReadingResultProps) {
  if (session.status === 'failed') {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6 text-center">
        <p className="text-red-500">La lectura no pudo completarse. Intenta de nuevo.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-b from-purple-500/5 to-transparent p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">🔮</span>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          {session.reading_type_name}
        </h3>
        {session.was_free_trial && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-500">
            Prueba gratis
          </span>
        )}
      </div>

      <div className="prose prose-sm dark:prose-invert max-w-none">
        {session.ai_response?.split('\n').map((paragraph, i) => (
          <p key={i} className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-400">
        {new Date(session.created_at).toLocaleDateString('es', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </div>
    </div>
  );
}
