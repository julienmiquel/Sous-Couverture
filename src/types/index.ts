export type Suit = '♠' | '♥' | '♦' | '♣';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number; // For scoring
  id: string; // For react keys
}

export interface Player {
  id: number;
  name: string;
  hand: Card[];
  melds: Card[][];
  score: number;
  isHuman: boolean;
}

export type GameState = 'setup' | 'playing' | 'round-over';
