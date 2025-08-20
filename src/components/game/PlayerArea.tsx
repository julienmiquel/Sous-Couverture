'use client';

import type { Player, Card as CardType } from '@/types';
import { GameCard } from './GameCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface PlayerAreaProps {
  player: Player;
  isCurrentPlayer: boolean;
  selectedCards: CardType[];
  onCardClick: (card: CardType) => void;
}

export function PlayerArea({ player, isCurrentPlayer, selectedCards, onCardClick }: PlayerAreaProps) {
  const isHuman = player.isHuman;

  return (
    <div className={cn('w-full h-full transition-all duration-300', isCurrentPlayer ? 'scale-105' : 'scale-95 opacity-80')}>
      <Card className={cn('h-full w-full flex flex-col bg-secondary/30', isCurrentPlayer ? 'border-accent shadow-accent/20 shadow-lg' : 'border-muted')}>
        <CardHeader className="p-2">
          <CardTitle className="text-sm md:text-base">{player.name} {isCurrentPlayer && '👑'}</CardTitle>
          <CardDescription>Score: {player.score}</CardDescription>
        </CardHeader>
        <CardContent className="p-2 flex-grow flex flex-col gap-2 overflow-hidden">
          {/* Melds */}
          <div className="h-1/3">
             {player.melds.length > 0 && <p className="text-xs text-muted-foreground mb-1">Melds</p>}
            <div className="flex flex-wrap gap-1">
              {player.melds.map((meld, meldIndex) => (
                <div key={meldIndex} className="flex -space-x-10">
                  {meld.map((card) => (
                    <GameCard key={card.id} card={card} className="w-[40px] h-[60px] md:w-[50px] md:h-[75px]" />
                  ))}
                </div>
              ))}
            </div>
          </div>
          
          {/* Hand */}
          <div className="h-2/3 flex-grow relative">
             <div className="flex justify-center items-end h-full">
              <AnimatePresence>
                {player.hand.map((card, index) => (
                  <motion.div
                    key={card.id}
                    custom={index}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: { opacity: 1, y: 0, transition: { delay: index * 0.1 } }
                    }}
                    style={{
                      position: 'absolute',
                      left: `calc(50% + ${(index - player.hand.length / 2) * (isHuman ? 25 : 15)}px - 35px)`,
                      bottom: 0,
                    }}
                    onClick={() => isHuman && onCardClick(card)}
                  >
                    <GameCard
                      card={card}
                      facedown={!isHuman}
                      isSelected={isHuman && selectedCards.some(sc => sc.id === card.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
