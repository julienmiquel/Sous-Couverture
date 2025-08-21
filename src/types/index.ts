export type Role = 'Civilian' | 'Undercover' | 'Mr. White';
export type SpecialRole = 'Fou de Joie' | 'Boomerang' | 'Déesse de la Justice' | 'Fantôme' | 'Mr. Meme' | null;

export interface Player {
  id: number;
  name: string;
  role: Role | null;
  specialRole: SpecialRole | null;
  word: string | null;
  isHuman: boolean;
  isEliminated: boolean;
  score: number;
  isBoomerangProtected?: boolean; // To track if Boomerang's power has been used
}

export type GameState = 'setup' | 'reveal' | 'describe' | 'vote' | 'tie-break' | 'eliminated' | 'game-over';
