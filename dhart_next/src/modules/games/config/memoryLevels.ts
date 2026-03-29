export interface MemoryLevel {
  level: number;
  name: string;
  gridSize: number;
  totalPairs: number;
  pointsReward: number;
  maxScore: number;
  timeLimitSeconds?: number;
}

export const MEMORY_LEVELS: MemoryLevel[] = [
  {
    level: 1,
    name: 'Despertar',
    gridSize: 2,
    totalPairs: 2,
    pointsReward: 10,
    maxScore: 200,
    timeLimitSeconds: 15,
  },
  {
    level: 2,
    name: 'Intuicion',
    gridSize: 2,
    totalPairs: 3,
    pointsReward: 20,
    maxScore: 300,
    timeLimitSeconds: 20,
  },
  {
    level: 3,
    name: 'Claridad',
    gridSize: 4,
    totalPairs: 4,
    pointsReward: 30,
    maxScore: 400,
    timeLimitSeconds: 30,
  },
  {
    level: 4,
    name: 'Enfoque',
    gridSize: 4,
    totalPairs: 6,
    pointsReward: 50,
    maxScore: 500,
    timeLimitSeconds: 45,
  },
  {
    level: 5,
    name: 'Expansion',
    gridSize: 4,
    totalPairs: 8,
    pointsReward: 70,
    maxScore: 600,
    timeLimitSeconds: 60,
  },
  {
    level: 6,
    name: 'Conexion',
    gridSize: 6,
    totalPairs: 9,
    pointsReward: 100,
    maxScore: 700,
    timeLimitSeconds: 75,
  },
  {
    level: 7,
    name: 'Trascendencia',
    gridSize: 6,
    totalPairs: 12,
    pointsReward: 130,
    maxScore: 800,
    timeLimitSeconds: 90,
  },
  {
    level: 8,
    name: 'Iluminacion',
    gridSize: 6,
    totalPairs: 15,
    pointsReward: 170,
    maxScore: 900,
    timeLimitSeconds: 110,
  },
  {
    level: 9,
    name: 'Maestria',
    gridSize: 6,
    totalPairs: 18,
    pointsReward: 220,
    maxScore: 1000,
    timeLimitSeconds: 130,
  },
  {
    level: 10,
    name: 'Sabiduria Cosmica',
    gridSize: 8,
    totalPairs: 20,
    pointsReward: 280,
    maxScore: 1100,
    timeLimitSeconds: 150,
  },
  {
    level: 11,
    name: 'Ojo del Infinito',
    gridSize: 8,
    totalPairs: 24,
    pointsReward: 350,
    maxScore: 1200,
    timeLimitSeconds: 180,
  },
  {
    level: 12,
    name: 'Consciencia Plena',
    gridSize: 8,
    totalPairs: 32,
    pointsReward: 500,
    maxScore: 1500,
    timeLimitSeconds: 240,
  },
];

export function getGridDimensions(totalPairs: number): { cols: number; rows: number } {
  const totalCards = totalPairs * 2;
  const cols = Math.ceil(Math.sqrt(totalCards));
  const rows = Math.ceil(totalCards / cols);
  return { cols, rows };
}
