export interface HangmanLevel {
  level: number;
  name: string;
  maxWrongGuesses: number;
  wordMinLength: number;
  wordMaxLength: number;
  pointsReward: number;
  timeLimitSeconds: number;
}

export const HANGMAN_LEVELS: HangmanLevel[] = [
  { level: 1,  name: 'Susurro',         maxWrongGuesses: 8, wordMinLength: 3, wordMaxLength: 4,  pointsReward: 10,  timeLimitSeconds: 60 },
  { level: 2,  name: 'Eco',             maxWrongGuesses: 8, wordMinLength: 4, wordMaxLength: 5,  pointsReward: 20,  timeLimitSeconds: 60 },
  { level: 3,  name: 'Brisa',           maxWrongGuesses: 7, wordMinLength: 5, wordMaxLength: 5,  pointsReward: 30,  timeLimitSeconds: 60 },
  { level: 4,  name: 'Llama',           maxWrongGuesses: 7, wordMinLength: 5, wordMaxLength: 6,  pointsReward: 50,  timeLimitSeconds: 75 },
  { level: 5,  name: 'Torrente',        maxWrongGuesses: 6, wordMinLength: 6, wordMaxLength: 7,  pointsReward: 70,  timeLimitSeconds: 75 },
  { level: 6,  name: 'Tormenta',        maxWrongGuesses: 6, wordMinLength: 7, wordMaxLength: 8,  pointsReward: 100, timeLimitSeconds: 90 },
  { level: 7,  name: 'Eclipse',         maxWrongGuesses: 6, wordMinLength: 7, wordMaxLength: 8,  pointsReward: 130, timeLimitSeconds: 90 },
  { level: 8,  name: 'Vortice',         maxWrongGuesses: 5, wordMinLength: 8, wordMaxLength: 9,  pointsReward: 170, timeLimitSeconds: 100 },
  { level: 9,  name: 'Abismo',          maxWrongGuesses: 5, wordMinLength: 8, wordMaxLength: 10, pointsReward: 220, timeLimitSeconds: 110 },
  { level: 10, name: 'Oraculo',         maxWrongGuesses: 5, wordMinLength: 9, wordMaxLength: 11, pointsReward: 280, timeLimitSeconds: 120 },
  { level: 11, name: 'Destino',         maxWrongGuesses: 4, wordMinLength: 10, wordMaxLength: 12, pointsReward: 350, timeLimitSeconds: 140 },
  { level: 12, name: 'Eternidad',       maxWrongGuesses: 4, wordMinLength: 11, wordMaxLength: 14, pointsReward: 500, timeLimitSeconds: 180 },
];

// Palabras en espanol tematicas (misticismo, naturaleza, arte, consciencia)
// Organizadas por longitud
export const HANGMAN_WORDS: Record<number, string[]> = {
  3: ['LUZ', 'SOL', 'MAR', 'RIO', 'OJO', 'SER', 'PAZ', 'FIN', 'VER', 'DAR', 'VOZ', 'FUE', 'ERA'],
  4: ['ALMA', 'LUNA', 'RAYO', 'FLOR', 'VIDA', 'NUBE', 'ARCO', 'RITO', 'MUSA', 'RUNA', 'AURA', 'EDEN', 'HILO', 'YOGA', 'GEMA'],
  5: ['MAGIA', 'FUEGO', 'KARMA', 'SENDA', 'LLAMA', 'BRUJA', 'CELTA', 'DREAM', 'ASTRO', 'NINFA', 'CIELO', 'VUDOO', 'TAROT', 'CALMA', 'PODER', 'LINEA', 'REIKI', 'SIGNO', 'DANZA'],
  6: ['ESPEJO', 'ENIGMA', 'COSMOS', 'MANTRA', 'RITUAL', 'TEMPLE', 'CHAKRA', 'ORAKEL', 'OCEANO', 'DRAGON', 'SACRED', 'PORTAL', 'PIEDRA', 'ALQUIM', 'VISION', 'CRYSTAL'],
  7: ['DESTINO', 'ECLIPSE', 'ESPIRAL', 'CHAMANA', 'ORACULO', 'MISTICA', 'ESTELAR', 'INCENSO', 'LEYENDA', 'SANTUARIO'.slice(0, 7), 'INFINIT'.slice(0, 7), 'MANDALA', 'TALISMAN'.slice(0, 7), 'ARCANOS'],
  8: ['ALQUIMIA', 'UNIVERSO', 'AMULETAL', 'ANCESTRO', 'SERENATA', 'MISTERIO', 'ARTEFACT', 'DIAMANTE', 'ETERNITY'.slice(0, 8), 'CRISTALE', 'GALAXIAS', 'TALISMAN', 'ELIXIRES'],
  9: ['AMULETING', 'ANCESTRAL', 'CONSCIENC', 'ESMERALDA', 'PENTAGONO', 'ALQUIMIST', 'MEDITACIO', 'SERENIDAD', 'ETERNIDAD', 'MAGNETISM', 'HOROSCOPO', 'LABERINTO'],
  10: ['ILUMINANDO', 'MEDITACION', 'CONSCIENCI', 'ALQUIMISTA', 'RENACIMIEN', 'GEOMETRIAS', 'MISTICISMO', 'SERPENTINA', 'CONSTELACI'],
  11: ['CONSTELACIO', 'RENACIMIENT', 'TRASCENDENC', 'SINCRONICID', 'ADIVINACION', 'PREMONICION', 'ENCANTAMIEN'],
  12: ['TRASCENDENCI', 'REENCARNACIO', 'SINCRONICIDA', 'ENCANTAMIENT', 'CLARIVIDENCI'],
  13: ['TRASCENDENCIA', 'SINCRONICIDAD', 'CLARIVIDENCIA', 'ENCANTAMIENTO'],
  14: ['REENCARNACION', 'TRANSFORMACION'],
};

export function getWordForLevel(level: HangmanLevel): string {
  const candidates: string[] = [];
  for (let len = level.wordMinLength; len <= level.wordMaxLength; len++) {
    if (HANGMAN_WORDS[len]) {
      candidates.push(...HANGMAN_WORDS[len]);
    }
  }
  if (candidates.length === 0) return 'MAGIA';
  return candidates[Math.floor(Math.random() * candidates.length)];
}
