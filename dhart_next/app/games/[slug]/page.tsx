'use client';

import { useParams } from 'next/navigation';
import GamePlayScreen from '@/src/modules/games/screens/GamePlayScreen';

export default function GamePage() {
  const params = useParams();
  const slug = params.slug as string;

  return <GamePlayScreen slug={slug} />;
}
