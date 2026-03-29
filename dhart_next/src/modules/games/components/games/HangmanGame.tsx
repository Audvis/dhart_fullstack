'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { type HangmanLevel, getWordForLevel } from '../../config/hangmanLevels';

interface HangmanGameProps {
  level: HangmanLevel;
  onComplete: (result: {
    score: number;
    result: 'win' | 'lose';
    game_data: Record<string, unknown>;
  }) => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function HangmanGame({ level, onComplete }: HangmanGameProps) {
  const [word] = useState(() => getWordForLevel(level));
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<NodeJS.Timeout>();
  const completedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  const wrongGuesses = Array.from(guessedLetters).filter((l) => !word.includes(l));
  const wrongCount = wrongGuesses.length;
  const maxWrong = level.maxWrongGuesses;
  const remaining = Math.max(0, level.timeLimitSeconds - elapsedTime);
  const isLowTime = remaining <= 10;

  // Letras reveladas: primera, ultima, y las adivinadas
  const revealedPositions = new Set<number>();
  revealedPositions.add(0);
  revealedPositions.add(word.length - 1);

  const isWin = word
    .split('')
    .every((letter, i) => revealedPositions.has(i) || guessedLetters.has(letter));
  const isLose = wrongCount >= maxWrong;
  const isTimeUp = elapsedTime >= level.timeLimitSeconds;
  const gameOver = isWin || isLose || isTimeUp;

  // Timer
  useEffect(() => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
      setElapsedTime(elapsed);

      if (elapsed >= level.timeLimitSeconds && !completedRef.current) {
        completedRef.current = true;
        clearInterval(timerRef.current);
        onComplete({
          score: 0,
          result: 'lose',
          game_data: {
            word,
            wrong_guesses: wrongCount,
            time_seconds: elapsed,
            reason: 'time_up',
          },
        });
      }
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [level.timeLimitSeconds]); // eslint-disable-line react-hooks/exhaustive-deps

  // Win/Lose
  useEffect(() => {
    if (completedRef.current) {
      return;
    }

    if (isWin) {
      completedRef.current = true;
      clearInterval(timerRef.current);
      const timeSeconds = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
      const maxScore = 1000;
      const wrongPenalty = wrongCount * (maxScore / maxWrong);
      const timePenalty = timeSeconds * 2;
      const score = Math.max(0, Math.round(maxScore - wrongPenalty - timePenalty));

      setTimeout(() => {
        onComplete({
          score,
          result: 'win',
          game_data: {
            word,
            wrong_guesses: wrongCount,
            time_seconds: timeSeconds,
            total_letters: word.length,
          },
        });
      }, 600);
    } else if (isLose) {
      completedRef.current = true;
      clearInterval(timerRef.current);
      const timeSeconds = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);

      setTimeout(() => {
        onComplete({
          score: 0,
          result: 'lose',
          game_data: {
            word,
            wrong_guesses: wrongCount,
            time_seconds: timeSeconds,
            reason: 'max_wrong',
          },
        });
      }, 600);
    }
  }, [isWin, isLose]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGuess = useCallback(
    (letter: string) => {
      if (gameOver || guessedLetters.has(letter)) {
        return;
      }
      setGuessedLetters((prev) => {
        const next = new Set(Array.from(prev));
        next.add(letter);
        return next;
      });
    },
    [gameOver, guessedLetters],
  );

  // Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const letter = e.key.toUpperCase();
      if (ALPHABET.includes(letter)) {
        handleGuess(letter);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGuess]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Stats */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-lg ${isLowTime ? 'bg-red-100 dark:bg-red-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}
        >
          <span className={isLowTime ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}>
            Restante
          </span>
          <span
            className={`font-bold ${isLowTime ? 'text-red-500 animate-pulse' : 'text-gray-900 dark:text-white'}`}
          >
            {formatTime(remaining)}
          </span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
          <span className="text-gray-500 dark:text-gray-400">Errores</span>
          <span
            className={`font-bold ${wrongCount >= maxWrong - 1 ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}
          >
            {wrongCount}/{maxWrong}
          </span>
        </div>
      </div>

      {/* Hangman drawing */}
      <div className="relative w-48 h-56">
        <HangmanDrawing wrongCount={wrongCount} />
      </div>

      {/* Word display */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {word.split('').map((letter, i) => {
          const isRevealed = revealedPositions.has(i) || guessedLetters.has(letter);
          return (
            <div
              key={i}
              className={`
                w-10 h-12 sm:w-12 sm:h-14 flex items-center justify-center rounded-lg text-xl sm:text-2xl font-black
                border-2 transition-all duration-300
                ${
                  isRevealed
                    ? 'border-primary/50 bg-primary/10 text-primary'
                    : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50'
                }
                ${gameOver && !isRevealed ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-500' : ''}
              `}
            >
              {isRevealed || gameOver ? letter : ''}
            </div>
          );
        })}
      </div>

      {/* Game over message */}
      {gameOver && isLose && (
        <p className="text-red-500 font-bold text-lg">La palabra era: {word}</p>
      )}

      {/* Keyboard */}
      {!gameOver && (
        <div className="flex flex-wrap justify-center gap-2 max-w-md">
          {ALPHABET.map((letter) => {
            const isGuessed = guessedLetters.has(letter);
            const isWrong = isGuessed && !word.includes(letter);
            const isCorrect = isGuessed && word.includes(letter);

            return (
              <button
                key={letter}
                onClick={() => handleGuess(letter)}
                disabled={isGuessed || gameOver}
                className={`
                  w-9 h-10 sm:w-10 sm:h-11 rounded-lg font-bold text-sm transition-all duration-150
                  ${
                    isCorrect
                      ? 'bg-primary/20 text-primary border border-primary/40'
                      : isWrong
                        ? 'bg-red-100 dark:bg-red-900/30 text-red-400 border border-red-300 dark:border-red-800'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-primary/50 hover:bg-primary/10 cursor-pointer'
                  }
                  ${isGuessed ? 'opacity-60 cursor-not-allowed' : ''}
                `}
              >
                {letter}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Dibujo del ahorcado SVG
function HangmanDrawing({ wrongCount }: { wrongCount: number }) {
  const parts = [
    // 1: Base
    <line
      key="base"
      x1="20"
      y1="200"
      x2="140"
      y2="200"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />,
    // 2: Poste vertical
    <line
      key="pole"
      x1="50"
      y1="200"
      x2="50"
      y2="30"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />,
    // 3: Poste horizontal
    <line
      key="top"
      x1="50"
      y1="30"
      x2="130"
      y2="30"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    />,
    // 4: Cuerda
    <line
      key="rope"
      x1="130"
      y1="30"
      x2="130"
      y2="55"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />,
    // 5: Cabeza
    <circle key="head" cx="130" cy="70" r="15" fill="none" stroke="currentColor" strokeWidth="2" />,
    // 6: Cuerpo
    <line
      key="body"
      x1="130"
      y1="85"
      x2="130"
      y2="135"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />,
    // 7: Brazo izquierdo
    <line
      key="left-arm"
      x1="130"
      y1="100"
      x2="105"
      y2="120"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />,
    // 8: Brazo derecho
    <line
      key="right-arm"
      x1="130"
      y1="100"
      x2="155"
      y2="120"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />,
    // 9: Pierna izquierda
    <line
      key="left-leg"
      x1="130"
      y1="135"
      x2="105"
      y2="165"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />,
    // 10: Pierna derecha
    <line
      key="right-leg"
      x1="130"
      y1="135"
      x2="155"
      y2="165"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />,
  ];

  // Mapear wrongCount a las partes visibles segun maxWrong
  // Si maxWrong es 8, saltamos base y poste (siempre visibles) y mostramos del 3 en adelante
  // Si maxWrong es menor, agrupamos partes

  return (
    <svg viewBox="0 0 180 210" className="w-full h-full text-gray-400 dark:text-gray-500">
      {/* Siempre visible: base y poste */}
      {parts[0]}
      {parts[1]}
      {/* Partes progresivas */}
      {parts.slice(2).filter((_, i) => i < wrongCount)}
    </svg>
  );
}
