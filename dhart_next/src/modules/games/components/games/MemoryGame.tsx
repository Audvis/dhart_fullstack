'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { type GameConfig } from '../../types/games';

// Simbolos misticos DHART por defecto
const DEFAULT_SYMBOLS = [
  '🌙',
  '⭐',
  '🔮',
  '🃏',
  '♠️',
  '🌿',
  '🦋',
  '💀',
  '👁️',
  '🐍',
  '🌹',
  '♦️',
  '🔥',
  '💎',
  '🌊',
  '⚡',
  '🍃',
  '❄️',
  '☀️',
  '🌈',
  '💫',
  '🎭',
  '🕯️',
  '🗝️',
  '🦅',
  '🐺',
  '🌸',
  '🎴',
  '🧿',
  '⚔️',
  '🏔️',
  '🌀',
];

interface MemoryCard {
  id: number;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryGameProps {
  config: GameConfig;
  totalPairsOverride?: number;
  timeLimitSeconds?: number;
  onComplete: (result: {
    score: number;
    result: 'win' | 'lose';
    game_data: Record<string, unknown>;
  }) => void;
}

export default function MemoryGame({
  config,
  totalPairsOverride,
  timeLimitSeconds,
  onComplete,
}: MemoryGameProps) {
  const totalPairs = totalPairsOverride || ((config.grid_size || 4) * (config.grid_size || 4)) / 2;
  const totalCards = totalPairs * 2;
  const cols = Math.ceil(Math.sqrt(totalCards));
  const symbols =
    (config.card_images as string[] | undefined)?.slice(0, totalPairs) ||
    DEFAULT_SYMBOLS.slice(0, totalPairs);
  const createDeck = () =>
    [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({
        id: index,
        symbol,
        isFlipped: false,
        isMatched: false,
      }));

  const [cards, setCards] = useState<MemoryCard[]>(() => createDeck());
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const timerRef = useRef<NodeJS.Timeout>();
  const completedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  // Timer con cuenta regresiva
  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
      setElapsedTime(elapsed);

      // Tiempo agotado
      if (timeLimitSeconds && elapsed >= timeLimitSeconds && !completedRef.current) {
        completedRef.current = true;
        clearInterval(timerRef.current);
        setTimeUp(true);
        onComplete({
          score: 0,
          result: 'lose',
          game_data: {
            moves,
            time_seconds: elapsed,
            total_pairs: totalPairs,
            reason: 'time_up',
          },
        });
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timeLimitSeconds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Verificar victoria
  useEffect(() => {
    if (matches === totalPairs && matches > 0 && !completedRef.current) {
      completedRef.current = true;
      clearInterval(timerRef.current);
      const timeSeconds = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
      const maxScore = config.max_possible_score || 1000;
      const movesPenalty = Math.max(0, moves - totalPairs) * 10;
      const timePenalty = timeSeconds * 2;
      const score = Math.max(0, maxScore - movesPenalty - timePenalty);

      setTimeout(() => {
        onComplete({
          score,
          result: 'win',
          game_data: {
            moves,
            time_seconds: timeSeconds,
            total_pairs: totalPairs,
          },
        });
      }, 800);
    }
  }, [matches, totalPairs]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCardClick = useCallback(
    (cardId: number) => {
      if (isLocked) {
        return;
      }

      const card = cards[cardId];
      if (card.isFlipped || card.isMatched) {
        return;
      }
      if (flippedIds.length >= 2) {
        return;
      }

      const newFlipped = [...flippedIds, cardId];
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)));
      setFlippedIds(newFlipped);

      if (newFlipped.length === 2) {
        setMoves((m) => m + 1);
        setIsLocked(true);

        const [firstId, secondId] = newFlipped;
        if (cards[firstId].symbol === cards[secondId].symbol) {
          // Match
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId ? { ...c, isMatched: true } : c,
              ),
            );
            setMatches((m) => m + 1);
            setFlippedIds([]);
            setIsLocked(false);
          }, 500);
        } else {
          // No match
          setTimeout(() => {
            setCards((prev) =>
              prev.map((c) =>
                c.id === firstId || c.id === secondId ? { ...c, isFlipped: false } : c,
              ),
            );
            setFlippedIds([]);
            setIsLocked(false);
          }, 1000);
        }
      }
    },
    [cards, flippedIds, isLocked],
  );

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const remaining = timeLimitSeconds ? Math.max(0, timeLimitSeconds - elapsedTime) : null;
  const isLowTime = remaining !== null && remaining <= 10;

  return (
    <div className="flex flex-col items-center gap-6 relative">
      {/* Time's up overlay */}
      {timeUp && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 rounded-2xl">
          <p className="text-2xl font-black text-red-400">Tiempo agotado</p>
        </div>
      )}

      {/* Stats */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
          <span className="text-gray-500 dark:text-gray-400">Movimientos</span>
          <span className="font-bold text-gray-900 dark:text-white">{moves}</span>
        </div>
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isLowTime ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}
        >
          <span className={isLowTime ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}>
            {remaining !== null ? 'Restante' : 'Tiempo'}
          </span>
          <span
            className={`font-bold ${isLowTime ? 'text-red-500 animate-pulse' : 'text-gray-900 dark:text-white'}`}
          >
            {formatTime(remaining !== null ? remaining : elapsedTime)}
          </span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
          <span className="text-gray-500 dark:text-gray-400">Pares</span>
          <span className="font-bold text-primary">
            {matches}/{totalPairs}
          </span>
        </div>
      </div>

      {/* Grid */}
      <div
        className="grid gap-3 w-full max-w-lg"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.isFlipped || card.isMatched || isLocked}
            className={`
              aspect-square rounded-xl text-2xl sm:text-3xl font-bold
              transition-all duration-300 transform
              ${
                card.isFlipped || card.isMatched
                  ? 'bg-gray-900 dark:bg-gray-100 rotate-y-0 scale-100 shadow-glow-sm'
                  : 'bg-gradient-to-br from-gray-800 to-gray-900 dark:from-gray-700 dark:to-gray-800 hover:scale-105 hover:shadow-glow-sm cursor-pointer'
              }
              ${card.isMatched ? 'opacity-70 ring-2 ring-primary' : ''}
              border border-gray-700 dark:border-gray-600
            `}
          >
            {card.isFlipped || card.isMatched ? (
              <span className="block animate-fade-in">{card.symbol}</span>
            ) : (
              <span className="text-primary text-xl">✦</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
