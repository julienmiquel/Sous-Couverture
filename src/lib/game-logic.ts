import type { Card, Suit, Rank } from '@/types';

export const SUITS: Suit[] = ['♠', '♥', '♦', '♣'];
export const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const RANK_ORDER: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];


const RANK_VALUES: Record<Rank, number> = {
  'A': 15,
  'K': 10,
  'Q': 10,
  'J': 10,
  '10': 10,
  '9': 9,
  '8': 8,
  '7': 7,
  '6': 6,
  '5': 5,
  '4': 4,
  '3': 3,
  '2': 2,
};

export const createDeck = (): Card[] => {
  return SUITS.flatMap((suit) =>
    RANKS.map((rank) => ({
      suit,
      rank,
      value: RANK_VALUES[rank],
      id: `${rank}${suit}`,
    }))
  );
};

export const shuffleDeck = (deck: Card[]): Card[] => {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const getCardString = (card: Card): string => {
    const suitNames: Record<Suit, string> = { '♠': 'Spades', '♥': 'Hearts', '♦': 'Diamonds', '♣': 'Clubs' };
    const rankNames: Record<Rank, string> = { 
        'A': 'Ace', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', '10': '10', 'J': 'Jack', 'Q': 'Queen', 'K': 'King'
    };
    return `${rankNames[card.rank]} of ${suitNames[card.suit]}`;
};

export const checkMeld = (cards: Card[]): { isValid: boolean; type: 'set' | 'run' | null } => {
  if (cards.length < 3) {
    return { isValid: false, type: null };
  }

  // Check for set (all same rank)
  const isSet = cards.every(card => card.rank === cards[0].rank);
  if (isSet) {
    return { isValid: true, type: 'set' };
  }

  // Check for run (same suit, sequential rank)
  const isSameSuit = cards.every(card => card.suit === cards[0].suit);
  if (isSameSuit) {
    const sortedRanks = cards.map(c => RANK_ORDER.indexOf(c.rank)).sort((a,b) => a-b);
    let isSequential = true;
    for (let i = 0; i < sortedRanks.length - 1; i++) {
        if(sortedRanks[i+1] !== sortedRanks[i] + 1) {
            isSequential = false;
            break;
        }
    }

    if(isSequential) {
      return { isValid: true, type: 'run' };
    }

    // Special case for Ace-low run (A-2-3)
    const hasAce = sortedRanks.includes(RANK_ORDER.indexOf('A'));
    if(hasAce && sortedRanks.length === 3) {
        const otherRanks = sortedRanks.filter(r => r !== RANK_ORDER.indexOf('A'));
        if (otherRanks[0] === RANK_ORDER.indexOf('2') && otherRanks[1] === RANK_ORDER.indexOf('3')) {
            return { isValid: true, type: 'run'};
        }
    }
  }

  return { isValid: false, type: null };
};
