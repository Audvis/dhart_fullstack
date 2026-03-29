'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { GameConfig } from '../../types/games';

// Simbolos misticos DHART por defecto
const DEFAULT_SYMBOLS = [
  '🌙', '⭐', '🔮', '🃏', '♠️', '🌿',
  '🦋', '💀', '👁️', '🐍', '🌹', '♦️',
];

interface MemoryCard {
  id: number;
  symbol: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface MemoryGameProps {
  config: GameConfig;
  onComplete: (result: { score: number; result: 'win' | 'lose'; game_data: Record<string, unknown> }) => void;
}

export default function MemoryGame({ config, onComplete }: MemoryGameProps) {
  const gridSize = config.grid_size || 4;
  const totalPairs = (gridSize * gridSize) / 2;
  const symbols = (config.card_images as string[] | undefined)?.slice(0, totalPairs) ||
    DEFAULT_SYMBOLS.slice(0, totalPairs);

  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout>();

  // Inicializar tablero
  useEffect(() => {
    const deck = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({
        id: index,
        symbol,
        isFlipped: false,
        isMatched: false,
      }));
    setCards(deck);
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [startTime]);

  // Verificar victoria
  useEffect(() => {
    if (matches === totalPairs && matches > 0) {
      clearInterval(timerRef.current);
      const timeSeconds = Math.floor((Date.now() - startTime) / 1000);
      // Score: mas rapido y menos movimientos = mejor score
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
  }, [matches, totalPairs]);  // eslint-disable-line react-hooks/exhaustive-deps

  const handleCardClick = useCallback((cardId: number) => {
    if (isLocked) return;

    const card = cards[cardId];
    if (card.isFlipped || card.isMatched) return;
    if (flippedIds.length >= 2) return;

    const newFlipped = [...flippedIds, cardId];
    setCards(prev => prev.map(c =>
      c.id === cardId ? { ...c, isFlipped: true } : c
    ));
    setFlippedIds(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setIsLocked(true);

      const [firstId, secondId] = newFlipped;
      if (cards[firstId].symbol === cards[secondId].symbol) {
        // Match
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === firstId || c.id === secondId
              ? { ...c, isMatched: true }
              : c
          ));
          setMatches(m => m + 1);
          setFlippedIds([]);
          setIsLocked(false);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(c =>
            c.id === firstId || c.id === secondId
              ? { ...c, isFlipped: false }
              : c
          ));
          setFlippedIds([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  }, [cards, flippedIds, isLocked]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Stats */}
      <div className="flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
          <span className="text-gray-500 dark:text-gray-400">Movimientos</span>
          <span className="font-bold text-gray-900 dark:text-white">{moves}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
          <span className="text-gray-500 dark:text-gray-400">Tiempo</span>
          <span className="font-bold text-gray-900 dark:text-white">{formatTime(elapsedTime)}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
          <span className="text-gray-500 dark:text-gray-400">Pares</span>
          <span className="font-bold text-primary">{matches}/{totalPairs}</span>
        </div>
      </div>

      {/* Grid */}
      <div
        className="grid gap-3 w-full max-w-lg"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {cards.map((card) => (
          <button
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            disabled={card.isFlipped || card.isMatched || isLocked}
            className={`
              aspect-square rounded-xl text-2xl sm:text-3xl font-bold
              transition-all duration-300 transform
              ${card.isFlipped || card.isMatched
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
