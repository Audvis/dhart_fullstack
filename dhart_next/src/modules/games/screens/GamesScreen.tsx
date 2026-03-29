'use client';

import { useGames } from '../hooks/useGames';
import GameCard from '../components/GameCard';

export default function GamesScreen() {
  const { data: games, isLoading, error } = useGames();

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
        <p className="text-red-500">Error al cargar juegos</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Juegos</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Juega, gana puntos y creditos. Canjea tus puntos por productos exclusivos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games?.map((game) => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>

      {games?.length === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          No hay juegos disponibles por el momento.
        </div>
      )}
    </div>
  );
}
