'use client';

import { useParams } from 'next/navigation';
import ReadingDetailScreen from '@/src/modules/readings/screens/ReadingDetailScreen';

export default function ReadingPage() {
  const params = useParams();
  const slug = params.slug as string;

  return <ReadingDetailScreen slug={slug} />;
}
