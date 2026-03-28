'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useGames, useStartGame, useCompleteGame } from '../hooks/useGames';
import { useEconomyStore } from '@/src/modules/economy/store/economyStore';
import { Game, GameCompletePayload } from '../types/games';
import MemoryGame from '../components/games/MemoryGame';
import GameRewardToast from '../components/GameRewardToast';

interface GamePlayScreenProps {
  slug: string;
}

export default function GamePlayScreen({ slug }: GamePlayScreenProps) {
  const router = useRouter();
  const { data: games, isLoading } = useGames();
  const startGame = useStartGame();
  const completeGame = useCompleteGame();
  const { refreshWallet } = useEconomyStore();

  const [sessionId, setSessionId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const game = games?.find(g => g.slug === slug);

  const handleStart = async () => {
    if (!game) return;
    try {
      const session = await startGame.mutateAsync(game.id);
      setSessionId(session.id);
      setIsPlaying(true);
      setIsCompleted(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al iniciar';
      toast.error(message);
    }
  };

  const handleComplete = async (data: GameCompletePayload) => {
    if (!sessionId) return;
    try {
      const response = await completeGame.mutateAsync({ sessionId, data });
      setIsPlaying(false);
      setIsCompleted(true);
      refreshWallet();

      if (data.result === 'win') {
        toast(
          <GameRewardToast
            points={response.session.points_earned}
            credits={response.session.credits_earned}
            score={data.score}
          />
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al completar';
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="animate-pulse h-96 bg-gray-200 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500">Juego no encontrado</p>
        <button onClick={() => router.push('/games')} className="mt-4 text-primary hover:underline">
          Volver a juegos
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{game.name}</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">{game.description}</p>
        <div className="mt-3 flex items-center justify-center gap-3 text-sm">
          {game.points_reward > 0 && (
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
              +{game.points_reward} puntos al ganar
            </span>
          )}
          {game.credits_reward > 0 && (
            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-500 font-medium">
              +{game.credits_reward} creditos al ganar
            </span>
          )}
        </div>
      </div>

      {!isPlaying && !isCompleted && (
        <div className="flex justify-center">
          <button
            onClick={handleStart}
            disabled={startGame.isPending}
            className="px-8 py-3 rounded-xl bg-primary text-black font-bold text-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {startGame.isPending ? 'Iniciando...' : 'Jugar'}
          </button>
        </div>
      )}

      {isPlaying && (
        <GameRenderer game={game} onComplete={handleComplete} />
      )}

      {isCompleted && (
        <div className="flex flex-col items-center gap-4">
          <button
            onClick={handleStart}
            className="px-8 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/90 transition-colors"
          >
            Jugar de nuevo
          </button>
          <button
            onClick={() => router.push('/games')}
            className="text-gray-500 hover:text-primary transition-colors"
          >
            Volver a juegos
          </button>
        </div>
      )}
    </div>
  );
}

function GameRenderer({ game, onComplete }: { game: Game; onComplete: (data: GameCompletePayload) => void }) {
  switch (game.game_type) {
    case 'memory':
      return <MemoryGame config={game.config} onComplete={onComplete} />;
    default:
      return (
        <div className="text-center py-12 text-gray-500">
          Tipo de juego &quot;{game.game_type}&quot; no disponible aun.
        </div>
      );
  }
}
