'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  type TriviaLevel,
  type TriviaQuestion,
  getQuestionsForLevel,
} from '../../config/triviaLevels';
import { type GameCompletePayload } from '../../types/games';

interface TriviaGameProps {
  level: TriviaLevel;
  onComplete: (result: GameCompletePayload) => void;
}

type AnswerState = 'idle' | 'correct' | 'wrong';

export default function TriviaGame({ level, onComplete }: TriviaGameProps) {
  const [questions] = useState<TriviaQuestion[]>(() => getQuestionsForLevel(level));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answerState, setAnswerState] = useState<AnswerState>('idle');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(level.timeLimitSeconds);
  const [gameOver, setGameOver] = useState(false);

  const completedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  const total = questions.length;
  const current = questions[currentIndex];
  const timePercent = (timeLeft / level.timeLimitSeconds) * 100;
  const isLowTime = timeLeft <= 10;

  const finishGame = useCallback(
    (correct: number, timeElapsed: number) => {
      if (completedRef.current) {
        return;
      }
      completedRef.current = true;

      const passingCount = Math.ceil(total * (level.passingPercent / 100));
      const won = correct >= passingCount;

      // Score: base por pregunta + bonus por tiempo restante
      const baseScore = correct * 80;
      const timeBonus = won ? Math.round((timeLeft / level.timeLimitSeconds) * total * 20) : 0;
      const score = Math.min(baseScore + timeBonus, total * 100);

      onComplete({
        score: won ? score : 0,
        result: won ? 'win' : 'lose',
        game_data: {
          correct_answers: correct,
          total_questions: total,
          passing_required: passingCount,
          time_seconds: timeElapsed,
          difficulty: level.difficulty,
        },
      });
    },
    [total, level.passingPercent, level.timeLimitSeconds, level.difficulty, timeLeft, onComplete],
  );

  // Timer
  useEffect(() => {
    if (gameOver) {
      return;
    }
    startTimeRef.current ??= Date.now();
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setGameOver(true);
          const elapsed = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
          finishGame(correctCount, elapsed);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [gameOver, correctCount, finishGame]);

  const handleAnswer = useCallback(
    (index: number) => {
      if (answerState !== 'idle' || gameOver) {
        return;
      }

      const isCorrect = index === current.correctIndex;
      const newCorrect = isCorrect ? correctCount + 1 : correctCount;

      setSelectedIndex(index);
      setAnswerState(isCorrect ? 'correct' : 'wrong');

      setTimeout(() => {
        const nextIndex = currentIndex + 1;
        if (nextIndex >= total) {
          // Ultima pregunta
          setGameOver(true);
          const elapsed = Math.floor((Date.now() - (startTimeRef.current ?? Date.now())) / 1000);
          finishGame(newCorrect, elapsed);
        } else {
          setCurrentIndex(nextIndex);
          setSelectedIndex(null);
          setAnswerState('idle');
          if (isCorrect) {
            setCorrectCount(newCorrect);
          }
        }
      }, 900);

      if (isCorrect) {
        setCorrectCount(newCorrect);
      }
    },
    [answerState, gameOver, current, correctCount, currentIndex, total, finishGame],
  );

  // Atajos de teclado: 1-4
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const map: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3 };
      if (e.key in map) {
        handleAnswer(map[e.key]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleAnswer]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      {/* Barra de progreso del tiempo */}
      <div className="w-full h-2 rounded-full bg-gray-200 dark:bg-gray-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            isLowTime ? 'bg-red-500' : timePercent > 50 ? 'bg-primary' : 'bg-yellow-400'
          }`}
          style={{ width: `${timePercent}%` }}
        />
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-500 dark:text-gray-400">
          Pregunta{' '}
          <span className="font-bold text-gray-900 dark:text-white">{currentIndex + 1}</span> de{' '}
          {total}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-primary font-bold">✓ {correctCount}</span>
          <span
            className={`font-bold tabular-nums ${isLowTime ? 'text-red-500 animate-pulse' : 'text-gray-700 dark:text-gray-300'}`}
          >
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Indicadores de progreso */}
      <div className="flex gap-1.5 flex-wrap">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 min-w-[16px] rounded-full transition-all duration-300 ${
              i < currentIndex
                ? 'bg-primary'
                : i === currentIndex
                  ? 'bg-primary/50'
                  : 'bg-gray-200 dark:bg-gray-700'
            }`}
          />
        ))}
      </div>

      {/* Pregunta */}
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40 p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-2xl select-none">
            {level.difficulty === 'facil'
              ? '🌱'
              : level.difficulty === 'medio'
                ? '🔮'
                : level.difficulty === 'dificil'
                  ? '⚡'
                  : '🌌'}
          </span>
          <p className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white leading-snug">
            {current.question}
          </p>
        </div>
      </div>

      {/* Opciones */}
      <div className="grid grid-cols-1 gap-3">
        {current.options.map((option, i) => {
          const isSelected = selectedIndex === i;
          const isCorrectOption = i === current.correctIndex;
          const showFeedback = answerState !== 'idle';

          let optionClass =
            'w-full flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all duration-200 ';

          if (!showFeedback) {
            optionClass +=
              'border-gray-200 dark:border-gray-700 hover:border-primary/60 hover:bg-primary/5 cursor-pointer text-gray-800 dark:text-gray-200';
          } else if (isCorrectOption) {
            optionClass +=
              'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-300';
          } else if (isSelected && !isCorrectOption) {
            optionClass +=
              'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300';
          } else {
            optionClass +=
              'border-gray-200 dark:border-gray-700 opacity-40 text-gray-600 dark:text-gray-400 cursor-not-allowed';
          }

          return (
            <button
              key={i}
              onClick={() => handleAnswer(i)}
              disabled={showFeedback || gameOver}
              className={optionClass}
            >
              <span
                className={`shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold
                  ${
                    showFeedback && isCorrectOption
                      ? 'bg-green-500 text-white'
                      : showFeedback && isSelected && !isCorrectOption
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
              >
                {showFeedback && isCorrectOption
                  ? '✓'
                  : showFeedback && isSelected
                    ? '✗'
                    : optionLabels[i]}
              </span>
              <span className="text-sm sm:text-base leading-snug">{option}</span>
            </button>
          );
        })}
      </div>

      {/* Hint teclado */}
      <p className="text-center text-xs text-gray-400 dark:text-gray-600">
        Puedes responder con las teclas 1 · 2 · 3 · 4
      </p>
    </div>
  );
}
