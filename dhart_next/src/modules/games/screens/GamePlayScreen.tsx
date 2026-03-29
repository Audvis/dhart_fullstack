'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useGames, useStartGame, useCompleteGame, useGameHistory } from '../hooks/useGames';
import { useEconomyStore } from '@/src/modules/economy/store/economyStore';
import { type Game, type GameCompletePayload } from '../types/games';
import MemoryGame from '../components/games/MemoryGame';
import HangmanGame from '../components/games/HangmanGame';
import TriviaGame from '../components/games/TriviaGame';
import GameRewardToast from '../components/GameRewardToast';
import { MEMORY_LEVELS, type MemoryLevel } from '../config/memoryLevels';
import { HANGMAN_LEVELS, type HangmanLevel } from '../config/hangmanLevels';
import { TRIVIA_LEVELS, type TriviaLevel } from '../config/triviaLevels';

interface GamePlayScreenProps {
  slug: string;
}

export default function GamePlayScreen({ slug }: GamePlayScreenProps) {
  const router = useRouter();
  const { data: games, isLoading } = useGames();
  const { data: history } = useGameHistory({ per_page: 100 });
  const startGame = useStartGame();
  const completeGame = useCompleteGame();
  const { refreshWallet } = useEconomyStore();

  type GameLevel = MemoryLevel | HangmanLevel | TriviaLevel;

  const [sessionId, setSessionId] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [lastResult, setLastResult] = useState<'win' | 'lose' | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<GameLevel | null>(null);

  const game = games?.find((g) => g.slug === slug);

  const gameLevels: GameLevel[] =
    game?.game_type === 'hangman'
      ? HANGMAN_LEVELS
      : game?.game_type === 'trivia'
        ? TRIVIA_LEVELS
        : MEMORY_LEVELS;

  // Niveles completados a partir del historial de sesiones
  const completedLevels = useMemo(() => {
    const sessions = (history as any)?.sessions || history?.transactions || [];
    if (!sessions.length || !game) {
      return new Set<number>();
    }
    const completed = new Set<number>();
    for (const session of sessions) {
      if (
        session.game_id === game.id &&
        session.status === 'completed' &&
        session.result === 'win' &&
        session.game_data?.level
      ) {
        completed.add(session.game_data.level as number);
      }
    }
    return completed;
  }, [history, game]);

  const handleStart = async (level: GameLevel) => {
    if (!game) {
      return;
    }
    if (completedLevels.has(level.level)) {
      toast.error('Ya completaste este nivel');
      return;
    }
    try {
      const session = await startGame.mutateAsync(game.id);
      setSessionId(session.id);
      setSelectedLevel(level);
      setIsPlaying(true);
      setIsCompleted(false);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al iniciar';
      toast.error(message);
    }
  };

  const handleComplete = async (data: GameCompletePayload) => {
    if (!sessionId || !selectedLevel) {
      return;
    }
    try {
      const enrichedData = {
        ...data,
        game_data: {
          ...data.game_data,
          level: selectedLevel.level,
          level_name: selectedLevel.name,
          points_reward: selectedLevel.pointsReward,
        },
      };
      const response = await completeGame.mutateAsync({ sessionId, data: enrichedData });
      setIsPlaying(false);
      setIsCompleted(true);
      setLastResult(data.result);
      refreshWallet();

      if (data.result === 'win') {
        toast(
          <GameRewardToast
            points={response.session.points_earned}
            credits={response.session.credits_earned}
            score={data.score}
          />,
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al completar';
      toast.error(message);
    }
  };

  const handleBackToLevels = () => {
    setIsPlaying(false);
    setIsCompleted(false);
    setSelectedLevel(null);
    setSessionId(null);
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

  // Pantalla de juego activo
  if (isPlaying && selectedLevel) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Nivel {selectedLevel.level} — {selectedLevel.name}
          </p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{game.name}</h1>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            +{selectedLevel.pointsReward} puntos al ganar
          </span>
        </div>
        <GameRenderer game={game} level={selectedLevel} onComplete={handleComplete} />
      </div>
    );
  }

  // Pantalla post-juego
  if (isCompleted && selectedLevel) {
    const won = lastResult === 'win';
    const nextLevel = won ? gameLevels.find((l) => l.level === selectedLevel.level + 1) : null;

    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <h2 className={`text-2xl font-bold ${won ? 'text-primary' : 'text-red-500'}`}>
            {won ? `Nivel ${selectedLevel.level} completado` : 'No lograste pasar el nivel'}
          </h2>
          <div className="flex gap-3">
            {won && nextLevel && !completedLevels.has(nextLevel.level) && (
              <button
                onClick={() => handleStart(nextLevel)}
                disabled={startGame.isPending}
                className="px-6 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                Siguiente nivel
              </button>
            )}
            {!won && (
              <button
                onClick={() => handleStart(selectedLevel)}
                disabled={startGame.isPending}
                className="px-6 py-3 rounded-xl bg-primary text-black font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                Intentar de nuevo
              </button>
            )}
            <button
              onClick={handleBackToLevels}
              className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Ver niveles
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Selector de niveles
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{game.name}</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">{game.description}</p>
        <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
          {completedLevels.size} de {gameLevels.length} niveles completados
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {gameLevels.map((level) => {
          const isCompleted = completedLevels.has(level.level);
          const isLocked = level.level > 1 && !completedLevels.has(level.level - 1) && !isCompleted;

          return (
            <button
              key={level.level}
              onClick={() => !isCompleted && !isLocked && handleStart(level)}
              disabled={isCompleted || isLocked || startGame.isPending}
              className={`
                relative flex flex-col items-center gap-2 p-5 rounded-2xl border transition-all duration-200 text-center
                ${
                  isCompleted
                    ? 'border-primary/30 bg-primary/5 opacity-60 cursor-not-allowed'
                    : isLocked
                      ? 'border-gray-200 dark:border-gray-800 opacity-40 cursor-not-allowed'
                      : 'border-gray-200 dark:border-gray-800 hover:border-primary/50 hover:shadow-glow-sm cursor-pointer'
                }
              `}
            >
              {isCompleted && (
                <div className="absolute top-2 right-2">
                  <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
              {isLocked && (
                <div className="absolute top-2 right-2">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
              )}
              <span className="text-2xl font-black text-gray-900 dark:text-white">
                {level.level}
              </span>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400 leading-tight">
                {level.name}
              </span>
              <span className="text-xs text-primary font-bold">+{level.pointsReward} pts</span>
              <span className="text-[10px] text-gray-400">
                {'totalPairs' in level
                  ? `${level.totalPairs} pares`
                  : 'maxWrongGuesses' in level
                    ? `${(level as HangmanLevel).maxWrongGuesses} intentos`
                    : `${(level as TriviaLevel).questionsPerRound} preguntas`}
                {' · '}
                {level.timeLimitSeconds}s
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={() => router.push('/entertainment')}
          className="text-gray-500 hover:text-primary transition-colors text-sm"
        >
          Volver a entretenimiento
        </button>
      </div>
    </div>
  );
}

function GameRenderer({
  game,
  level,
  onComplete,
}: {
  game: Game;
  level: MemoryLevel | HangmanLevel | TriviaLevel;
  onComplete: (data: GameCompletePayload) => void;
}) {
  switch (game.game_type) {
    case 'memory':
      return (
        <MemoryGame
          config={{
            ...game.config,
            grid_size: (level as MemoryLevel).gridSize,
            max_possible_score: (level as MemoryLevel).maxScore,
          }}
          totalPairsOverride={(level as MemoryLevel).totalPairs}
          timeLimitSeconds={level.timeLimitSeconds}
          onComplete={onComplete}
        />
      );
    case 'hangman':
      return <HangmanGame level={level as HangmanLevel} onComplete={onComplete} />;
    case 'trivia':
      return <TriviaGame level={level as TriviaLevel} onComplete={onComplete} />;
    default:
      return (
        <div className="text-center py-12 text-gray-500">
          Tipo de juego &quot;{game.game_type}&quot; no disponible aun.
        </div>
      );
  }
}
