'use client';

import type { Card as CardType } from '@/types';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface GameCardProps {
  card?: CardType;
  facedown?: boolean;
  isSelected?: boolean;
  className?: string;
}

const suitColorMap: Record<CardType['suit'], string> = {
  '♥': 'text-red-600',
  '♦': 'text-red-600',
  '♠': 'text-black',
  '♣': 'text-black',
};

const cardVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
    },
  }),
};

export function GameCard({ card, facedown = false, isSelected = false, className }: GameCardProps) {
  const isFacedown = facedown || !card;

  return (
    <div className={cn('relative w-[70px] h-[100px] md:w-[80px] md:h-[120px] perspective-[1000px]', className)}>
      <motion.div
        className={cn('card-flipper w-full h-full', isFacedown && 'flipped')}
        whileHover={{ scale: 1.05, z: 10 }}
        transition={{ duration: 0.2 }}
      >
        {/* Card Front */}
        <div
          className={cn(
            'card-front absolute w-full h-full rounded-lg bg-white shadow-md border flex flex-col justify-between p-1',
            isSelected ? 'ring-2 ring-accent ring-offset-2' : 'border-gray-300'
          )}
        >
          {card && (
            <>
              <div className={`text-left text-lg font-bold ${suitColorMap[card.suit]}`}>
                <p className="leading-none">{card.rank}</p>
                <p className="leading-none">{card.suit}</p>
              </div>
              <div className={`mx-auto text-3xl ${suitColorMap[card.suit]}`}>{card.suit}</div>
              <div className={`text-right text-lg font-bold transform rotate-180 ${suitColorMap[card.suit]}`}>
                <p className="leading-none">{card.rank}</p>
                <p className="leading-none">{card.suit}</p>
              </div>
            </>
          )}
        </div>

        {/* Card Back */}
        <div
          className={cn(
            'card-back absolute w-full h-full rounded-lg bg-primary shadow-md border-2 border-primary-foreground/50 flex items-center justify-center',
             isSelected && 'ring-2 ring-accent'
          )}
        >
          <div className="w-4/5 h-4/5 rounded-md border-2 border-dashed border-accent/50 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-accent"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
