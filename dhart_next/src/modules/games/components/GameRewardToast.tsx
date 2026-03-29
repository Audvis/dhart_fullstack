'use client';

interface GameRewardToastProps {
  points: number;
  credits: number;
  score: number;
}

export default function GameRewardToast({ points, credits, score }: GameRewardToastProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <p className="text-lg font-bold text-primary">Victoria!</p>
      <p className="text-sm text-gray-500">Score: {score}</p>
      <div className="flex items-center gap-4">
        {points > 0 && (
          <span className="text-sm font-medium text-primary">+{points} puntos</span>
        )}
        {credits > 0 && (
          <span className="text-sm font-medium text-purple-500">+{credits} creditos</span>
        )}
      </div>
    </div>
  );
}
