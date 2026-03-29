'use client';

import { useState } from 'react';

interface ReadingFormProps {
  slug: string;
  onSubmit: (userInput: Record<string, string>) => void;
  isLoading: boolean;
}

export default function ReadingForm({ slug, onSubmit, isLoading }: ReadingFormProps) {
  const [question, setQuestion] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthPlace, setBirthPlace] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (slug === 'astral_chart') {
      if (!birthDate || !birthPlace) {
        return;
      }
      onSubmit({ birth_date: birthDate, birth_time: birthTime, birth_place: birthPlace });
    } else {
      if (!question.trim()) {
        return;
      }
      onSubmit({ question: question.trim() });
    }
  };

  if (slug === 'astral_chart') {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Fecha de nacimiento
          </label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Hora de nacimiento (aproximada)
          </label>
          <input
            type="time"
            value={birthTime}
            onChange={(e) => setBirthTime(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Lugar de nacimiento
          </label>
          <input
            type="text"
            value={birthPlace}
            onChange={(e) => setBirthPlace(e.target.value)}
            placeholder="Ciudad, Pais"
            required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !birthDate || !birthPlace}
          className="w-full py-3 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {isLoading ? 'Consultando las estrellas...' : 'Obtener mi carta astral'}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {slug === 'runes' ? 'Tu consulta para las runas' : 'Tu pregunta para el tarot'}
        </label>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            slug === 'runes'
              ? 'Escribe tu consulta para el oraculo de runas...'
              : 'Escribe tu pregunta para la lectura de tarot...'
          }
          rows={3}
          required
          className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none resize-none"
        />
      </div>
      <button
        type="submit"
        disabled={isLoading || !question.trim()}
        className="w-full py-3 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
      >
        {isLoading ? 'Realizando lectura...' : 'Consultar'}
      </button>
    </form>
  );
}
