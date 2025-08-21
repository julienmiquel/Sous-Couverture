export type Role = 'Civilian' | 'Undercover' | 'Mr. White';

export interface Player {
  id: number;
  name: string;
  role: Role | null;
  word: string | null;
  isHuman: boolean;
  isEliminated: boolean;
  score: number;
}

export type GameState = 'setup' | 'reveal' | 'describe' | 'vote' | 'eliminated' | 'game-over';
