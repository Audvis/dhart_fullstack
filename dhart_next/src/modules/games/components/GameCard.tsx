'use client';

import Link from 'next/link';
import { type Game } from '../types/games';

interface GameCardProps {
  game: Game;
}

export default function GameCard({ game }: GameCardProps) {
  return (
    <Link href={`/games/${game.slug}`}>
      <div className="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 transition-all duration-300 hover:shadow-glow-md hover:border-primary/50 cursor-pointer">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
              {game.name}
            </h3>
            <span className="text-2xl">
              {game.game_type === 'memory' ? '🃏' : game.game_type === 'trivia' ? '🔮' : '🎮'}
            </span>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
            {game.description}
          </p>

          <div className="flex items-center gap-3 text-xs">
            {game.points_reward > 0 && (
              <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                +{game.points_reward} pts
              </span>
            )}
            {game.credits_reward > 0 && (
              <span className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-500/10 text-purple-500 font-medium">
                +{game.credits_reward} creditos
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
